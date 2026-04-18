import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema(
  {
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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
    category: {
      type: String,
      enum: ['harassment', 'theft', 'accident', 'assault', 'other'],
      required: true,
      index: true,
    },
    description: {
      type: String,
      maxlength: 500,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    numberOfReports: {
      type: Number,
      default: 1,
      index: true,
    },
    relatedSOSEventId: mongoose.Schema.Types.ObjectId,
    images: [String], // URLs to uploaded images
    status: {
      type: String,
      enum: ['reported', 'under_review', 'resolved', 'dismissed'],
      default: 'reported',
    },
    isAnonymous: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Index for geospatial queries (heatmap)
incidentSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });

// Auto-expire incidents after 1 year
incidentSchema.index({ createdAt: 1 }, { expireAfterSeconds: 31536000 });

export default mongoose.model('Incident', incidentSchema);
