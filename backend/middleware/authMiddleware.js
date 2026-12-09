const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');

// Protect routes for logged-in users
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kallingal_car_rental_super_secure_jwt_secret_key_2026');

      // Check Admin collection first
      const admin = await Admin.findById(decoded.id).select('-password');
      if (admin) {
        req.user = {
          _id: admin._id,
          username: admin.username,
          name: admin.username,
          role: 'admin',
          isAdmin: true,
        };
        return next();
      }

      // Check User collection
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        if (!user.isActive) {
          return res.status(403).json({ success: false, message: 'Account is deactivated. Please contact support.' });
        }
        req.user = user;
        if (user.role === 'admin') {
          req.user.isAdmin = true;
        }
        return next();
      }

      return res.status(401).json({ success: false, message: 'Account not found for provided token' });
    } catch (error) {
      console.error('Auth verification failed:', error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, token invalid or expired' });
    }
  } else {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

// Admin only middleware
const adminOnly = async (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.isAdmin === true)) {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied: Admin privileges required' });
  }
};

// Optional auth (for views where user may or may not be logged in)
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kallingal_car_rental_super_secure_jwt_secret_key_2026');
      if (decoded.role === 'admin') {
        req.user = { id: decoded.id, role: 'admin' };
      } else {
        const user = await User.findById(decoded.id).select('-password');
        if (user && user.isActive) {
          req.user = user;
        }
      }
    } catch (e) {
      // Ignore token decode errors for optional auth
    }
  }
  next();
};

module.exports = { protect, adminOnly, optionalAuth };
