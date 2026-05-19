import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
    },
    address: {
      type: String,
    },
    about: {
      type: String,
    },
    rollNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    department: {
      type: String,
    },
    graduationYear: {
      type: Number,
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
    },
    skills: [String],
    education: [{
      degree: String,
      institution: String,
      year: String,
      cgpa: String,
    }],
    experience: [{
      title: String,
      company: String,
      duration: String,
      description: String,
    }],
    cvUrl: {
      type: String,
    },
    isProfileComplete: {
      type: Boolean,
      default: false,
    },
    applications: [{
      placementId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Placement',
      },
      appliedAt: {
        type: Date,
        default: Date.now,
      },
      status: {
        type: String,
        enum: ['pending', 'reviewing', 'shortlisted', 'rejected'],
        default: 'pending',
      },
    }],
    resume: {
      filename: String,
      path: String,
      url: String,
      uploadedAt: Date,
      parsedData: {
        education: [{
          degree: String,
          institution: String,
          year: String,
          cgpa: String,
        }],
        experience: [{
          company: String,
          position: String,
          duration: String,
          description: String,
        }],
        skills: [String],
        projects: [{
          name: String,
          description: String,
          technologies: [String],
        }],
        certifications: [String],
        achievements: [String],
        languages: [String],
        summary: String,
      },
    },
    appliedPlacements: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Placement',
      },
    ],
    bookmarks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Placement',
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Note: Indexes are automatically created by unique: true in schema fields
// No need for explicit index() calls - they create duplicates

const Student = mongoose.model('Student', studentSchema);

export default Student;
