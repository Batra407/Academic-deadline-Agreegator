import * as authService from '../services/authService.js';
import { registerSchema, loginSchema } from '../validators/index.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';

export const register = async (req, res, next) => {
  try {
    const validated = registerSchema.parse(req.body);
    const { user, token } = await authService.registerUser(validated);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return sendSuccess(res, { user, token }, 'Registration successful', 201);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const validated = loginSchema.parse(req.body);
    const { user, token } = await authService.loginUser(validated);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return sendSuccess(res, { user, token }, 'Login successful');
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res) => {
  res.clearCookie('token');
  return sendSuccess(res, null, 'Logged out successfully');
};

export const getMe = async (req, res) => {
  return sendSuccess(res, req.user, 'Current user retrieved');
};

