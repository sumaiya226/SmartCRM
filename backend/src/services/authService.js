const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createError } = require('../utils/errorUtils');
const logger = require('../utils/logger');

/**
 * Generate JWT token for a user
 */
const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Register a new user
 */
const signup = async ({ name, email, password, role }) => {
  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw createError(409, 'An account with this email already exists');
  }

  // Validate role
  const allowedRoles = ['admin', 'manager', 'sales'];
  const userRole = allowedRoles.includes(role) ? role : 'sales';

  // Create user (password hashed in pre-save hook)
  const user = await User.create({ name, email, password, role: userRole });

  const token = generateToken(user._id, user.role);

  logger.success('AUTH', `New user registered: ${email} [${userRole}]`);

  return { user: user.toPublicJSON(), token };
};

/**
 * Login an existing user
 */
const login = async ({ email, password }) => {
  // Find user with password field
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw createError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw createError(403, 'Account has been deactivated. Contact your administrator.');
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw createError(401, 'Invalid email or password');
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id, user.role);

  logger.success('AUTH', `User logged in: ${email} [${user.role}]`);

  return { user: user.toPublicJSON(), token };
};

/**
 * Get all users (admin only)
 */
const getAllUsers = async () => {
  const users = await User.find({}).sort({ createdAt: -1 });
  return users;
};

/**
 * Update user role (admin only)
 */
const updateUserRole = async (userId, newRole) => {
  const allowedRoles = ['admin', 'manager', 'sales'];
  if (!allowedRoles.includes(newRole)) {
    throw createError(400, 'Invalid role. Must be admin, manager, or sales');
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { role: newRole },
    { new: true, runValidators: true }
  );

  if (!user) throw createError(404, 'User not found');

  logger.crm('AUTH', `User role updated: ${user.email} → ${newRole}`);
  return user;
};

/**
 * Toggle user active status (admin only)
 */
const toggleUserStatus = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw createError(404, 'User not found');

  user.isActive = !user.isActive;
  await user.save();

  logger.crm('AUTH', `User ${user.isActive ? 'activated' : 'deactivated'}: ${user.email}`);
  return user;
};

module.exports = { signup, login, generateToken, getAllUsers, updateUserRole, toggleUserStatus };
