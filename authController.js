import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { validateRegister, validateLogin } from '../utils/validators.js';

export const register = async (req, res) => {
  try {
    const { error, value } = validateRegister(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { name, email, phone, password } = value;

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Create new user
    const user = new User({
      name,
      email,
      phone,
      passwordHash: password,
      role: 'user',
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY }
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: user.toJSON(),
      token,
    });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({ error: 'Registration failed' });
  }
};

export const login = async (req, res) => {
  try {
    const { error, value } = validateLogin(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { email, password } = value;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY }
    );

    res.status(200).json({
      message: 'Login successful',
      user: user.toJSON(),
      token,
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ error: 'Login failed' });
  }
};

export const updateDeviceToken = async (req, res) => {
  try {
    const { deviceToken } = req.body;
    if (!deviceToken) {
      return res.status(400).json({ error: 'Device token is required' });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { deviceToken },
      { new: true }
    );

    res.status(200).json({
      message: 'Device token updated',
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Update device token error:', error.message);
    res.status(500).json({ error: 'Failed to update device token' });
  }
};

export const updateSOSSettings = async (req, res) => {
  try {
    const { distressThreshold, autoTriggerEnabled, shakeSensitivity } = req.body;

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        'sosSettings.distressThreshold': distressThreshold,
        'sosSettings.autoTriggerEnabled': autoTriggerEnabled,
        'sosSettings.shakeSensitivity': shakeSensitivity,
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: 'SOS settings updated',
      sosSettings: user.sosSettings,
    });
  } catch (error) {
    console.error('Update SOS settings error:', error.message);
    res.status(500).json({ error: 'Failed to update SOS settings' });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('trustedContacts.contactId');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json(user.toJSON());
  } catch (error) {
    console.error('Get user profile error:', error.message);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
};

export const deleteUserAccount = async (req, res) => {
  try {
    const { password } = req.body;

    // Verify password
    const user = await User.findById(req.userId);
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    // Delete user (GDPR compliance)
    await User.findByIdAndDelete(req.userId);

    res.status(200).json({ message: 'Account deleted successfully (GDPR compliant)' });
  } catch (error) {
    console.error('Delete account error:', error.message);
    res.status(500).json({ error: 'Failed to delete account' });
  }
};
