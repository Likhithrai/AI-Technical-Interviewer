import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

// Helper to set HTTP-Only security cookies
const sendTokenResponse = async (user, statusCode, res, message = 'Success') => {
  user.accessTokenVersion = (user.accessTokenVersion || 0) + 1;
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  // Save refresh token to user document
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  };

  const userResponse = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  };

  res
    .status(statusCode)
    .cookie('accessToken', accessToken, { ...cookieOptions, maxAge: 24 * 60 * 60 * 1000 })
    .cookie('refreshToken', refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        statusCode,
        {
          user: userResponse,
          accessToken
        },
        message
      )
    );
};

/**
 * @desc    Register new user
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return next(new ApiError(400, 'Please provide name, email, and password.'));
    }

    if (password.length < 6) {
      return next(new ApiError(400, 'Password must be at least 6 characters.'));
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return next(new ApiError(400, 'An account with this email address already exists.'));
    }

    // Create user in database
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password
    });

    await sendTokenResponse(user, 201, res, 'User registered successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login existing user
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return next(new ApiError(400, 'Please provide both email and password.'));
    }

    // Query user including password field
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return next(new ApiError(401, 'Invalid email address or password.'));
    }

    // Verify password match
    const isMatch = await user.isPasswordMatch(password);
    if (!isMatch) {
      return next(new ApiError(401, 'Invalid email address or password.'));
    }

    await sendTokenResponse(user, 200, res, 'User logged in successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Logout user & clear tokens
 * @route   POST /api/v1/auth/logout
 * @access  Private
 */
export const logoutUser = async (req, res, next) => {
  try {
    if (req.user) {
      req.user.refreshToken = null;
      req.user.accessTokenVersion += 1;
      await req.user.save({ validateBeforeSave: false });
    }

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
    };

    res
      .status(200)
      .clearCookie('accessToken', cookieOptions)
      .clearCookie('refreshToken', cookieOptions)
      .json(new ApiResponse(200, null, 'User logged out successfully.'));
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Refresh Access Token using Refresh Token
 * @route   POST /api/v1/auth/refresh-token
 * @access  Public
 */
export const refreshAccessToken = async (req, res, next) => {
  try {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingRefreshToken || typeof incomingRefreshToken !== 'string') {
      return next(new ApiError(401, 'Refresh token is required.'));
    }

    const decoded = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const userId = decoded?.id || decoded?._id;
    if (!userId) {
      return next(new ApiError(401, 'Invalid refresh token payload.'));
    }

    const user = await User.findById(userId).select('+refreshToken');
    if (!user || !user.refreshToken) {
      return next(new ApiError(401, 'Refresh token is invalid or expired.'));
    }
    if (user.refreshToken !== incomingRefreshToken) {
      await User.findOneAndUpdate(
        { _id: user._id, refreshToken: user.refreshToken },
        { $set: { refreshToken: null }, $inc: { accessTokenVersion: 1 } }
      );
      return next(new ApiError(401, 'Refresh token reuse detected. Please sign in again.'));
    }

    const newRefreshToken = user.generateRefreshToken();
    const rotatedUser = await User.findOneAndUpdate(
      { _id: user._id, refreshToken: incomingRefreshToken },
      { $set: { refreshToken: newRefreshToken } },
      { new: true }
    );
    if (!rotatedUser) {
      return next(new ApiError(401, 'Refresh token is invalid or expired.'));
    }

    const newAccessToken = rotatedUser.generateAccessToken();

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    };
    const refreshCookieOptions = {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000
    };

    res
      .status(200)
      .cookie('accessToken', newAccessToken, cookieOptions)
      .cookie('refreshToken', newRefreshToken, refreshCookieOptions)
      .json(
        new ApiResponse(
          200,
          { accessToken: newAccessToken },
          'Access and refresh tokens refreshed successfully.'
        )
      );
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Refresh token has expired. Please log in again.'));
    }
    if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
      return next(new ApiError(401, 'Invalid refresh token format.'));
    }
    next(error);
  }
};

/**
 * @desc    Get Current Logged-in User Profile
 * @route   GET /api/v1/auth/me
 * @access  Private
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    res.status(200).json(new ApiResponse(200, { user: req.user }, 'Current user profile fetched.'));
  } catch (error) {
    next(error);
  }
};

export default {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser
};
