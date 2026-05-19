import express from 'express';
import {
  uploadJobDescription,
  confirmJobDescription,
  uploadStudentCV,
  getPlacementWithJD,
  duplicateJobForNewPosition,
  getInterviewQuestions,
  evaluateAudioAnswer,
  createInterviewSession,
  saveInterviewAttempt,
  completeInterviewSession,
  getStudentInterviewSessions,
  getInterviewSession,
} from '../controllers/aiController.js';
import { authenticateStudent, authenticateAdmin } from '../middleware/auth.js';
import upload, { audioUpload } from '../middleware/upload.js';
import { generalLimiter, uploadLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * @swagger
 * /api/ai/interview-questions:
 *   post:
 *     summary: Generate interview questions from job description (Student Portal)
 *     tags: [AI & Document Processing]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               jdText:
 *                 type: string
 *                 description: Job description text
 *     responses:
 *       200:
 *         description: Interview questions generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 questions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       question:
 *                         type: string
 *                       category:
 *                         type: string
 *                       difficulty:
 *                         type: string
 *                       sampleAnswer:
 *                         type: string
 */
router.post('/interview-questions', generalLimiter, getInterviewQuestions);

/**
 * @swagger
 * /api/ai/evaluate-answer:
 *   post:
 *     summary: Evaluate audio answer
 *     tags: [AI & Document Processing]
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               audio:
 *                 type: string
 *                 format: binary
 *               question:
 *                 type: string
 *     responses:
 *       200:
 *         description: AI Feedback
 */
router.post(
  '/evaluate-answer',
  generalLimiter,
  audioUpload.single('audio'),
  evaluateAudioAnswer
);

/**
 * @swagger
 * /api/ai/upload-jd:
 *   post:
 *     summary: Step 1 - Upload JD and extract ALL positions (Admin only)
 *     description: |
 *       **Wizard Flow for Multiple Positions:**
 *       1. Upload JD file - AI extracts ALL positions automatically
 *       2. UI shows wizard: Job 1 → Job 2 → Job 3...
 *       3. For each position, officer sets deadline + form link
 *       4. Click "Next" to move to next position
 *       5. Repeat until all positions are created
 *       
 *       **Single Position:** Works the same - just 1 step in wizard
 *       
 *       **Example:** JD with "SDE-1, SDE-2, SDE-3" returns array of 3 positions
 *     tags: [AI & Document Processing]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - jdFile
 *             properties:
 *               jdFile:
 *                 type: string
 *                 format: binary
 *                 description: Job Description file (PDF/DOC/DOCX/TXT)
 *     responses:
 *       200:
 *         description: JD analyzed successfully - All positions extracted for wizard
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "JD uploaded successfully! 3 position(s) detected."
 *                 totalPositions:
 *                   type: integer
 *                   example: 3
 *                 positions:
 *                   type: array
 *                   description: Array of all positions for wizard flow
 *                   items:
 *                     type: object
 *                     properties:
 *                       step:
 *                         type: integer
 *                         example: 1
 *                       companyName:
 *                         type: string
 *                       position:
 *                         type: string
 *                       description:
 *                         type: string
 *                       requirements:
 *                         type: object
 *                       salary:
 *                         type: string
 *                 fileInfo:
 *                   type: object
 *                   properties:
 *                     url:
 *                       type: string
 *                     path:
 *                       type: string
 *                     filename:
 *                       type: string
 *                 workflow:
 *                   type: object
 *                   properties:
 *                     description:
 *                       type: string
 *                       example: "Wizard flow: Set deadline and form link for each position"
 *                     currentStep:
 *                       type: integer
 *                       example: 1
 *                     totalSteps:
 *                       type: integer
 *                       example: 3
 *       400:
 *         description: Missing file
 *       401:
 *         description: Unauthorized - Admin authentication required
 *       500:
 *         description: Failed to process JD
 */
router.post(
  '/upload-jd',
  uploadLimiter,
  authenticateAdmin,
  upload.single('jdFile'),
  uploadJobDescription
);

/**
 * @swagger
 * /api/ai/confirm-jd:
 *   post:
 *     summary: Step 2 - Confirm job with deadline and form link (Admin only)
 *     description: |
 *       **Wizard Flow:**
 *       - Officer reviews position data from upload-jd response
 *       - Adds application deadline
 *       - Adds external form link
 *       - Clicks "Next" → Job created
 *       - If more positions exist, repeat for next position
 *       
 *       **Fields:**
 *       - Send the position data from positions array (step 1)
 *       - Add currentStep and totalSteps for wizard tracking
 *       - Add applicationDeadline (required)
 *       - Add externalApplicationLink (required)
 *       
 *       **Response tells you if more positions remain**
 *     tags: [AI & Document Processing]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - companyName
 *               - position
 *               - description
 *               - applicationDeadline
 *               - externalApplicationLink
 *             properties:
 *               companyName:
 *                 type: string
 *                 example: Google
 *               position:
 *                 type: string
 *                 example: Software Engineer
 *               description:
 *                 type: string
 *                 example: Full-time SDE role in Bangalore
 *               requirements:
 *                 type: object
 *               salary:
 *                 type: string
 *                 example: 15-20 LPA
 *               location:
 *                 type: string
 *                 example: Bangalore
 *               jobType:
 *                 type: string
 *                 enum: [Full-time, Part-time, Internship, Contract]
 *               benefits:
 *                 type: array
 *                 items:
 *                   type: string
 *               responsibilities:
 *                 type: array
 *                 items:
 *                   type: string
 *               applicationDeadline:
 *                 type: string
 *                 format: date
 *                 example: 2025-12-31
 *                 description: REQUIRED - Last date to apply
 *               externalApplicationLink:
 *                 type: string
 *                 example: https://forms.google.com/123456
 *                 description: REQUIRED - Google Form or external application link
 *               fileInfo:
 *                 type: object
 *                 description: File info from step 1
 *               currentStep:
 *                 type: integer
 *                 example: 1
 *                 description: Current position number in wizard (1, 2, 3...)
 *               totalSteps:
 *                 type: integer
 *                 example: 3
 *                 description: Total positions to create
 *               status:
 *                 type: string
 *                 enum: [active, draft]
 *                 default: active
 *     responses:
 *       201:
 *         description: Job created - Wizard continues if more positions remain
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Job 1/3 created successfully! Proceed to next position."
 *                 placement:
 *                   $ref: '#/components/schemas/Placement'
 *                 wizard:
 *                   type: object
 *                   description: Present if more positions remain
 *                   properties:
 *                     currentStep:
 *                       type: integer
 *                       example: 2
 *                     totalSteps:
 *                       type: integer
 *                       example: 3
 *                     remainingPositions:
 *                       type: integer
 *                       example: 2
 *                     nextAction:
 *                       type: string
 *                       example: "Now set deadline and form link for Job 2/3"
 *       400:
 *         description: Missing required fields
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/confirm-jd',
  generalLimiter,
  authenticateAdmin,
  confirmJobDescription
);

/**
 * @swagger
 * /api/ai/upload-cv:
 *   post:
 *     summary: Upload CV with AI extraction (Student only)
 *     description: Upload your CV/Resume and let AI extract your profile details automatically
 *     tags: [AI & Document Processing]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - cvFile
 *             properties:
 *               cvFile:
 *                 type: string
 *                 format: binary
 *                 description: CV/Resume file (PDF/DOC/DOCX/TXT)
 *     responses:
 *       200:
 *         description: CV uploaded and profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                 student:
 *                   $ref: '#/components/schemas/Student'
 *                 extractedData:
 *                   type: object
 *                   description: AI-extracted profile details
 *       400:
 *         description: Missing CV file
 *       401:
 *         description: Unauthorized - Student authentication required
 *       500:
 *         description: Failed to process CV
 */
router.post(
  '/upload-cv',
  uploadLimiter,
  authenticateStudent,
  upload.single('cvFile'),
  uploadStudentCV
);

/**
 * @swagger
 * /api/ai/duplicate-job/{id}:
 *   post:
 *     summary: Create additional position from same JD (Admin only)
 *     description: |
 *       **For JDs with multiple positions (e.g., SDE-1, SDE-2, SDE-3):**
 *       - Copies base details from original job (company, JD file, form link)
 *       - Lets you update position-specific details (position name, salary, requirements)
 *       - Starts as 'draft' status for review
 *       
 *       **Use case:** When one JD has 4 positions, upload once (AI extracts first), then manually create 3 more using this endpoint.
 *     tags: [AI & Document Processing]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Original placement ID to duplicate from
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - position
 *             properties:
 *               position:
 *                 type: string
 *                 example: Senior Software Engineer
 *                 description: NEW position name
 *               description:
 *                 type: string
 *                 description: Optional - override description
 *               requirements:
 *                 type: object
 *                 description: Optional - override requirements
 *               salary:
 *                 type: string
 *                 example: 25-30 LPA
 *                 description: Optional - override salary
 *               applicationDeadline:
 *                 type: string
 *                 format: date
 *                 description: Optional - override deadline
 *     responses:
 *       201:
 *         description: New position created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: New position "Senior SDE" created successfully from the same JD!
 *                 placement:
 *                   $ref: '#/components/schemas/Placement'
 *                 note:
 *                   type: string
 *                   example: Review and activate this position when ready
 *       400:
 *         description: Missing required fields
 *       404:
 *         description: Original placement not found
 */
router.post(
  '/duplicate-job/:id',
  generalLimiter,
  authenticateAdmin,
  duplicateJobForNewPosition
);

/**
 * @swagger
 * /api/ai/placement/{id}:
 *   get:
 *     summary: Get placement with JD file details
 *     description: Retrieve placement details including the uploaded JD file URL
 *     tags: [AI & Document Processing]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Placement ID
 *     responses:
 *       200:
 *         description: Placement details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 placement:
 *                   $ref: '#/components/schemas/Placement'
 *       404:
 *         description: Placement not found
 */
router.get('/placement/:id', generalLimiter, getPlacementWithJD);

// ========== Interview Session Management Routes ==========

/**
 * @swagger
 * /api/ai/interview-session:
 *   post:
 *     summary: Create a new interview session
 *     tags: [Interview Practice]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - studentId
 *               - placementId
 *               - questions
 *               - jobPosition
 *               - companyName
 *             properties:
 *               studentId:
 *                 type: string
 *               placementId:
 *                 type: string
 *               questions:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     question:
 *                       type: string
 *                     category:
 *                       type: string
 *                     sampleAnswer:
 *                       type: string
 *               jobPosition:
 *                 type: string
 *               companyName:
 *                 type: string
 *     responses:
 *       201:
 *         description: Interview session created successfully
 */
router.post('/interview-session', generalLimiter, createInterviewSession);

/**
 * @swagger
 * /api/ai/interview-attempt:
 *   post:
 *     summary: Save interview attempt with audio, question, and feedback
 *     tags: [Interview Practice]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - sessionId
 *               - questionIndex
 *               - question
 *               - audio
 *               - feedback
 *             properties:
 *               sessionId:
 *                 type: string
 *               questionIndex:
 *                 type: number
 *               question:
 *                 type: string
 *               audio:
 *                 type: string
 *                 format: binary
 *               feedback:
 *                 type: string
 *                 description: JSON stringified feedback object
 *     responses:
 *       201:
 *         description: Interview attempt saved successfully
 */
router.post(
  '/interview-attempt',
  generalLimiter,
  audioUpload.single('audio'),
  saveInterviewAttempt
);

/**
 * @swagger
 * /api/ai/interview-session/{sessionId}/complete:
 *   post:
 *     summary: Mark interview session as completed
 *     tags: [Interview Practice]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Interview session completed successfully
 */
router.post(
  '/interview-session/:sessionId/complete',
  generalLimiter,
  completeInterviewSession
);

/**
 * @swagger
 * /api/ai/student/{studentId}/interview-sessions:
 *   get:
 *     summary: Get all interview sessions for a student
 *     tags: [Interview Practice]
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: placementId
 *         schema:
 *           type: string
 *         description: Optional - filter by placement
 *     responses:
 *       200:
 *         description: Interview sessions retrieved successfully
 */
router.get(
  '/student/:studentId/interview-sessions',
  generalLimiter,
  getStudentInterviewSessions
);

/**
 * @swagger
 * /api/ai/interview-session/{sessionId}:
 *   get:
 *     summary: Get single interview session with all attempts
 *     tags: [Interview Practice]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Interview session retrieved successfully
 */
router.get('/interview-session/:sessionId', generalLimiter, getInterviewSession);

export default router;
