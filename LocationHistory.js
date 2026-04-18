import mongoose from 'mongoose';

const locationHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    coordinates: [
      {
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
        timestamp: {
          type: Date,
          default: Date.now,
        },
        accuracy: Number,
        speed: Number,
        heading: Number,
        encryptedData: String, // AES-256 encrypted coordinate data
      },
    ],
    isActive: {
      type: Boolean,
      default: false,
    },
    startTime: Date,
    endTime: Date,
    trustedContacts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    totalDistance: {
      type: Number,
      default: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

// Auto-expire location history after 24 hours retention policy
locationHistorySchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

export default mongoose.model('LocationHistory', locationHistorySchema);
