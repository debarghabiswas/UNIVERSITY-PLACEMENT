import express from 'express';
import {
  getAllPlacements,
  getPlacementById,
  createPlacement,
  updatePlacement,
  deletePlacement,
  updateApplicantStatus,
  getPlacementStats,
} from '../controllers/placementController.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { generalLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * @swagger
 * /api/placements:
 *   get:
 *     summary: Get all placements
 *     description: Retrieve a paginated list of placement opportunities with optional filters
 *     tags: [Placements]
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
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, closed, draft]
 *         description: Filter by placement status
 *       - in: query
 *         name: company
 *         schema:
 *           type: string
 *         description: Filter by company name (case-insensitive)
 *     responses:
 *       200:
 *         description: List of placements retrieved successfully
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
 *                   description: Number of placements in current page
 *                 total:
 *                   type: integer
 *                   description: Total number of placements
 *                 page:
 *                   type: integer
 *                 pages:
 *                   type: integer
 *                 placements:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Placement'
 */
router.get('/', generalLimiter, getAllPlacements);

/**
 * @swagger
 * /api/placements/{id}:
 *   get:
 *     summary: Get placement by ID
 *     description: Retrieve detailed information about a specific placement
 *     tags: [Placements]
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
router.get('/:id', generalLimiter, getPlacementById);

/**
 * @swagger
 * /api/placements:
 *   post:
 *     summary: Create new placement (Admin only)
 *     description: Create a new placement opportunity. Requires admin authentication.
 *     tags: [Placements]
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
 *               - requirements
 *               - applicationDeadline
 *             properties:
 *               companyName:
 *                 type: string
 *                 example: Google
 *               position:
 *                 type: string
 *                 example: Software Engineer
 *               description:
 *                 type: string
 *                 example: Full-time SDE role
 *               requirements:
 *                 type: object
 *                 properties:
 *                   minCGPA:
 *                     type: number
 *                     example: 7.0
 *                   eligibleDepartments:
 *                     type: array
 *                     items:
 *                       type: string
 *                     example: ["Computer Science", "IT"]
 *                   graduationYear:
 *                     type: array
 *                     items:
 *                       type: number
 *                     example: [2024, 2025]
 *                   requiredSkills:
 *                     type: array
 *                     items:
 *                       type: string
 *                     example: ["JavaScript", "Python"]
 *               salary:
 *                 type: string
 *                 example: 15-20 LPA
 *               location:
 *                 type: string
 *                 example: Bangalore
 *               jobType:
 *                 type: string
 *                 enum: [Full-time, Part-time, Internship, Contract]
 *                 example: Full-time
 *               applicationDeadline:
 *                 type: string
 *                 format: date
 *                 example: 2025-12-31
 *               externalApplicationLink:
 *                 type: string
 *                 description: External application form link (Required - Google Forms, Typeform, etc.)
 *                 example: https://forms.google.com/123456
 *               status:
 *                 type: string
 *                 enum: [active, closed, draft]
 *                 default: active
 *     responses:
 *       201:
 *         description: Placement created successfully
 *       401:
 *         description: Unauthorized - Admin authentication required
 */
router.post('/', generalLimiter, authenticateAdmin, createPlacement);

/**
 * @swagger
 * /api/placements/{id}:
 *   put:
 *     summary: Update placement (Admin only)
 *     description: Update an existing placement. Requires admin authentication.
 *     tags: [Placements]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Placement ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [active, closed, draft]
 *               companyName:
 *                 type: string
 *               position:
 *                 type: string
 *               description:
 *                 type: string
 *               salary:
 *                 type: string
 *               location:
 *                 type: string
 *     responses:
 *       200:
 *         description: Placement updated successfully
 *       404:
 *         description: Placement not found
 *       401:
 *         description: Unauthorized
 */
router.put('/:id', generalLimiter, authenticateAdmin, updatePlacement);

/**
 * @swagger
 * /api/placements/{id}:
 *   delete:
 *     summary: Delete placement (Admin only)
 *     description: Delete a placement opportunity. Requires admin authentication.
 *     tags: [Placements]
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
 *         description: Placement deleted successfully
 *       404:
 *         description: Placement not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/:id', generalLimiter, authenticateAdmin, deletePlacement);

/**
 * @swagger
 * /api/placements/{id}/applicants/{studentId}:
 *   put:
 *     summary: Update applicant status (Admin only)
 *     description: Update the status of a student's application for a placement
 *     tags: [Placements]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Placement ID
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Student ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [applied, shortlisted, rejected, selected]
 *                 example: shortlisted
 *     responses:
 *       200:
 *         description: Applicant status updated successfully
 *       404:
 *         description: Placement or student not found
 *       401:
 *         description: Unauthorized
 */
router.put('/:id/applicants/:studentId', generalLimiter, authenticateAdmin, updateApplicantStatus);

/**
 * @swagger
 * /api/placements/stats/overview:
 *   get:
 *     summary: Get placement statistics (Admin only)
 *     description: Get overview statistics of all placements
 *     tags: [Placements]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 stats:
 *                   type: object
 *                   properties:
 *                     totalPlacements:
 *                       type: integer
 *                     activePlacements:
 *                       type: integer
 *                     totalApplications:
 *                       type: integer
 *                     selectedStudents:
 *                       type: integer
 *       401:
 *         description: Unauthorized
 */
router.get('/stats/overview', generalLimiter, authenticateAdmin, getPlacementStats);

export default router;
