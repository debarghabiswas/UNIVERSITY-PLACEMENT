import Placement from '../models/Placement.js';

// @desc    Get all placements
// @route   GET /api/placements
// @access  Public/Private
export const getAllPlacements = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {};
    
    // If student, filter by active unless interviewPrep is requested
    if (req.user && req.user.type === 'student') {
      // Allow interview prep page to fetch all jobs (including closed/past)
      if (req.query.interviewPrep !== 'true') {
        filter.status = 'active';
        filter.applicationDeadline = { $gte: new Date() };
      }
    }

    // Filter by status if provided
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Filter by company name
    if (req.query.company) {
      filter.companyName = { $regex: req.query.company, $options: 'i' };
    }

    const placements = await Placement.find(filter)
      .populate('createdBy', 'name email')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Placement.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: placements.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      placements,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single placement
// @route   GET /api/placements/:id
// @access  Public/Private
export const getPlacementById = async (req, res, next) => {
  try {
    const placement = await Placement.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('applicants.student', 'name email rollNumber department cgpa');

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: 'Placement not found.',
      });
    }

    // If student, hide applicant details
    if (req.user && req.user.type === 'student') {
      placement.applicants = undefined;
    }

    res.status(200).json({
      success: true,
      placement,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new placement
// @route   POST /api/placements
// @access  Private (Admin)
export const createPlacement = async (req, res, next) => {
  try {
    const {
      companyName,
      position,
      description,
      requirements,
      salary,
      location,
      jobType,
      applicationDeadline,
      status,
      externalApplicationLink,
    } = req.body;

    if (!companyName || !position || !description || !applicationDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.',
      });
    }

    if (!externalApplicationLink) {
      return res.status(400).json({
        success: false,
        message: 'External application link is required.',
      });
    }

    const placement = await Placement.create({
      companyName,
      position,
      description,
      requirements,
      salary,
      location,
      jobType,
      applicationDeadline,
      status: status || 'active',
      externalApplicationLink,
      applicationMethod: 'external',
      createdBy: req.admin._id,
    });

    res.status(201).json({
      success: true,
      message: 'Placement created successfully.',
      placement,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update placement
// @route   PUT /api/placements/:id
// @access  Private (Admin)
export const updatePlacement = async (req, res, next) => {
  try {
    const {
      companyName,
      position,
      description,
      requirements,
      salary,
      location,
      jobType,
      applicationDeadline,
      status,
    } = req.body;

    const updateFields = {};
    if (companyName) updateFields.companyName = companyName;
    if (position) updateFields.position = position;
    if (description) updateFields.description = description;
    if (requirements) updateFields.requirements = requirements;
    if (salary) updateFields.salary = salary;
    if (location) updateFields.location = location;
    if (jobType) updateFields.jobType = jobType;
    if (applicationDeadline) updateFields.applicationDeadline = applicationDeadline;
    if (status) updateFields.status = status;

    const placement = await Placement.findByIdAndUpdate(
      req.params.id,
      updateFields,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: 'Placement not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Placement updated successfully.',
      placement,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete placement
// @route   DELETE /api/placements/:id
// @access  Private (Admin)
export const deletePlacement = async (req, res, next) => {
  try {
    const placement = await Placement.findByIdAndDelete(req.params.id);

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: 'Placement not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Placement deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update applicant status
// @route   PUT /api/placements/:id/applicants/:studentId
// @access  Private (Admin)
export const updateApplicantStatus = async (req, res, next) => {
  try {
    const { id, studentId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Please provide status.',
      });
    }

    const validStatuses = ['applied', 'shortlisted', 'rejected', 'selected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status.',
      });
    }

    const placement = await Placement.findById(id);

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: 'Placement not found.',
      });
    }

    const applicant = placement.applicants.find(
      (app) => app.student.toString() === studentId
    );

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: 'Applicant not found.',
      });
    }

    applicant.status = status;
    await placement.save();

    res.status(200).json({
      success: true,
      message: 'Applicant status updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get placement statistics
// @route   GET /api/placements/stats/overview
// @access  Private (Admin)
export const getPlacementStats = async (req, res, next) => {
  try {
    const totalPlacements = await Placement.countDocuments();
    const activePlacements = await Placement.countDocuments({ status: 'active' });
    const closedPlacements = await Placement.countDocuments({ status: 'closed' });
    
    const placements = await Placement.find();
    const totalApplications = placements.reduce(
      (sum, placement) => sum + placement.applicants.length,
      0
    );

    res.status(200).json({
      success: true,
      stats: {
        totalPlacements,
        activePlacements,
        closedPlacements,
        totalApplications,
      },
    });
  } catch (error) {
    next(error);
  }
};
