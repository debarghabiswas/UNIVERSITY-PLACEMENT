import jwt from 'jsonwebtoken';
import { admin } from '../config/firebase.js';
import Student from '../models/Student.js';
import Admin from '../models/Admin.js';

// Firebase Authentication Middleware for Students
export const authenticateStudent = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided. Authorization denied.',
      });
    }

    const token = authHeader.split(' ')[1];

    try {
      // Verify Firebase token
      const decodedToken = await admin.auth().verifyIdToken(token);
      
      // Find or create student in database
      let student = await Student.findOne({ firebaseUid: decodedToken.uid });

      if (!student) {
        // Create student if doesn't exist
        student = await Student.create({
          firebaseUid: decodedToken.uid,
          email: decodedToken.email,
          name: decodedToken.name || decodedToken.email.split('@')[0],
        });
      }

      if (!student.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Account is inactive. Please contact admin.',
        });
      }

      req.student = student;
      req.user = { id: student._id, type: 'student' };
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token.',
        error: error.message,
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Authentication error.',
      error: error.message,
    });
  }
};

// JWT Authentication Middleware for Admins
export const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided. Authorization denied.',
      });
    }

    const token = authHeader.split(' ')[1];

    try {
      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find admin in database
      const admin = await Admin.findById(decoded.id);

      if (!admin) {
        return res.status(404).json({
          success: false,
          message: 'Admin not found.',
        });
      }

      if (!admin.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Admin account is inactive.',
        });
      }

      req.admin = admin;
      req.user = { id: admin._id, type: 'admin', role: admin.role };
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token.',
        error: error.message,
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Authentication error.',
      error: error.message,
    });
  }
};

// Check if user is super admin
export const isSuperAdmin = (req, res, next) => {
  if (req.user.type !== 'admin' || req.user.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin privileges required.',
    });
  }
  next();
};
