const mongoose = require('mongoose');
const { Booking, Message, User } = require('../models');
const { BOOKING_STATUSES } = require('../constants/bookingStatuses');
const { emitToUser, emitToBookingChat, isUserOnline } = require('../socket');
const { createAndEmitNotification } = require('../utils/notificationHelper');

const MAX_ATTACHMENT_LEN = 7 * 1024 * 1024; // ~5MB image safety limit

const assertBookingChatParticipant = async (bookingId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    return { error: { status: 400, message: 'Invalid bookingId.' } };
  }
  const booking = await Booking.findById(bookingId)
    .populate('userId', 'name email phone avatar profileImage role')
    .populate('user', 'name email phone avatar profileImage role')
    .populate('trainerId', 'name email phone avatar profileImage specialization role')
    .lean();

  if (!booking) {
    return { error: { status: 404, message: 'Booking not found.' } };
  }

  const uid = String(userId);
  const customerId = String(booking.userId?._id || booking.user?._id || booking.userId || booking.user || '');
  const trainerId = String(booking.trainerId?._id || booking.trainerId || '');

  // Strict privacy: ONLY the booking's customer and assigned trainer may access messages (Admins excluded)
  if (uid !== customerId && uid !== trainerId) {
    return {
      error: {
        status: 403,
        message: 'Private messages can only be accessed by the booking customer and the assigned trainer.',
      },
    };
  }

  if (!trainerId) {
    return {
      error: {
        status: 400,
        message: 'Private chat is enabled once Admin assigns a trainer to this booking.',
      },
    };
  }

  const isCustomer = uid === customerId;
  const peerId = isCustomer ? trainerId : customerId;
  const peerUser = isCustomer ? booking.trainerId : (booking.userId || booking.user);

  return { booking, customerId, trainerId, peerId, peerUser, isCustomer };
};

// @desc    GET /api/messages/conversations
// @access  Private (Customer or Trainer only - returns user's own assigned conversations)
const getMyConversations = async (req, res) => {
  try {
    const uid = req.user._id;
    const bookings = await Booking.find({
      trainerId: { $ne: null },
      $or: [{ userId: uid }, { user: uid }, { trainerId: uid }],
      bookingStatus: { $nin: [BOOKING_STATUSES.CANCELLED] },
    })
      .populate('userId', 'name email phone avatar profileImage role')
      .populate('user', 'name email phone avatar profileImage role')
      .populate('trainerId', 'name email phone avatar profileImage specialization experience rating')
      .sort({ updatedAt: -1 })
      .lean();

    const bookingIds = bookings.map((b) => b._id);
    const allMsgs = await Message.find({ bookingId: { $in: bookingIds } })
      .sort({ createdAt: -1 })
      .lean();

    const lastMsgMap = new Map();
    const unreadMap = new Map();
    const uidStr = String(uid);

    allMsgs.forEach((m) => {
      const bid = String(m.bookingId);
      if (!lastMsgMap.has(bid)) lastMsgMap.set(bid, m);
      if (String(m.receiverId) === uidStr && !m.readStatus) {
        unreadMap.set(bid, (unreadMap.get(bid) || 0) + 1);
      }
    });

    const threads = bookings.map((b) => {
      const bid = String(b._id);
      const customerObj = b.userId || b.user;
      const customerId = String(customerObj?._id || customerObj || '');
      const isCustomer = customerId === uidStr;
      const peerObj = isCustomer ? b.trainerId : customerObj;
      const peerId = String(peerObj?._id || peerObj || '');

      return {
        bookingId: bid,
        bookingCode: b.bookingId,
        trainingCategory: b.trainingCategory,
        trainingProgram: b.trainingProgram || b.activity,
        date: b.date,
        timeSlot: b.timeSlot,
        bookingStatus: b.bookingStatus,
        peer: peerObj
          ? {
              _id: peerId,
              name: peerObj.name,
              email: peerObj.email,
              avatar: peerObj.profileImage || peerObj.avatar || '',
              specialization: peerObj.specialization || '',
              isOnline: isUserOnline(peerId),
            }
          : { _id: peerId, name: isCustomer ? b.trainerAssigned : b.customerName, isOnline: false },
        lastMessage: lastMsgMap.get(bid) || null,
        unreadCount: unreadMap.get(bid) || 0,
      };
    });

    return res.status(200).json({ success: true, count: threads.length, data: threads });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    GET /api/messages/:bookingId
// @access  Private (Only booking user or assigned trainer)
const getMessagesByBooking = async (req, res) => {
  try {
    const check = await assertBookingChatParticipant(req.params.bookingId, req.user._id);
    if (check.error) {
      return res.status(check.error.status).json({ success: false, message: check.error.message });
    }

    const { booking, peerId, peerUser } = check;
    const now = new Date();

    // Mark messages addressed to current user as read
    const unreadMsgs = await Message.find({
      bookingId: booking._id,
      receiverId: req.user._id,
      readStatus: false,
    }).select('_id senderId').lean();

    if (unreadMsgs.length > 0) {
      await Message.updateMany(
        { bookingId: booking._id, receiverId: req.user._id, readStatus: false },
        { $set: { readStatus: true, readAt: now } }
      );
      emitToUser(peerId, 'message:read', {
        bookingId: String(booking._id),
        readerId: String(req.user._id),
        messageIds: unreadMsgs.map((m) => String(m._id)),
        readAt: now.toISOString(),
      });
      emitToBookingChat(booking._id, 'message:read', {
        bookingId: String(booking._id),
        readerId: String(req.user._id),
        messageIds: unreadMsgs.map((m) => String(m._id)),
        readAt: now.toISOString(),
      });
    }

    const messages = await Message.find({ bookingId: booking._id })
      .sort({ createdAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: messages.length,
      peer: {
        _id: peerId,
        name: peerUser?.name || 'Participant',
        email: peerUser?.email || '',
        avatar: peerUser?.profileImage || peerUser?.avatar || '',
        specialization: peerUser?.specialization || '',
        isOnline: isUserOnline(peerId),
      },
      data: messages,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    POST /api/messages
// @access  Private (Only booking user or assigned trainer)
const sendMessage = async (req, res) => {
  try {
    const { bookingId, message, attachment } = req.body;
    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'bookingId is required.' });
    }

    const text = String(message || '').trim();
    let finalAttachment = String(attachment || '').trim();

    if (!text && !finalAttachment) {
      return res.status(400).json({ success: false, message: 'Message text or image attachment is required.' });
    }

    if (finalAttachment.length > MAX_ATTACHMENT_LEN) {
      return res.status(400).json({ success: false, message: 'Image attachment exceeds 5MB limit.' });
    }

    if (finalAttachment.startsWith('data:image/')) {
      const mimeOk = /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(finalAttachment);
      if (!mimeOk) {
        return res.status(400).json({ success: false, message: 'Only JPEG, PNG, WebP, or GIF image attachments are allowed.' });
      }
      // Try Cloudinary upload if configured; otherwise keep compressed data URL reliably
      try {
        if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
          const cloudinaryModule = require('../config/cloudinary');
          const cloudinary = cloudinaryModule.cloudinary || cloudinaryModule;
          const uploader = cloudinary.uploader || (cloudinaryModule.v2 && cloudinaryModule.v2.uploader);
          if (uploader && typeof uploader.upload === 'function') {
            const up = await uploader.upload(finalAttachment, {
              folder: 'pams_fitness/chat_attachments',
              resource_type: 'image',
              timeout: 15000,
              transformation: [{ width: 900, height: 900, crop: 'limit', quality: 'auto:good' }],
            });
            if (up?.secure_url || up?.url) finalAttachment = up.secure_url || up.url;
          }
        }
      } catch (upErr) {
        // Fallback silently to inline validated base64 image
      }
    }

    const check = await assertBookingChatParticipant(bookingId, req.user._id);
    if (check.error) {
      return res.status(check.error.status).json({ success: false, message: check.error.message });
    }

    const { booking, peerId, isCustomer } = check;
    const messageType = text && finalAttachment ? 'text_image' : finalAttachment ? 'image' : 'text';

    const created = await Message.create({
      bookingId: booking._id,
      senderId: req.user._id,
      receiverId: peerId,
      message: text,
      attachment: finalAttachment,
      messageType,
      readStatus: false,
    });

    const msgObj = created.toObject();
    const socketPayload = {
      ...msgObj,
      senderName: req.user.name,
      bookingCode: booking.bookingId,
    };

    // Real-time delivery ONLY to the private chat room and the two participants
    emitToBookingChat(booking._id, 'chat:message', socketPayload);
    emitToUser(peerId, 'chat:message', socketPayload);
    emitToUser(req.user._id, 'chat:message', socketPayload);

    // Notification for the receiver (trainer gets "User sent a message", user gets trainer message alert)
    await createAndEmitNotification({
      recipientId: peerId,
      recipientRole: isCustomer ? 'TRAINER' : 'CUSTOMER',
      title: isCustomer ? `New Message from ${req.user.name}` : `Message from Coach ${req.user.name}`,
      description: text
        ? `${text.slice(0, 90)}${text.length > 90 ? '...' : ''}`
        : 'Sent an image attachment.',
      notificationType: 'new_message',
      bookingId: booking._id,
      bookingCode: booking.bookingId,
    });

    return res.status(201).json({
      success: true,
      data: socketPayload,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    PUT /api/messages/:id/read
// @access  Private (Only receiver)
const markMessageAsRead = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid message ID.' });
    }
    const msg = await Message.findById(req.params.id);
    if (!msg) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }
    if (String(msg.receiverId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the message recipient can mark it as read.' });
    }

    if (!msg.readStatus) {
      msg.readStatus = true;
      msg.readAt = new Date();
      await msg.save();

      emitToUser(msg.senderId, 'message:read', {
        bookingId: String(msg.bookingId),
        readerId: String(req.user._id),
        messageIds: [String(msg._id)],
        readAt: msg.readAt.toISOString(),
      });
      emitToBookingChat(msg.bookingId, 'message:read', {
        bookingId: String(msg.bookingId),
        readerId: String(req.user._id),
        messageIds: [String(msg._id)],
        readAt: msg.readAt.toISOString(),
      });
    }

    return res.status(200).json({ success: true, data: msg });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyConversations,
  getMessagesByBooking,
  sendMessage,
  markMessageAsRead,
};
