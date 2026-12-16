const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
    },
    department: {
      type: String,
      trim: true,
      default: 'General Studies',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    teamName: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [400, 'Notes cannot exceed 400 characters'],
      default: '',
    },
    ticketCode: {
      type: String,
      unique: true,
      default: () => `EE-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    },
    status: {
      type: String,
      enum: ['Confirmed', 'Pending', 'Waitlisted', 'Attended', 'Cancelled'],
      default: 'Confirmed',
    },
  },
  { timestamps: true }
);

registrationSchema.index({ event: 1, user: 1 });

module.exports = mongoose.model('Registration', registrationSchema);
