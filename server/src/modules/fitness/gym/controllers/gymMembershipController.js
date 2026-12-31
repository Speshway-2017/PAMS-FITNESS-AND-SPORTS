const User = require('../../../../models/User');
const Payment = require('../../../../models/Payment');
const { emitSocketEvent, emitToUser, emitToAdmins } = require('../../../../socket');
const { createAndEmitNotification } = require('../../../../utils/notificationHelper');

// PUT /api/users/:id/membership - Update/Purchase/Renew customer membership
const updateMembership = async (req, res) => {
  try {
    const { id } = req.params;
    const { plan, duration, amount, paymentMethod } = req.body;

    if (!plan) {
      return res.status(400).json({ status: 'error', message: 'Membership plan is required' });
    }

    const today = new Date().toISOString().split('T')[0];
    const expDate = new Date();
    const planDuration = duration || 'Monthly';
    if (planDuration === 'Monthly') expDate.setMonth(expDate.getMonth() + 1);
    else if (planDuration === 'Quarterly') expDate.setMonth(expDate.getMonth() + 3);
    else if (planDuration === 'Half-Yearly') expDate.setMonth(expDate.getMonth() + 6);
    else if (planDuration === 'Annual') expDate.setFullYear(expDate.getFullYear() + 1);
    else expDate.setMonth(expDate.getMonth() + 1);

    const updated = await User.findByIdAndUpdate(
      id,
      {
        membershipPlan: plan,
        membershipDuration: planDuration,
        membershipStatus: 'Active',
        membershipStartDate: today,
        membershipExpiry: expDate.toISOString().split('T')[0],
        amountPaid: Number(amount) || 0,
        paymentMethod: paymentMethod || 'Online Booking',
      },
      { new: true }
    ).select('-password');

    if (!updated) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    // Record payment/renewal ledger entry
    if (Number(amount) > 0 || (plan && plan !== 'No Active Plan')) {
      try {
        const invId = `INV-REN-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
        const newPayment = new Payment({
          invoiceId: invId,
          userId: updated._id,
          customerName: updated.name,
          customerEmail: updated.email,
          customerPhone: updated.phone || '',
          type: 'Renewal',
          planOrItem: plan,
          amount: Number(amount) || updated.amountPaid || 0,
          paymentMethod: paymentMethod || updated.paymentMethod || 'Cash',
          paymentStatus: 'Paid',
          date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        });
        await newPayment.save();
        console.log(`💳 Renewal Payment recorded: ${invId} for ${updated.name}`);
      } catch (payErr) {
        console.warn('Failed to record renewal payment:', payErr.message);
      }
    }

    try {
      const userObj = updated.toObject ? updated.toObject() : updated;
      emitToUser(updated._id, 'user:updated', { user: userObj });
      emitToUser(updated._id, 'membership:updated', { user: userObj, plan });
      emitSocketEvent('userUpdated', { user: userObj });
      emitSocketEvent('paymentStatusUpdated', {
        userId: updated._id,
        plan,
        amount: Number(amount) || 0,
      });
      emitToAdmins('user:updated', { user: userObj });
      await createAndEmitNotification({
        recipientId: updated._id,
        recipientRole: 'CUSTOMER',
        title: 'Membership Updated',
        description: `Your ${plan} (${planDuration}) membership is now active until ${updated.membershipExpiry}.`,
        notificationType: 'membership_updated',
      });
    } catch (sockErr) {
      console.warn('Update membership socket broadcast warning:', sockErr.message);
    }

    res.status(200).json({
      status: 'success',
      message: `Membership plan updated to ${plan}`,
      data: updated,
    });
  } catch (error) {
    console.error('Update membership error:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = {
  updateMembership,
};
