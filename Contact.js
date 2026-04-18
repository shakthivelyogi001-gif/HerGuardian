import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: String,
    relationship: {
      type: String,
      enum: ['family', 'friend', 'colleague', 'other'],
      required: true,
    },
    priority: {
      type: Number,
      min: 1,
      max: 5,
      default: 1,
      index: true,
    },
    permissionToken: String,
    canViewLocation: {
      type: Boolean,
      default: true,
    },
    canReceiveAlerts: {
      type: Boolean,
      default: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verifiedAt: Date,
    lastNotifiedAt: Date,
    notes: String,
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

// Compound index for quick lookups
contactSchema.index({ userId: 1, priority: -1 });

export default mongoose.model('Contact', contactSchema);
