import Placement from '../models/Placement.js';
import Student from '../models/Student.js';
import InterviewSession from '../models/InterviewSession.js';
import { uploadToFirebase } from '../utils/firebaseStorage.js';
import { extractJobDetailsFromJD, extractStudentProfileFromCV, generateInterviewQuestions, evaluateInterviewAnswer } from '../utils/aiExtractor.js';

/**
 * @desc Generate interview questions from job description (Student Portal)
 * @route POST /api/ai/interview-questions
 * @access Public
 */
export const getInterviewQuestions = async (req, res) => {
  try {
    const { jdText } = req.body;

    // Validation
    if (!jdText) {
      return res.status(400).json({
        success: false,
        error: 'Job description text is required',
      });
    }

    if (typeof jdText !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Job description must be plain text',
      });
    }

    if (jdText.trim().length < 50) {
      return res.status(400).json({
        success: false,
        error: 'Job description must be at least 50 characters',
      });
    }

    console.log(`🚀 Generating interview questions for ${jdText.length} character JD`);

    // Generate questions using AI
    const questions = await generateInterviewQuestions(jdText);

    // Validate we got questions
    if (!questions || questions.length === 0) {
      return res.status(500).json({
        success: false,
        error: 'No interview questions were generated. Please try again with more detailed job description.',
      });
    }

    res.json({
      success: true,
      questions,
      count: questions.length,
    });
  } catch (error) {
    console.error('❌ Generate interview questions error:', error.message);
    
    // Determine appropriate status code
    let statusCode = 500;
    let errorMessage = error.message || 'Failed to generate interview questions';

    // Handle specific error cases
    if (error.message.includes('at least 50 characters')) {
      statusCode = 400;
    } else if (error.message.includes('required fields')) {
      statusCode = 500;
      errorMessage = 'AI response was malformed. This may be a temporary issue. Please try again.';
    } else if (error.message.includes('GEMINI_API_KEY')) {
      statusCode = 503;
      errorMessage = 'AI service is not configured. Please contact administrator.';
    }

    res.status(statusCode).json({
      success: false,
      error: errorMessage,
    });
  }
};

/**
 * @desc Evaluate audio answer for interview question
 * @route POST /api/ai/evaluate-answer
 * @access Public
 */
export const evaluateAudioAnswer = async (req, res) => {
  try {
    const { question } = req.body;
    
    // Validation
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Audio file is required',
      });
    }

    if (!question || question.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Question text is required',
      });
    }

    console.log(`🎤 Evaluating answer: Audio ${req.file.size} bytes (${req.file.mimetype}), Question: "${question.substring(0, 50)}..."`);

    // Pass buffer directly to AI
    const feedback = await evaluateInterviewAnswer(
      question, 
      req.file.buffer, 
      req.file.mimetype
    );

    // Validate feedback
    if (!feedback || typeof feedback.score !== 'number') {
      return res.status(500).json({
        success: false,
        error: 'Invalid feedback received from AI service',
      });
    }

    res.json({
      success: true,
      feedback,
    });
  } catch (error) {
    console.error('❌ Evaluate answer error:', error.message);
    
    let statusCode = 500;
    let errorMessage = error.message || 'Failed to evaluate answer';

    // Handle specific error cases
    if (error.message.includes('GEMINI_API_KEY')) {
      statusCode = 503;
      errorMessage = 'AI service is not configured. Please contact administrator.';
    } else if (error.message.includes('Audio buffer is empty')) {
      statusCode = 400;
      errorMessage = 'No audio data received. Please try recording again.';
    } else if (error.message.includes('malformed') || error.message.includes('parsing')) {
      statusCode = 500;
      errorMessage = 'AI response was malformed. This may be a temporary issue. Please try again.';
    }

    res.status(statusCode).json({
      success: false,
      error: errorMessage,
    });
  }
};

/**
 * @desc Step 1: Upload JD file and extract ALL positions with AI (Admin/Placement Officer only)
 * @route POST /api/ai/upload-jd
 * @access Private (Admin)
 * 
 * Officer uploads ONLY the JD file. AI extracts ALL positions automatically.
 * Returns array of all positions for wizard flow (Job 1 → Job 2 → Job 3...)
 */
export const uploadJobDescription = async (req, res) => {
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a JD file (PDF/DOC/DOCX/TXT)',
      });
    }

    const file = req.file;

    // Upload file to Firebase Storage FIRST
    const { url, path: filePath, filename } = await uploadToFirebase(
      file,
      'job-descriptions'
    );

    console.log(`📤 File uploaded to Firebase: ${url}`);

    // Extract ALL job positions using AI - Pass both buffer and URL
    const extractionResult = await extractJobDetailsFromJD(file.buffer, url, null);

    // Check if extraction was successful
    if (!extractionResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to extract job details from JD',
        error: extractionResult.error,
      });
    }

    const extractedData = extractionResult.data;

    // Check if multiple positions detected
    const allPositions = [];
    
    // Always add the primary position first
    allPositions.push({
      step: 1,
      ...extractedData,
      // Remove the multiplePositions and otherPositions fields from individual position
      multiplePositions: undefined,
      otherPositions: undefined,
    });

    // If multiple positions detected, add them to the array
    if (extractedData.multiplePositions && extractedData.otherPositions) {
      extractedData.otherPositions.forEach((positionName, index) => {
        allPositions.push({
          step: index + 2,
          companyName: extractedData.companyName,
          position: positionName,
          description: extractedData.description,
          requirements: extractedData.requirements,
          salary: extractedData.salary, // Can be updated in UI
          location: extractedData.location,
          jobType: extractedData.jobType,
          benefits: extractedData.benefits,
          responsibilities: extractedData.responsibilities,
        });
      });
    }

    res.json({
      success: true,
      message: `JD uploaded successfully! ${allPositions.length} position(s) detected.`,
      totalPositions: allPositions.length,
      positions: allPositions, // Array of all positions for wizard flow
      fileInfo: {
        url,
        path: filePath,
        filename,
      },
      workflow: {
        description: 'Wizard flow: Set deadline and form link for each position',
        currentStep: 1,
        totalSteps: allPositions.length,
      },
      nextStep: `Review Job 1/${allPositions.length}, add deadline and form link, then POST to /api/ai/confirm-jd`,
    });
  } catch (error) {
    console.error('Upload JD error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to process JD file',
    });
  }
};

/**
 * @desc Upload student CV and extract profile using AI (Student only)
 * @route POST /api/ai/upload-cv
 * @access Private (Student)
 */
export const uploadStudentCV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload your CV/Resume',
      });
    }

    // Extract profile details using Gemini AI (directly from buffer)
    const extractionResult = await extractStudentProfileFromCV(req.file.buffer);

    if (!extractionResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to extract profile details from CV',
        error: extractionResult.error,
      });
    }

    // Upload CV to Firebase Storage
    const uploadResult = await uploadToFirebase(req.file, 'resumes');

    if (!uploadResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to upload CV to Firebase Storage',
        error: uploadResult.error,
      });
    }

    // Update student profile with extracted data
    const student = await Student.findOneAndUpdate(
      { firebaseUid: req.user.uid },
      {
        $set: {
          name: extractionResult.data.name || req.user.name,
          email: extractionResult.data.email || req.user.email,
          phone: extractionResult.data.phone,
          rollNumber: extractionResult.data.rollNumber,
          department: extractionResult.data.department,
          graduationYear: extractionResult.data.graduationYear,
          cgpa: extractionResult.data.cgpa,
          skills: extractionResult.data.skills || extractionResult.data.languages || [],
          resume: {
            filename: uploadResult.filename,
            path: uploadResult.path,
            url: uploadResult.url,
            uploadedAt: new Date(),
            parsedData: {
              education: extractionResult.data.education || [],
              experience: extractionResult.data.experience || [],
              skills: extractionResult.data.skills || [],
              projects: extractionResult.data.projects || [],
              certifications: extractionResult.data.certifications || [],
              achievements: extractionResult.data.achievements || [],
              languages: extractionResult.data.languages || [],
              summary: extractionResult.data.summary || '',
            },
          },
        },
      },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: 'CV uploaded and profile updated successfully',
      student,
      extractedData: extractionResult.data,
    });
  } catch (error) {
    console.error('Upload CV error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to process CV',
    });
  }
};

/**
 * @desc Step 2: Confirm and save job with deadline and form link (Admin/Placement Officer only)
 * @route POST /api/ai/confirm-jd
 * @access Private (Admin)
 * 
 * Used in wizard flow: Officer confirms each position one by one with deadline + form link.
 * Supports both single and multiple position workflows.
 */
export const confirmJobDescription = async (req, res) => {
  try {
    const {
      companyName,
      position,
      description,
      requirements,
      salary,
      location,
      jobType,
      benefits,
      responsibilities,
      applicationDeadline,
      externalApplicationLink,
      fileInfo,
      status = 'active',
      // Wizard flow fields
      currentStep,
      totalSteps,
    } = req.body;

    // Validate required fields
    if (!companyName || !position || !description) {
      return res.status(400).json({
        success: false,
        message: 'Company name, position, and description are required',
      });
    }

    if (!applicationDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Application deadline is required',
      });
    }

    if (!externalApplicationLink) {
      return res.status(400).json({
        success: false,
        message: 'External application form link is required',
      });
    }

    // Create placement in database
    const placement = await Placement.create({
      companyName,
      position,
      description,
      requirements: requirements || {},
      salary,
      location,
      jobType,
      benefits,
      responsibilities,
      applicationDeadline: new Date(applicationDeadline),
      externalApplicationLink,
      applicationMethod: 'external',
      jobDescriptionFile: fileInfo || null,
      createdBy: req.admin._id,
      status,
    });

    // Determine if there are more positions to process
    const hasMorePositions = currentStep && totalSteps && currentStep < totalSteps;

    res.status(201).json({
      success: true,
      message: hasMorePositions 
        ? `Job ${currentStep}/${totalSteps} created successfully! Proceed to next position.`
        : 'Job placement created successfully!',
      placement,
      wizard: hasMorePositions ? {
        currentStep: currentStep + 1,
        totalSteps,
        remainingPositions: totalSteps - currentStep,
        nextAction: `Now set deadline and form link for Job ${currentStep + 1}/${totalSteps}`,
      } : null,
    });
  } catch (error) {
    console.error('Confirm JD error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create job placement',
    });
  }
};

/**
 * @desc Create additional position from same JD (Admin/Placement Officer only)
 * @route POST /api/ai/duplicate-job/:id
 * @access Private (Admin)
 * 
 * Use this when a JD contains multiple positions (e.g., SDE-1, SDE-2, SDE-3)
 * It copies the base job details (company, JD file, form link) and lets you update position-specific details
 */
export const duplicateJobForNewPosition = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      position,
      description,
      requirements,
      salary,
      applicationDeadline,
    } = req.body;

    // Get the original placement
    const originalPlacement = await Placement.findById(id);

    if (!originalPlacement) {
      return res.status(404).json({
        success: false,
        message: 'Original placement not found',
      });
    }

    // Validate required fields for new position
    if (!position) {
      return res.status(400).json({
        success: false,
        message: 'Position is required for the new job',
      });
    }

    // Create new placement with same company/JD file/form link but different position
    const newPlacement = await Placement.create({
      companyName: originalPlacement.companyName,
      position: position, // NEW position
      description: description || originalPlacement.description,
      requirements: requirements || originalPlacement.requirements,
      salary: salary || originalPlacement.salary,
      location: originalPlacement.location,
      jobType: originalPlacement.jobType,
      benefits: originalPlacement.benefits,
      responsibilities: originalPlacement.responsibilities,
      applicationDeadline: applicationDeadline
        ? new Date(applicationDeadline)
        : originalPlacement.applicationDeadline,
      externalApplicationLink: originalPlacement.externalApplicationLink, // SAME form link
      applicationMethod: originalPlacement.applicationMethod,
      jobDescriptionFile: originalPlacement.jobDescriptionFile, // SAME JD file
      createdBy: req.admin._id,
      status: 'draft', // Start as draft for review
    });

    res.status(201).json({
      success: true,
      message: `New position "${position}" created successfully from the same JD!`,
      placement: newPlacement,
      note: 'Review and activate this position when ready',
    });
  } catch (error) {
    console.error('Duplicate job error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create duplicate job',
    });
  }
};

/**
 * @desc Create a new interview session
 * @route POST /api/ai/interview-session
 * @access Public
 */
export const createInterviewSession = async (req, res) => {
  try {
    const { studentId, placementId, questions, jobPosition, companyName } = req.body;

    // Validation
    if (!studentId || !placementId || !questions || questions.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'studentId, placementId, and questions array are required',
      });
    }

    console.log(`📝 Creating interview session for student ${studentId} on placement ${placementId}`);

    // Create session
    const session = await InterviewSession.create({
      studentId,
      placementId,
      jobPosition,
      companyName,
      questions: questions.map((q) => ({
        question: q.question,
        category: q.category,
        sampleAnswer: q.sampleAnswer,
      })),
      sessionStats: {
        totalQuestions: questions.length,
        questionsAttempted: 0,
      },
      sessionStatus: 'in-progress',
    });

    console.log(`✅ Interview session created: ${session._id}`);

    res.status(201).json({
      success: true,
      message: 'Interview session created successfully',
      sessionId: session._id,
      totalQuestions: session.sessionStats.totalQuestions,
    });
  } catch (error) {
    console.error('❌ Create interview session error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create interview session: ' + error.message,
    });
  }
};

/**
 * @desc Save interview attempt (question + answer + feedback)
 * @route POST /api/ai/interview-attempt
 * @access Public
 */
export const saveInterviewAttempt = async (req, res) => {
  try {
    const { sessionId, questionIndex, question, feedback } = req.body;
    const audioFile = req.file;

    // Validation
    if (!sessionId || questionIndex === undefined || !question || !feedback) {
      return res.status(400).json({
        success: false,
        error: 'sessionId, questionIndex, question, and feedback are required',
      });
    }

    if (!audioFile) {
      return res.status(400).json({
        success: false,
        error: 'Audio file is required',
      });
    }

    console.log(`📝 Saving interview attempt for session ${sessionId}, question ${questionIndex}`);

    // Find existing session
    const session = await InterviewSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Interview session not found',
      });
    }

    // Upload audio to Firebase if needed (optional)
    let audioUrl = null;
    try {
      const uploadResult = await uploadToFirebase(audioFile, `interview-answers/${sessionId}`);
      audioUrl = uploadResult.url;
      console.log(`📤 Audio uploaded to Firebase: ${audioUrl}`);
    } catch (uploadError) {
      console.warn('⚠️ Audio upload to Firebase failed, continuing without URL:', uploadError.message);
    }

    // Create attempt object
    const attempt = {
      questionIndex,
      question,
      audioUrl,
      audioSize: audioFile.size,
      audioMimeType: audioFile.mimetype,
      recordedAt: new Date(),
      feedback: {
        score: feedback.score,
        strengths: feedback.strengths || [],
        improvements: feedback.improvements || [],
        sampleAnswer: feedback.sampleAnswer,
        evaluatedAt: new Date(),
      },
    };

    // Check if there's already an attempt for this question
    const existingAttemptIndex = session.attempts.findIndex(
      (att) => att.questionIndex === questionIndex
    );

    if (existingAttemptIndex !== -1) {
      // Update retake count and replace attempt
      attempt.retakeCount = (session.attempts[existingAttemptIndex].retakeCount || 0) + 1;
      session.attempts[existingAttemptIndex] = attempt;
    } else {
      // Add new attempt
      session.attempts.push(attempt);
    }

    // Update session stats
    session.sessionStats.questionsAttempted = session.attempts.length;

    // Calculate average, best, and worst scores
    const scores = session.attempts.map((att) => att.feedback.score).filter((s) => s);
    if (scores.length > 0) {
      session.sessionStats.averageScore =
        scores.reduce((a, b) => a + b, 0) / scores.length;
      session.sessionStats.bestScore = Math.max(...scores);
      session.sessionStats.worstScore = Math.min(...scores);
    }

    // Save updated session
    await session.save();

    console.log(`✅ Interview attempt saved. Session stats:`, {
      attemptedQuestions: session.sessionStats.questionsAttempted,
      totalQuestions: session.sessionStats.totalQuestions,
      averageScore: session.sessionStats.averageScore?.toFixed(2),
    });

    res.status(201).json({
      success: true,
      message: 'Interview attempt saved successfully',
      sessionId: session._id,
      sessionStats: session.sessionStats,
      isCompleted:
        session.sessionStats.questionsAttempted ===
        session.sessionStats.totalQuestions,
    });
  } catch (error) {
    console.error('❌ Save interview attempt error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to save interview attempt: ' + error.message,
    });
  }
};

/**
 * @desc Complete interview session
 * @route POST /api/ai/interview-session/:sessionId/complete
 * @access Public
 */
export const completeInterviewSession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Validation
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: 'sessionId is required',
      });
    }

    console.log(`🏁 Completing interview session ${sessionId}`);

    // Find and update session
    const session = await InterviewSession.findByIdAndUpdate(
      sessionId,
      {
        sessionStatus: 'completed',
        'sessionStats.completedAt': new Date(),
      },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Interview session not found',
      });
    }

    console.log(`✅ Interview session completed:`, {
      totalQuestions: session.sessionStats.totalQuestions,
      questionsAttempted: session.sessionStats.questionsAttempted,
      averageScore: session.sessionStats.averageScore?.toFixed(2),
      completedAt: session.sessionStats.completedAt,
    });

    res.json({
      success: true,
      message: 'Interview session completed successfully',
      sessionStats: session.sessionStats,
    });
  } catch (error) {
    console.error('❌ Complete interview session error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to complete interview session: ' + error.message,
    });
  }
};

/**
 * @desc Get interview sessions for a student
 * @route GET /api/ai/student/:studentId/interview-sessions
 * @access Public
 */
export const getStudentInterviewSessions = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { placementId } = req.query;

    console.log(`📚 Fetching interview sessions for student ${studentId}`);

    // Build query
    const query = { studentId };
    if (placementId) {
      query.placementId = placementId;
    }

    // Get sessions
    const sessions = await InterviewSession.find(query)
      .sort({ createdAt: -1 })
      .populate('placementId', 'position companyName');

    res.json({
      success: true,
      sessions,
      totalSessions: sessions.length,
    });
  } catch (error) {
    console.error('❌ Get interview sessions error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch interview sessions: ' + error.message,
    });
  }
};

/**
 * @desc Get single interview session with all attempts
 * @route GET /api/ai/interview-session/:sessionId
 * @access Public
 */
export const getInterviewSession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    console.log(`📖 Fetching interview session ${sessionId}`);

    const session = await InterviewSession.findById(sessionId).populate(
      'studentId placementId'
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Interview session not found',
      });
    }

    res.json({
      success: true,
      session,
    });
  } catch (error) {
    console.error('❌ Get interview session error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch interview session: ' + error.message,
    });
  }
};

/**
 * @desc Get placement with full details including JD file
 * @route GET /api/ai/placement/:id
 * @access Public
 */
export const getPlacementWithJD = async (req, res) => {
  try {
    const placement = await Placement.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('applicants.student', 'name email rollNumber department');

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: 'Placement not found',
      });
    }

    res.json({
      success: true,
      placement,
    });
  } catch (error) {
    console.error('Get placement error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
