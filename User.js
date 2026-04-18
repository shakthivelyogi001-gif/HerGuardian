import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      minlength: 8,
    },
    trustedContacts: [
      {
        contactId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Contact',
        },
        priority: {
          type: Number,
          min: 1,
          max: 5,
          default: 1,
        },
      },
    ],
    deviceToken: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      enum: ['user', 'guardian', 'admin'],
      default: 'user',
    },
    sosSettings: {
      distressThreshold: { type: Number, min: 1, max: 100, default: 70 },
      autoTriggerEnabled: { type: Boolean, default: false },
      shakeSensitivity: { type: Number, min: 1, max: 10, default: 5 },
    },
    privacySettings: {
      locationHistory: { type: Boolean, default: true },
      shareWithGuardians: { type: Boolean, default: true },
      allowIncidentReporting: { type: Boolean, default: true },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLocationUpdate: Date,
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

// Remove password from JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

export default mongoose.model('User', userSchema);
