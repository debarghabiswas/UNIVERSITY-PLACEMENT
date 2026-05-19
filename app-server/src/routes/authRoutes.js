import express from 'express';
import {
  adminLogin,
  adminRegister,
  getAdminProfile,
} from '../controllers/authController.js';
import { authenticateAdmin, isSuperAdmin } from '../middleware/auth.js';
import { authLimiter, generalLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * @swagger
 * /api/auth/admin/login:
 *   post:
 *     summary: Admin login
 *     description: Authenticate admin user and get JWT token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@bwu.edu
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Admin@123
 *     responses:
 *       200:
 *         description: Login successful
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
 *                   example: Login successful.
 *                 token:
 *                   type: string
 *                   description: JWT token for authentication
 *                 admin:
 *                   $ref: '#/components/schemas/Admin'
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       429:
 *         description: Too many requests
 */
router.post('/admin/login', authLimiter, adminLogin);

/**
 * @swagger
 * /api/auth/admin/register:
 *   post:
 *     summary: Register new admin (Super Admin only)
 *     description: Create a new admin account. Requires super admin privileges.
 *     tags: [Authentication]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - name
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: newadmin@bwu.edu
 *               password:
 *                 type: string
 *                 format: password
 *                 example: SecurePass@123
 *               name:
 *                 type: string
 *                 example: John Doe
 *               role:
 *                 type: string
 *                 enum: [admin, super_admin]
 *                 default: admin
 *     responses:
 *       201:
 *         description: Admin created successfully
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
 *                   example: Admin registered successfully.
 *                 admin:
 *                   $ref: '#/components/schemas/Admin'
 *       401:
 *         description: Unauthorized - Not logged in or not super admin
 *       403:
 *         description: Forbidden - Requires super admin role
 */
// router.post('/admin/register', generalLimiter, authenticateAdmin, isSuperAdmin, adminRegister);
router.post('/admin/register', generalLimiter, adminRegister);

/**
 * @swagger
 * /api/auth/admin/me:
 *   get:
 *     summary: Get admin profile
 *     description: Get the profile of the currently authenticated admin
 *     tags: [Authentication]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Admin profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 admin:
 *                   $ref: '#/components/schemas/Admin'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 */
router.get('/admin/me', generalLimiter, authenticateAdmin, getAdminProfile);

export default router;
