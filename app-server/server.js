import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
// import mongoSanitize from 'express-mongo-sanitize'; // Disabled due to Express 5 compatibility issue
import connectDB from './src/config/database.js';
import { initializeFirebase } from './src/config/firebase.js';
import swaggerSpec from './src/config/swagger.js';
import errorHandler from './src/middleware/errorHandler.js';

// Routes
import authRoutes from './src/routes/authRoutes.js';
import studentRoutes from './src/routes/studentRoutes.js';
import placementRoutes from './src/routes/placementRoutes.js';
import aiRoutes from './src/routes/aiRoutes.js';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Initialize Firebase Admin
try {
  initializeFirebase();
} catch (error) {
  console.error('Firebase initialization failed:', error.message);
  console.log('Server will continue without Firebase. Student authentication will not work.');
}

// Middleware
// Configure Helmet with relaxed settings for development
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP for Swagger UI to work
  crossOriginEmbedderPolicy: false,
}));

// CORS Configuration - Allow multiple origins
const allowedOrigins = [
  'http://localhost:5173', // Vite default
  'http://localhost:3000', // React/Next default
  process.env.CORS_ORIGIN,
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(morgan('dev')); // Logging
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
// app.use(mongoSanitize()); // Disabled due to Express 5 compatibility issue - TODO: Use custom sanitizer

// Swagger API Documentation
app.use('/api-docs', swaggerUi.serve);
app.get('/api-docs', swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'BWU CareerHub Admin API Docs',
  swaggerOptions: {
    persistAuthorization: true,
  },
}));

// Swagger JSON endpoint
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

/**
 * @swagger
 * /:
 *   get:
 *     summary: Health check endpoint
 *     description: Check if the API is running and get available endpoints
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is running successfully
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
 *                   example: BWU CareerSathi API is running!
 *                 version:
 *                   type: string
 *                   example: 1.0.0
 *                 endpoints:
 *                   type: object
 *                   properties:
 *                     auth:
 *                       type: string
 *                       example: /api/auth
 *                     students:
 *                       type: string
 *                       example: /api/students
 *                     placements:
 *                       type: string
 *                       example: /api/placements
 *                     documentation:
 *                       type: string
 *                       example: /api-docs
 */
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'BWU CareerSathi API is running!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      students: '/api/students',
      placements: '/api/placements',
      ai: '/api/ai',
      documentation: '/api-docs',
    },
  });


});

// Alias for /api health check to ensure Vercel routing works as expected
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'BWU CareerSathi API is running! (API Root)',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      students: '/api/students',
      placements: '/api/placements',
      ai: '/api/ai',
      documentation: '/api-docs',
    },
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes); // Admin student management
app.use('/api/student', studentRoutes); // Student portal (uses same routes file)
app.use('/api/placements', placementRoutes);
app.use('/api/ai', aiRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
// Enforce port 5000 as requested
const PORT = 5000;

if (process.env.PORT && process.env.PORT !== '5000') {
  console.log(`⚠️ Warning: Ignoring configured PORT ${process.env.PORT}. Enforcing port 5000.`);
}

// Only listen if not creating a Vercel build (or if explicitly told to listen)
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log('='.repeat(60));
    console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    console.log('='.repeat(60));
    console.log('📋 Configuration Status:');
    console.log(`   MongoDB: ${process.env.MONGODB_URI ? '✅ Connected' : '❌ Not configured'}`);
    console.log(`   Firebase: ${process.env.FIREBASE_PROJECT_ID ? '✅ Configured' : '❌ Not configured'}`);
    console.log(`   Gemini AI: ${process.env.GEMINI_API_KEY ? '✅ API Key present' : '❌ No API key'}`);
    if (process.env.GEMINI_API_KEY) {
      console.log(`   Gemini Key (FULL): ${process.env.GEMINI_API_KEY}`);
    }
    console.log('='.repeat(60));
    console.log(`📖 API Docs: http://localhost:${PORT}/api-docs`);
    console.log(`🏥 Health Check: http://localhost:${PORT}/`);
    console.log('='.repeat(60));
  });
}

export default app;
