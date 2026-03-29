const authService = require('../services/authService');
const { sendSuccess } = require('../utils/responseUtils');

/**
 * POST /auth/signup
 * Register a new user
 */
const signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    const result = await authService.signup({ name, email, password, role });

    return sendSuccess(res, 201, 'Account created successfully', result);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /auth/login
 * Login and get JWT token
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const result = await authService.login({ email, password });

    return sendSuccess(res, 200, 'Login successful', result);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /auth/me
 * Get current user profile
 */
const getMe = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Profile fetched', { user: req.user });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /auth/users  [admin only]
 * List all users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await authService.getAllUsers();
    return sendSuccess(res, 200, 'Users fetched', { users });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /auth/users/:id/role  [admin only]
 * Update user role
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await authService.updateUserRole(req.params.id, role);
    return sendSuccess(res, 200, 'User role updated', { user });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /auth/users/:id/toggle  [admin only]
 * Toggle user active/inactive
 */
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await authService.toggleUserStatus(req.params.id);
    return sendSuccess(res, 200, `User ${user.isActive ? 'activated' : 'deactivated'}`, { user });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login, getMe, getAllUsers, updateUserRole, toggleUserStatus };
