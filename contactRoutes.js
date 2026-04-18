import express from 'express';
import {
  addContact,
  getContacts,
  updateContact,
  deleteContact,
  verifyContactPermission,
  getContactDeviceToken,
} from '../controllers/contactController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/add', verifyToken, addContact);
router.get('/', verifyToken, getContacts);
router.put('/:contactId', verifyToken, updateContact);
router.delete('/:contactId', verifyToken, deleteContact);
router.post('/verify-permission', verifyContactPermission);
router.get('/device-token/:contactPhone', getContactDeviceToken);

export default router;
