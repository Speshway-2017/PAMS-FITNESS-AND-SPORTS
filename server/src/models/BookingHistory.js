const mongoose = require('mongoose');

const bookingHistorySchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    previousStatus: {
      type: String,
      default: '',
    },
    newStatus: {
      type: String,
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedByName: {
      type: String,
      default: 'System',
    },
    updatedByRole: {
      type: String,
      default: 'system',
    },
    remarks: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

bookingHistorySchema.index({ bookingId: 1, createdAt: 1 });

const BookingHistory = mongoose.models.BookingHistory || mongoose.model('BookingHistory', bookingHistorySchema);
module.exports = BookingHistory;
