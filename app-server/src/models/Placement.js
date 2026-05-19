import mongoose from 'mongoose';

const placementSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
    },
    position: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    requirements: {
      minCGPA: {
        type: Number,
        min: 0,
        max: 10,
      },
      eligibleDepartments: [String],
      graduationYear: [Number],
      requiredSkills: [String],
      degreeRequired: [String],
      maxBacklogs: {
        type: Number,
        default: null,
      },
      experience: {
        type: String,
        default: 'Fresher',
      },
    },
    benefits: [String],
    responsibilities: [String],
    jobDescriptionFile: {
      url: String,
      path: String,
      filename: String,
      uploadedAt: Date,
    },
    externalApplicationLink: {
      type: String,
      trim: true,
      default: null,
    },
    applicationMethod: {
      type: String,
      enum: ['internal', 'external'],
      default: 'external',
    },
    salary: {
      type: String,
    },
    location: {
      type: String,
    },
    jobType: {
      type: String,
      enum: ['Full-time', 'Internship', 'Part-time', 'Contract'],
      default: 'Full-time',
    },
    applicationDeadline: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'draft'],
      default: 'active',
    },
    applicants: [
      {
        student: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Student',
        },
        appliedAt: {
          type: Date,
          default: Date.now,
        },
        status: {
          type: String,
          enum: ['applied', 'shortlisted', 'rejected', 'selected'],
          default: 'applied',
        },
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
placementSchema.index({ companyName: 1 });
placementSchema.index({ status: 1 });
placementSchema.index({ applicationDeadline: 1 });

const Placement = mongoose.model('Placement', placementSchema);

export default Placement;
