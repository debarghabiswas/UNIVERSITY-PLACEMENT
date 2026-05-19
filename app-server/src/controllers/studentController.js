import Student from '../models/Student.js';
import Placement from '../models/Placement.js';
import { parseResume } from '../utils/resumeParser.js';
import { findMatchingPlacements } from '../utils/jobMatcher.js';
import { extractResumeData } from '../utils/aiExtractor.js';
import fs from 'fs';

// ==================== STUDENT PORTAL ENDPOINTS ====================

// @desc    Get student profile by Firebase UID
// @route   GET /api/student/profile/:firebaseUid
// @access  Private (Student)
export const getProfileByFirebaseUid = async (req, res, next) => {
  try {
    const { firebaseUid } = req.params;

    const student = await Student.findOne({ firebaseUid })
      .populate('applications.placementId');

    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found',
      });
    }

    res.json({
      success: true,
      student,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
};

// @desc    Create or update student profile by Firebase UID
// @route   POST /api/student/profile/:firebaseUid
// @access  Private (Student)
export const updateProfileByFirebaseUid = async (req, res, next) => {
  try {
    const { firebaseUid } = req.params;
    const updateData = req.body;

    const student = await Student.findOneAndUpdate(
      { firebaseUid },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      success: true,
      student,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Server error',
    });
  }
};

// @desc    Upload and parse CV
// @route   POST /api/student/cv/upload
// @access  Private (Student)
export const uploadCV = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded',
      });
    }

    const file = req.file;

    // Validate file type
    if (file.mimetype !== 'application/pdf') {
      fs.unlinkSync(file.path);
      return res.status(400).json({
        success: false,
        error: 'Only PDF files are allowed',
      });
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      fs.unlinkSync(file.path);
      return res.status(400).json({
        success: false,
        error: 'File size must be less than 5MB',
      });
    }

    // Extract data using AI
    const extractedData = await extractResumeData(file.path);

    // Clean up local file
    fs.unlinkSync(file.path);

    res.json({
      success: true,
      cvUrl: null, // We're not uploading to Firebase Storage for now
      extractedData,
    });
  } catch (error) {
    console.error('CV upload error:', error);
    
    // Clean up file if it exists
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {
        // Ignore cleanup errors
      }
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process CV',
    });
  }
};

// @desc    Apply for a job (Student Portal)
// @route   POST /api/student/applications
// @access  Private (Student)
export const applyForJobPortal = async (req, res, next) => {
  try {
    const { placementId, studentId } = req.body;

    if (!placementId || !studentId) {
      return res.status(400).json({
        success: false,
        error: 'Placement ID and Student ID are required',
      });
    }

    // Check if placement exists
    const placement = await Placement.findById(placementId);
    if (!placement) {
      return res.status(404).json({
        success: false,
        error: 'Job not found',
      });
    }

    // Get student
    const student = await Student.findOne({ firebaseUid: studentId });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found',
      });
    }

    // Check if profile is complete
    if (!student.isProfileComplete) {
      return res.status(400).json({
        success: false,
        error: 'Please complete your profile before applying',
      });
    }

    // Check if already applied
    const alreadyApplied = student.applications && student.applications.some(
      app => app.placementId.toString() === placementId
    );

    if (alreadyApplied) {
      return res.status(400).json({
        success: false,
        error: 'You have already applied to this job',
      });
    }

    // Initialize applications array if it doesn't exist
    if (!student.applications) {
      student.applications = [];
    }

    // Add application
    student.applications.push({
      placementId,
      appliedAt: new Date(),
      status: 'pending',
    });

    // Also add to legacy field for backward compatibility
    if (!student.appliedPlacements.includes(placementId)) {
      student.appliedPlacements.push(placementId);
    }

    await student.save();

    res.json({
      success: true,
      application: student.applications[student.applications.length - 1],
    });
  } catch (error) {
    console.error('Apply for job error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Server error',
    });
  }
};

// @desc    Get student's applications (Student Portal)
// @route   GET /api/student/applications
// @access  Private (Student)
export const getMyApplications = async (req, res, next) => {
  try {
    const { studentId } = req.query;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        error: 'Student ID is required',
      });
    }

    const student = await Student.findOne({ firebaseUid: studentId })
      .populate('applications.placementId');

    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found',
      });
    }

    res.json({
      success: true,
      applications: student.applications || [],
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
};

// @desc    Toggle bookmark for a placement (Student Portal)
// @route   POST /api/student/bookmarks/:id
// @access  Private (Student)
export const toggleBookmark = async (req, res, next) => {
  try {
    const placementId = req.params.id;
    const { firebaseUid } = req.body;

    if (!firebaseUid) {
      return res.status(400).json({
        success: false,
        error: 'Student ID (firebaseUid) is required',
      });
    }

    // Check if placement exists
    const placement = await Placement.findById(placementId);
    if (!placement) {
      return res.status(404).json({
        success: false,
        error: 'Job not found',
      });
    }

    // Get student
    const student = await Student.findOne({ firebaseUid });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found',
      });
    }

    // Initialize bookmarks array if it doesn't exist
    if (!student.bookmarks) {
      student.bookmarks = [];
    }

    // Check if already bookmarked
    const bookmarkIndex = student.bookmarks.findIndex(
      id => id.toString() === placementId
    );

    let isBookmarked = false;

    if (bookmarkIndex > -1) {
      // Remove bookmark
      student.bookmarks.splice(bookmarkIndex, 1);
      isBookmarked = false;
    } else {
      // Add bookmark (prevent duplicates)
      if (!student.bookmarks.some(id => id.toString() === placementId)) {
        student.bookmarks.push(placementId);
      }
      isBookmarked = true;
    }

    await student.save();

    res.json({
      success: true,
      isBookmarked,
      bookmarks: student.bookmarks,
    });
  } catch (error) {
    console.error('Toggle bookmark error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Server error',
    });
  }
};

// ==================== EXISTING ENDPOINTS ====================

// @desc    Get current student profile
// @route   GET /api/students/profile
// @access  Private (Student)
export const getStudentProfile = async (req, res, next) => {
  try {
    const student = await Student.findById(req.student._id).populate(
      'appliedPlacements',
      'companyName position status applicationDeadline'
    );

    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student profile
// @route   PUT /api/students/profile
// @access  Private (Student)
export const updateStudentProfile = async (req, res, next) => {
  try {
    const {
      name,
      phone,
      rollNumber,
      department,
      graduationYear,
      cgpa,
      skills,
    } = req.body;

    const updateFields = {};
    if (name) updateFields.name = name;
    if (phone) updateFields.phone = phone;
    if (rollNumber) updateFields.rollNumber = rollNumber;
    if (department) updateFields.department = department;
    if (graduationYear) updateFields.graduationYear = graduationYear;
    if (cgpa !== undefined) updateFields.cgpa = cgpa;
    if (skills) updateFields.skills = skills;

    const student = await Student.findByIdAndUpdate(
      req.student._id,
      updateFields,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload student resume
// @route   POST /api/students/resume
// @access  Private (Student)
export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file.',
      });
    }

    // Parse resume (mock implementation)
    const parsedData = parseResume(req.file.filename);

    // Update student with resume info
    const student = await Student.findByIdAndUpdate(
      req.student._id,
      {
        resume: {
          filename: req.file.filename,
          path: req.file.path,
          uploadedAt: new Date(),
          parsedData: parsedData,
        },
        // Update skills from parsed data
        skills: parsedData.skills,
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Resume uploaded and parsed successfully.',
      resume: student.resume,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get matching placements for student
// @route   GET /api/students/matches
// @access  Private (Student)
export const getMatchingPlacements = async (req, res, next) => {
  try {
    const student = await Student.findById(req.student._id);

    // Get all active placements
    const placements = await Placement.find({
      status: 'active',
      applicationDeadline: { $gte: new Date() },
    });

    // Find matching placements
    const matches = findMatchingPlacements(student, placements);

    res.status(200).json({
      success: true,
      count: matches.length,
      matches,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply for a placement
// @route   POST /api/students/placements/:id/apply
// @access  Private (Student)
export const applyForPlacement = async (req, res, next) => {
  try {
    const placementId = req.params.id;
    const studentId = req.student._id;

    // Check if placement exists and is active
    const placement = await Placement.findById(placementId);

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: 'Placement not found.',
      });
    }

    if (placement.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This placement is not accepting applications.',
      });
    }

    if (new Date() > placement.applicationDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Application deadline has passed.',
      });
    }

    // Redirect to external application link
    if (placement.externalApplicationLink) {
      return res.status(200).json({
        success: true,
        message: 'Please complete your application using the external link.',
        redirectTo: placement.externalApplicationLink,
        placement: {
          _id: placement._id,
          companyName: placement.companyName,
          position: placement.position,
        },
      });
    }

    // Fallback: Internal application (legacy support)
    // Check if already applied
    const alreadyApplied = placement.applicants.some(
      (applicant) => applicant.student.toString() === studentId.toString()
    );

    if (alreadyApplied) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this placement.',
      });
    }

    // Add student to placement applicants
    placement.applicants.push({
      student: studentId,
      appliedAt: new Date(),
      status: 'applied',
    });

    await placement.save();

    // Add placement to student's applied placements
    await Student.findByIdAndUpdate(studentId, {
      $addToSet: { appliedPlacements: placementId },
    });

    res.status(200).json({
      success: true,
      message: 'Application submitted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students (Admin only)
// @route   GET /api/students
// @access  Private (Admin)
export const getAllStudents = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const students = await Student.find()
      .select('-firebaseUid')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Student.countDocuments();

    res.status(200).json({
      success: true,
      count: students.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      students,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student by ID (Admin only)
// @route   GET /api/students/:id
// @access  Private (Admin)
export const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .select('-firebaseUid')
      .populate('appliedPlacements', 'companyName position status');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    next(error);
  }
};
