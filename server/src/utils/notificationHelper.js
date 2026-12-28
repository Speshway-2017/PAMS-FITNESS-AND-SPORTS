const { Notification, BookingHistory, User } = require('../models');
const { emitToUser, emitToAdmins } = require('../socket');

/**
 * Persists a Notification document in MongoDB and pushes it via Socket.IO
 * to the recipient's private user room (`user:${recipientId}`).
 */
const createAndEmitNotification = async ({
  recipientId,
  recipientRole = '',
  title,
  description,
  notificationType = 'general',
  bookingId = null,
  bookingCode = '',
}) => {
  if (!recipientId || !title || !description) return null;
  try {
    const notification = await Notification.create({
      recipientId,
      recipientRole,
      title: String(title).trim(),
      description: String(description).trim(),
      notificationType,
      bookingId: bookingId || null,
      bookingCode: bookingCode || '',
      isRead: false,
    });

    emitToUser(recipientId, 'notification:new', { notification });
    emitToUser(recipientId, 'notificationUpdated', { notification });
    return notification;
  } catch (err) {
    console.warn('[NotificationHelper] createAndEmitNotification failed:', err.message);
    return null;
  }
};

/**
 * Notifies all relevant Admin / SuperAdmin users (filtered gently by category domain if applicable).
 */
const notifyAdmins = async ({
  title,
  description,
  notificationType = 'general',
  bookingId = null,
  bookingCode = '',
  category = 'all',
}) => {
  try {
    const admins = await User.find({
      role: { $in: ['admin', 'superadmin', 'ADMIN', 'SUPER_ADMIN'] },
      status: { $nin: ['suspended', 'Suspended'] },
    })
      .select('_id role adminDomain assignedService')
      .lean();

    const lowerCat = String(category || 'all').toLowerCase();
    const isSportsCat = lowerCat.includes('sport');
    const isFitnessCat = lowerCat.includes('gym') || lowerCat.includes('fitness');

    const targets = admins.filter((adm) => {
      const roleLower = String(adm.role || '').toLowerCase();
      if (roleLower === 'superadmin' || roleLower === 'super_admin') return true;
      const dom = String(adm.adminDomain || adm.assignedService || 'all').toLowerCase();
      if (!dom || dom === 'all') return true;
      if (isSportsCat) return dom.includes('sport');
      if (isFitnessCat) return dom.includes('fitness') || dom.includes('gym');
      return true;
    });

    const created = await Promise.all(
      targets.map((adm) =>
        createAndEmitNotification({
          recipientId: adm._id,
          recipientRole: adm.role,
          title,
          description,
          notificationType,
          bookingId,
          bookingCode,
        })
      )
    );

    emitToAdmins('admin:notification', {
      title,
      description,
      notificationType,
      bookingId,
      bookingCode,
    });

    return created.filter(Boolean);
  } catch (err) {
    console.warn('[NotificationHelper] notifyAdmins failed:', err.message);
    return [];
  }
};

/**
 * Records a chronological BookingHistory lifecycle entry.
 */
const recordBookingHistory = async ({
  bookingId,
  previousStatus = '',
  newStatus,
  updatedBy = null,
  updatedByName = 'System',
  updatedByRole = 'system',
  remarks = '',
}) => {
  if (!bookingId || !newStatus) return null;
  try {
    return await BookingHistory.create({
      bookingId,
      previousStatus,
      newStatus,
      updatedBy: updatedBy || null,
      updatedByName: updatedByName || 'System',
      updatedByRole: updatedByRole || 'system',
      remarks: String(remarks || '').trim(),
    });
  } catch (err) {
    console.warn('[NotificationHelper] recordBookingHistory failed:', err.message);
    return null;
  }
};

module.exports = {
  createAndEmitNotification,
  notifyAdmins,
  recordBookingHistory,
};
