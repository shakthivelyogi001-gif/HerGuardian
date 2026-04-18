import Contact from '../models/Contact.js';
import User from '../models/User.js';
import { validateContactAdd } from '../utils/validators.js';
import crypto from 'crypto';

export const addContact = async (req, res) => {
  try {
    const { error, value } = validateContactAdd(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // Check if user has reached contact limit
    const existingContacts = await Contact.countDocuments({ userId: req.userId });
    if (existingContacts >= 5) {
      return res.status(400).json({ error: 'Maximum 5 contacts allowed' });
    }

    const { name, phone, relationship, priority } = value;

    const contact = new Contact({
      userId: req.userId,
      name,
      phone,
      relationship,
      priority: priority || existingContacts + 1,
      permissionToken: crypto.randomBytes(32).toString('hex'),
    });

    await contact.save();

    res.status(201).json({
      message: 'Contact added successfully',
      contact,
    });
  } catch (error) {
    console.error('Add contact error:', error.message);
    res.status(500).json({ error: 'Failed to add contact' });
  }
};

export const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({ userId: req.userId })
      .sort({ priority: -1 });

    res.status(200).json(contacts);
  } catch (error) {
    console.error('Get contacts error:', error.message);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
};

export const updateContact = async (req, res) => {
  try {
    const { contactId } = req.params;
    const { name, phone, relationship, priority } = req.body;

    const contact = await Contact.findById(contactId);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    if (contact.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (name) contact.name = name;
    if (phone) contact.phone = phone;
    if (relationship) contact.relationship = relationship;
    if (priority) contact.priority = priority;

    await contact.save();

    res.status(200).json({
      message: 'Contact updated',
      contact,
    });
  } catch (error) {
    console.error('Update contact error:', error.message);
    res.status(500).json({ error: 'Failed to update contact' });
  }
};

export const deleteContact = async (req, res) => {
  try {
    const { contactId } = req.params;

    const contact = await Contact.findById(contactId);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    if (contact.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await Contact.findByIdAndDelete(contactId);

    res.status(200).json({ message: 'Contact deleted' });
  } catch (error) {
    console.error('Delete contact error:', error.message);
    res.status(500).json({ error: 'Failed to delete contact' });
  }
};

export const verifyContactPermission = async (req, res) => {
  try {
    const { permissionToken } = req.body;

    const contact = await Contact.findOne({ permissionToken });
    if (!contact) {
      return res.status(404).json({ error: 'Invalid permission token' });
    }

    contact.isVerified = true;
    contact.verifiedAt = new Date();
    contact.permissionToken = null;
    await contact.save();

    res.status(200).json({
      message: 'Contact verified',
      contact,
    });
  } catch (error) {
    console.error('Verify contact error:', error.message);
    res.status(500).json({ error: 'Failed to verify contact' });
  }
};

export const getContactDeviceToken = async (req, res) => {
  try {
    const { contactPhone } = req.params;

    const contact = await Contact.findOne({ phone: contactPhone });
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    const user = await User.findById(contact.userId).select('deviceToken');
    if (!user?.deviceToken) {
      return res.status(404).json({ error: 'No device token available' });
    }

    res.status(200).json({ deviceToken: user.deviceToken });
  } catch (error) {
    console.error('Get contact device token error:', error.message);
    res.status(500).json({ error: 'Failed to fetch contact device token' });
  }
};
