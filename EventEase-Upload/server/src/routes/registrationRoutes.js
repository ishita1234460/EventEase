const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  getMyRegistrations,
  cancelMyRegistration,
  getAllRegistrations,
  updateRegistrationStatus,
  getPublicStats,
  getAdminAnalytics,
} = require('../controllers/registrationController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/stats', getPublicStats);
router.post('/', protect, registerForEvent);
router.get('/my', protect, getMyRegistrations);
router.put('/:id/cancel', protect, cancelMyRegistration);

// Admin routes
router.get('/admin/all', protect, adminOnly, getAllRegistrations);
router.get('/admin/analytics', protect, adminOnly, getAdminAnalytics);
router.put('/admin/:id/status', protect, adminOnly, updateRegistrationStatus);

module.exports = router;
