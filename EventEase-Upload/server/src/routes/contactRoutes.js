const express = require('express');
const router = express.Router();
const {
  submitContact,
  getMessages,
  updateMessageStatus,
} = require('../controllers/contactController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', submitContact);
router.get('/', protect, adminOnly, getMessages);
router.put('/:id/status', protect, adminOnly, updateMessageStatus);

module.exports = router;
