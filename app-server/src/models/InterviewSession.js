import mongoose from 'mongoose';

const interviewSessionSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    placementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Placement',
      required: true,
    },
    jobPosition: {
      type: String,
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    questions: [
      {
        questionId: mongoose.Schema.Types.ObjectId,
        question: {
          type: String,
          required: true,
        },
        category: String,
        sampleAnswer: String,
      },
    ],
    attempts: [
      {
        questionIndex: Number,
        question: String,
        audioUrl: String, // Firebase Storage URL if needed
        audioSize: Number, // in bytes
        audioMimeType: String,
        recordedAt: {
          type: Date,
          default: Date.now,
        },
        feedback: {
          score: {
            type: Number,
            min: 1,
            max: 10,
          },
          strengths: [String],
          improvements: [String],
          sampleAnswer: String,
          evaluatedAt: {
            type: Date,
            default: Date.now,
          },
        },
        retakeCount: {
          type: Number,
          default: 0,
        },
      },
    ],
    sessionStats: {
      totalQuestions: Number,
      questionsAttempted: {
        type: Number,
        default: 0,
      },
      averageScore: {
        type: Number,
        min: 1,
        max: 10,
      },
      bestScore: {
        type: Number,
        min: 1,
        max: 10,
      },
      worstScore: {
        type: Number,
        min: 1,
        max: 10,
      },
      completedAt: Date,
    },
    sessionStatus: {
      type: String,
      enum: ['in-progress', 'completed', 'abandoned'],
      default: 'in-progress',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for quick lookups
interviewSessionSchema.index({ studentId: 1, placementId: 1 });
interviewSessionSchema.index({ studentId: 1, createdAt: -1 });

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);

export default InterviewSession;
