import express from 'express';
import {
  getStudentProfile,
  updateStudentProfile,
  uploadResume,
  getMatchingPlacements,
  applyForPlacement,
  getAllStudents,
  getStudentById,
  // Student Portal endpoints
  getProfileByFirebaseUid,
  updateProfileByFirebaseUid,
  uploadCV,
  applyForJobPortal,
  getMyApplications,
  toggleBookmark,
} from '../controllers/studentController.js';
import { authenticateStudent, authenticateAdmin } from '../middleware/auth.js';
import upload, { diskUpload } from '../middleware/upload.js';
import { generalLimiter, uploadLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// ==================== STUDENT PORTAL ROUTES ====================

/**
 * @swagger
 * /api/student/profile/{firebaseUid}:
 *   get:
 *     summary: Get student profile by Firebase UID (Student Portal)
 *     tags: [Student Portal]
 *     parameters:
 *       - in: path
 *         name: firebaseUid
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *       404:
 *         description: Student not found
 */
router.get('/profile/:firebaseUid', generalLimiter, getProfileByFirebaseUid);

/**
 * @swagger
 * /api/student/profile/{firebaseUid}:
 *   post:
 *     summary: Create or update student profile (Student Portal)
 *     tags: [Student Portal]
 *     parameters:
 *       - in: path
 *         name: firebaseUid
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.post('/profile/:firebaseUid', generalLimiter, updateProfileByFirebaseUid);

/**
 * @swagger
 * /api/student/cv/upload:
 *   post:
 *     summary: Upload and parse CV (Student Portal)
 *     tags: [Student Portal]
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               cv:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: CV processed successfully
 */
router.post('/cv/upload', uploadLimiter, diskUpload.single('cv'), uploadCV);

/**
 * @swagger
 * /api/student/applications:
 *   post:
 *     summary: Apply for a job (Student Portal)
 *     tags: [Student Portal]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               placementId:
 *                 type: string
 *               studentId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Application submitted
 */
router.post('/applications', generalLimiter, applyForJobPortal);

/**
 * @swagger
 * /api/student/applications:
 *   get:
 *     summary: Get student's applications (Student Portal)
 *     tags: [Student Portal]
 *     parameters:
 *       - in: query
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Applications retrieved
 */
router.get('/applications', generalLimiter, getMyApplications);

/**
 * @swagger
 * /api/student/bookmarks/{id}:
 *   post:
 *     summary: Toggle bookmark for a job (Student Portal)
 *     tags: [Student Portal]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Placement ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firebaseUid:
 *                 type: string
 *     responses:
 *       200:
 *         description: Bookmark toggled
 */
router.post('/bookmarks/:id', generalLimiter, toggleBookmark);

// ==================== EXISTING ROUTES ====================

/**
 * @swagger
 * /api/students/profile:
 *   get:
 *     summary: Get student profile (Firebase Auth)
 *     description: Retrieve the profile of the currently authenticated student. Requires Firebase token.
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Student profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 student:
 *                   $ref: '#/components/schemas/Student'
 *       401:
 *         description: Unauthorized - Invalid Firebase token
 */
router.get('/profile', generalLimiter, authenticateStudent, getStudentProfile);

/**
 * @swagger
 * /api/students/profile:
 *   put:
 *     summary: Update student profile (Firebase Auth)
 *     description: Update the profile of the currently authenticated student
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               phone:
 *                 type: string
 *                 example: "1234567890"
 *               rollNumber:
 *                 type: string
 *                 example: "2021CS001"
 *               department:
 *                 type: string
 *                 example: Computer Science
 *               graduationYear:
 *                 type: number
 *                 example: 2025
 *               cgpa:
 *                 type: number
 *                 example: 8.5
 *               skills:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["JavaScript", "Python", "React"]
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       401:
 *         description: Unauthorized
 */
router.put('/profile', generalLimiter, authenticateStudent, updateStudentProfile);

/**
 * @swagger
 * /api/students/resume:
 *   post:
 *     summary: Upload resume (Firebase Auth)
 *     description: Upload student resume (PDF or DOC format, max 5MB)
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - resume
 *             properties:
 *               resume:
 *                 type: string
 *                 format: binary
 *                 description: Resume file (PDF or DOC)
 *     responses:
 *       200:
 *         description: Resume uploaded successfully
 *       400:
 *         description: Invalid file format or size
 *       401:
 *         description: Unauthorized
 */
router.post('/resume', uploadLimiter, authenticateStudent, upload.single('resume'), uploadResume);

/**
 * @swagger
 * /api/students/matches:
 *   get:
 *     summary: Get matching placements (Firebase Auth)
 *     description: Get placement opportunities that match the student's profile based on CGPA, department, skills, etc.
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Matching placements retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                 matches:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       placement:
 *                         $ref: '#/components/schemas/Placement'
 *                       matchScore:
 *                         type: number
 *                         description: Match percentage (0-100)
 *                         example: 85
 *       401:
 *         description: Unauthorized
 */
router.get('/matches', generalLimiter, authenticateStudent, getMatchingPlacements);

/**
 * @swagger
 * /api/students/placements/{id}/apply:
 *   post:
 *     summary: Get application link (Firebase Auth)
 *     description: Get the external application link for a specific placement. All applications must be submitted through external forms (Google Forms, etc.)
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Placement ID
 *     responses:
 *       200:
 *         description: External application link retrieved successfully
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
 *                   example: Please complete your application using the external link.
 *                 redirectTo:
 *                   type: string
 *                   example: https://forms.google.com/123456
 *                 placement:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     companyName:
 *                       type: string
 *                     position:
 *                       type: string
 *       400:
 *         description: Deadline passed or placement not active
 *       404:
 *         description: Placement not found
 *       401:
 *         description: Unauthorized
 */
router.post('/placements/:id/apply', generalLimiter, authenticateStudent, applyForPlacement);

/**
 * @swagger
 * /api/students:
 *   get:
 *     summary: Get all students (Admin only)
 *     description: Retrieve a paginated list of all students. Requires admin authentication.
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Students list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 pages:
 *                   type: integer
 *                 students:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Student'
 *       401:
 *         description: Unauthorized - Admin authentication required
 */
router.get('/', generalLimiter, authenticateAdmin, getAllStudents);

/**
 * @swagger
 * /api/students/{id}:
 *   get:
 *     summary: Get student by ID (Admin only)
 *     description: Retrieve detailed information about a specific student. Requires admin authentication.
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Student ID
 *     responses:
 *       200:
 *         description: Student details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 student:
 *                   $ref: '#/components/schemas/Student'
 *       404:
 *         description: Student not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:id', generalLimiter, authenticateAdmin, getStudentById);

export default router;
