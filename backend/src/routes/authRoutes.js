const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// Public routes
router.post('/signup', authController.signup);
router.post('/login', authController.login);

// Protected routes
router.get('/me', authenticate, authController.getMe);

// Admin-only routes
router.get('/users', authenticate, authorize('admin'), authController.getAllUsers);
router.patch('/users/:id/role', authenticate, authorize('admin'), authController.updateUserRole);
router.patch('/users/:id/toggle', authenticate, authorize('admin'), authController.toggleUserStatus);

module.exports = router;
