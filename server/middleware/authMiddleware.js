import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

/**
 * Middleware to protect routes requiring authentication
 */
export const protect = async (req, res, next) => {
  let token;

  // Extract token from Bearer Header or Cookies
  if (req.headers.authorization && /^Bearer\s+/i.test(req.headers.authorization)) {
    token = req.headers.authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return next(new ApiError(401, 'Authentication failed. No access token provided.'));
  }

  try {
    if (!process.env.ACCESS_TOKEN_SECRET) {
      return next(new ApiError(503, 'Authentication is not configured on this server.'));
    }
    const decoded = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET
    );

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return next(new ApiError(401, 'The user belonging to this token no longer exists.'));
    }
    if (decoded.ver !== user.accessTokenVersion) {
      return next(new ApiError(401, 'Access token has been revoked. Please sign in again.'));
    }

    req.user = user;
    next();
  } catch (_error) {
    return next(new ApiError(401, 'Invalid or expired access token. Please sign in again.'));
  }
};

/**
 * Middleware to restrict access based on user roles
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ApiError(403, `User role '${req.user?.role}' is not authorized to access this resource.`)
      );
    }
    next();
  };
};

export default { protect, authorize };
