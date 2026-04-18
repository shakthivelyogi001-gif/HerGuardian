import mongoose from 'mongoose';

const sosEventSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    location: {
      latitude: {
        type: Number,
        required: true,
        min: -90,
        max: 90,
      },
      longitude: {
        type: Number,
        required: true,
        min: -180,
        max: 180,
      },
      address: String,
    },
    status: {
      type: String,
      enum: ['triggered', 'acknowledged', 'resolved', 'cancelled'],
      default: 'triggered',
    },
    notifiedContacts: [
      {
        contactId: mongoose.Schema.Types.ObjectId,
        phone: String,
        name: String,
        notifiedAt: { type: Date, default: Date.now },
        acknowledgedAt: Date,
        status: {
          type: String,
          enum: ['pending', 'sent', 'failed', 'acknowledged'],
          default: 'pending',
        },
      },
    ],
    triggerType: {
      type: String,
      enum: ['manual', 'shake', 'distress', 'fake_call'],
      default: 'manual',
    },
    deviceInfo: {
      deviceId: String,
      osType: String,
      appVersion: String,
    },
    notes: String,
    isEncrypted: {
      type: Boolean,
      default: true,
    },
    encryptedLocation: String, // AES-256 encrypted location data
  },
  { timestamps: true }
);

// Auto-expire SOS events after 90 days
sosEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });

export default mongoose.model('SOSEvent', sosEventSchema);
