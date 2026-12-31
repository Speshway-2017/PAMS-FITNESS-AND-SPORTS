let Razorpay;
try {
  Razorpay = require('razorpay');
} catch (e) {
  Razorpay = null;
}
const crypto = require('crypto');
const path = require('path');
const dotenv = require('dotenv');
const Payment = require('../../models/Payment');
const User = require('../../models/User');
const Booking = require('../../models/Booking');
const { ROLES, normalizeRole } = require('../../constants/roles');
const { emitSocketEvent, emitToUser } = require('../../socket');

const cleanKey = (k) => (k ? String(k).trim().replace(/^['"\s]+|['"\s]+$/g, '').replace(/[\r\n]+/g, '') : '');

const reloadEnvKeys = () => {
  try {
    dotenv.config({ path: path.resolve(__dirname, '../../../.env'), override: true });
  } catch (e) {}
};

const getRazorpayKeyId = () => {
  reloadEnvKeys();
  return cleanKey(
    process.env.RAZORPAY_KEY_ID ||
    process.env.RAZORPAY_KEY ||
    process.env.RAZORPAY_ID ||
    process.env.RAZORPAY_API_KEY ||
    process.env.RAZOR_PAY_KEY_ID ||
    process.env.RAZOR_PAY_KEY ||
    process.env.RZP_KEY_ID ||
    process.env.RZP_KEY ||
    process.env.VITE_RAZORPAY_KEY_ID ||
    process.env.VITE_RAZORPAY_KEY ||
    process.env.KEY_ID
  );
};

const getRazorpayKeySecret = () => {
  reloadEnvKeys();
  return cleanKey(
    process.env.RAZORPAY_KEY_SECRET ||
    process.env.RAZORPAY_SECRET ||
    process.env.RAZORPAY_API_SECRET ||
    process.env.RAZOR_PAY_KEY_SECRET ||
    process.env.RAZOR_PAY_SECRET ||
    process.env.RZP_KEY_SECRET ||
    process.env.RZP_SECRET ||
    process.env.KEY_SECRET
  );
};

const getRazorpayInstance = () => {
  const keyId = getRazorpayKeyId();
  const keySecret = getRazorpayKeySecret();

  if (!keyId || !keySecret || keyId === 'rzp_test_placeholder' || keySecret === 'rzp_test_secret_placeholder') {
    return null;
  }

  try {
    return new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  } catch (err) {
    console.warn('Could not initialize Razorpay instance:', err.message);
    return null;
  }
};

// GET /api/payments/razorpay-key - Retrieve public Razorpay Key ID
const getRazorpayKey = (req, res) => {
  const key = getRazorpayKeyId() || 'rzp_test_placeholder';
  const isConfigured = Boolean(key && key !== 'rzp_test_placeholder' && key.startsWith('rzp_'));
  res.status(200).json({
    status: 'success',
    key: key,
    isConfigured: isConfigured,
  });
};

// POST /api/payments/create-order - Create Razorpay Order
const createOrder = async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt, planName, planId } = req.body;
    const customerId = req.user?._id || req.user?.id || req.body.customerId;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ status: 'error', message: 'Valid positive amount is required.' });
    }

    const keyId = getRazorpayKeyId();
    const razorpay = getRazorpayInstance();

    if (!razorpay) {
      return res.status(400).json({
        status: 'error',
        message: 'Payment gateway is not currently configured. Please contact administrator.',
      });
    }

    const options = {
      amount: Math.round(Number(amount) * 100), // amount in paise
      currency: currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      notes: {
        planName: planName || 'Gym Membership',
        planId: planId || '',
        customerId: customerId ? String(customerId) : '',
      },
    };

    const order = await razorpay.orders.create(options);
    return res.status(200).json({
      status: 'success',
      data: {
        ...order,
        key: keyId,
        isRealOrder: true,
      },
    });
  } catch (error) {
    console.error('Razorpay Create Order Error:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to initialize payment gateway order.',
    });
  }
};

// POST /api/payments/verify - Verify Payment Signature & Activate Membership in MongoDB
const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      planName,
      duration = 'Monthly',
      amount,
      userId: requestedUserId,
    } = req.body;

    // Strict validation of cryptographic parameters
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        status: 'error',
        message: 'Payment verification failed: razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.',
      });
    }

    const keySecret = getRazorpayKeySecret();
    if (!keySecret) {
      return res.status(500).json({
        status: 'error',
        message: 'Payment gateway secret is not configured on the server.',
      });
    }

    // Verify HMAC SHA256 Signature using constant-time comparison
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(String(razorpay_signature).trim(), 'utf8');
    const expBuf = Buffer.from(expectedSignature.trim(), 'utf8');

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(400).json({
        status: 'error',
        message: 'Cryptographic payment signature verification failed.',
      });
    }

    // Prevent Replay Attacks: verify payment ID hasn't been processed already
    const existingPayment = await Payment.findOne({
      $or: [
        { invoiceId: razorpay_payment_id },
        { invoiceId: `INV-${razorpay_payment_id}` },
      ],
    });
    if (existingPayment) {
      return res.status(409).json({
        status: 'error',
        message: 'This payment transaction has already been processed and credited.',
      });
    }

    // Access control: Ensure user is activating their own account unless caller is staff
    const callerId = req.user?._id?.toString() || req.user?.id?.toString();
    const callerRole = normalizeRole(req.user?.role);
    const isStaff = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST].includes(callerRole);

    const targetUserId = (isStaff && requestedUserId) ? requestedUserId : callerId;
    if (!targetUserId) {
      return res.status(400).json({
        status: 'error',
        message: 'Target user identifier required for membership activation.',
      });
    }

    // Calculate genuine duration & expiry
    const today = new Date();
    const expDate = new Date();
    const planDuration = duration || 'Monthly';
    if (planDuration === 'Monthly') expDate.setMonth(expDate.getMonth() + 1);
    else if (planDuration === 'Quarterly') expDate.setMonth(expDate.getMonth() + 3);
    else if (planDuration === 'Half-Yearly') expDate.setMonth(expDate.getMonth() + 6);
    else if (planDuration === 'Annual') expDate.setFullYear(expDate.getFullYear() + 1);
    else expDate.setMonth(expDate.getMonth() + 1);

    const startDateStr = today.toISOString().split('T')[0];
    const expiryDateStr = expDate.toISOString().split('T')[0];
    const priceNum = typeof amount === 'number' ? amount : parseInt(String(amount || '0').replace(/[^\d]/g, ''), 10) || 0;

    const updatedUser = await User.findByIdAndUpdate(
      targetUserId,
      {
        $set: {
          membershipPlan: planName || 'Pro Membership',
          membershipDuration: planDuration,
          membershipStatus: 'Active',
          membershipStartDate: startDateStr,
          membershipExpiry: expiryDateStr,
          amountPaid: priceNum,
          paymentMethod: req.body.paymentMethod || 'Razorpay Online',
        },
      },
      { new: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ status: 'error', message: 'Target member profile not found.' });
    }

    // Record verified payment transaction log
    const invoiceId = `INV-${razorpay_payment_id}`;
    const newPayDoc = new Payment({
      invoiceId: invoiceId,
      userId: updatedUser._id,
      customerName: updatedUser.name,
      customerEmail: updatedUser.email,
      customerPhone: updatedUser.phone || '',
      type: 'Membership',
      planOrItem: planName || 'Pro Membership',
      amount: priceNum,
      paymentMethod: 'Razorpay Online',
      paymentStatus: 'Paid',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    });
    await newPayDoc.save();

    console.log(`💳 Payment Verified & Saved: ${invoiceId} for ${updatedUser.name} (${planName})`);

    try {
      const userObj = updatedUser.toObject ? updatedUser.toObject() : updatedUser;
      const payObj = newPayDoc.toObject ? newPayDoc.toObject() : newPayDoc;
      emitSocketEvent('paymentStatusUpdated', { payment: payObj, user: userObj });
      emitSocketEvent('userUpdated', { user: userObj });
      emitToUser(updatedUser._id, 'user:updated', { user: userObj });
      emitToUser(updatedUser._id, 'membership:updated', { user: userObj, plan: planName });
    } catch (sockErr) {
      console.warn('Payment verify socket warning:', sockErr.message);
    }

    return res.status(200).json({
      status: 'success',
      message: `Payment verified successfully! ${planName} activated until ${expiryDateStr}.`,
      data: {
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        user: updatedUser,
        membershipPlan: planName,
        membershipExpiry: expiryDateStr,
        startDate: startDateStr,
        amount: priceNum,
      },
    });
  } catch (error) {
    console.error('Razorpay Verify Error:', error);
    return res.status(500).json({ status: 'error', message: error.message || 'Payment verification failed.' });
  }
};

// GET /api/payments - Fetch all payment & billing records for Admin & Receptionist
const getAllPayments = async (req, res) => {
  try {
    const callerRole = normalizeRole(req.user?.role);
    const isStaff = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST].includes(callerRole);
    const myEmail = (req.user?.email || '').toLowerCase().trim();

    let query = {};
    if (!isStaff) {
      query = {
        $or: [
          { userId: req.user._id },
          { customerEmail: myEmail },
        ],
      };
    }

    const { discipline, category, assignedService } = req.query;
    const cat = (discipline || category || assignedService || '').toLowerCase();
    if (cat === 'sports') {
      const sportsRegex = /sport|badminton|cricket|football|swimming|turf|court|arena|tennis|basketball/i;
      const gymRegex = /elite|biometric|pro all-access|gym|fitness|yoga|zumba|crossfit|hypertrophy|strength/i;
      const sportsClause = {
        $and: [
          {
            $or: [
              { planOrItem: { $regex: sportsRegex } },
              { type: { $regex: sportsRegex } },
              { category: 'sports' },
            ],
          },
          { planOrItem: { $not: { $regex: gymRegex } } },
        ],
      };
      if (query.$or) {
        query = { $and: [query, sportsClause] };
      } else {
        query = sportsClause;
      }
    } else if (cat === 'fitness' || cat === 'gym') {
      const sportsRegex = /badminton|cricket|football|turf|box cricket/i;
      const fitnessClause = {
        planOrItem: { $not: { $regex: sportsRegex } },
      };
      if (query.$or) {
        query = { $and: [query, fitnessClause] };
      } else {
        query = fitnessClause;
      }
    }

    const recordedPayments = await Payment.find(query).sort({ createdAt: -1 }).lean().exec();

    res.status(200).json({
      status: 'success',
      count: recordedPayments.length,
      data: recordedPayments,
    });
  } catch (error) {
    console.error('Fetch payments error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch payment records' });
  }
};

// DELETE /api/payments/:id - Delete payment record (Super Admin Only)
const deletePayment = async (req, res) => {
  try {
    const id = req.params.id;
    const deleted = await Payment.findOneAndDelete({ $or: [{ _id: id }, { invoiceId: id }] });
    if (!deleted) {
      return res.status(404).json({ status: 'error', message: 'Payment record not found.' });
    }
    try {
      emitSocketEvent('paymentStatusUpdated', { deletedId: id });
    } catch (sockErr) {}
    return res.status(200).json({ status: 'success', message: 'Payment record deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = {
  getRazorpayKey,
  createOrder,
  verifyPayment,
  getAllPayments,
  deletePayment,
};
