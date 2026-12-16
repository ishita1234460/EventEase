const mongoose = require('mongoose');

const scheduleItemSchema = new mongoose.Schema(
  {
    time: { type: String, required: true },
    activity: { type: String, required: true },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    tagline: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      enum: [
        'Technology',
        'Hackathon',
        'Cultural',
        'Sports',
        'Photography',
        'Entrepreneurship',
        'Dance',
        'Art & Design',
      ],
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: [260, 'Short description cannot exceed 260 characters'],
    },
    description: {
      type: String,
      required: [true, 'Full description is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    time: {
      type: String,
      required: [true, 'Event time is required'],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Event image URL is required'],
      trim: true,
    },
    organizerName: {
      type: String,
      required: [true, 'Organizer name is required'],
      trim: true,
    },
    organizerClub: {
      type: String,
      trim: true,
      default: 'Campus Student Council',
    },
    organizerEmail: {
      type: String,
      required: [true, 'Organizer email is required'],
      trim: true,
      lowercase: true,
    },
    organizerPhone: {
      type: String,
      trim: true,
      default: '+1 (555) 234-8910',
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      default: 200,
    },
    registeredCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isHighlighted: {
      type: Boolean,
      default: false,
    },
    highlights: {
      type: [String],
      default: [],
    },
    schedule: {
      type: [scheduleItemSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

eventSchema.pre('save', function generateSlug(next) {
  if (!this.slug || this.isModified('title')) {
    const base = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    this.slug = `${base}-${Date.now().toString(36).slice(-4)}`;
  }
  next();
});

module.exports = mongoose.model('Event', eventSchema);
