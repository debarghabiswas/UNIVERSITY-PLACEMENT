import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'BWU CareerSathi API Documentation',
      version: '1.0.0',
      description: 'Complete API documentation for BWU CareerSathi - A comprehensive placement portal backend with Firebase authentication for students and JWT-based authentication for admins.',
      contact: {
        name: 'BWU CareerHub Team',
        email: 'admin@bwu.edu',
      },
      license: {
        name: 'ISC',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
      {
        url: 'https://api.bwucareerhub.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token (for Admin) or Firebase token (for Students)',
        },
      },
      schemas: {
        Admin: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Admin ID',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Admin email address',
            },
            name: {
              type: 'string',
              description: 'Admin full name',
            },
            role: {
              type: 'string',
              enum: ['admin', 'super_admin'],
              description: 'Admin role',
            },
            isActive: {
              type: 'boolean',
              description: 'Account active status',
            },
          },
        },
        Student: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Student ID',
            },
            firebaseUid: {
              type: 'string',
              description: 'Firebase user ID',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Student email address',
            },
            name: {
              type: 'string',
              description: 'Student full name',
            },
            phone: {
              type: 'string',
              description: 'Contact phone number',
            },
            rollNumber: {
              type: 'string',
              description: 'University roll number',
            },
            department: {
              type: 'string',
              description: 'Department/Branch',
            },
            graduationYear: {
              type: 'number',
              description: 'Expected graduation year',
            },
            cgpa: {
              type: 'number',
              description: 'Current CGPA',
            },
            skills: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'List of skills',
            },
            resume: {
              type: 'object',
              properties: {
                filename: { type: 'string' },
                path: { type: 'string' },
                uploadedAt: { type: 'string', format: 'date-time' },
              },
            },
          },
        },
        Placement: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Placement ID',
            },
            companyName: {
              type: 'string',
              description: 'Company name',
            },
            position: {
              type: 'string',
              description: 'Job position',
            },
            description: {
              type: 'string',
              description: 'Job description',
            },
            requirements: {
              type: 'object',
              properties: {
                minCGPA: { type: 'number' },
                eligibleDepartments: {
                  type: 'array',
                  items: { type: 'string' },
                },
                graduationYear: {
                  type: 'array',
                  items: { type: 'number' },
                },
                requiredSkills: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
            },
            salary: {
              type: 'string',
              description: 'Salary range',
            },
            location: {
              type: 'string',
              description: 'Job location',
            },
            jobType: {
              type: 'string',
              enum: ['Full-time', 'Part-time', 'Internship', 'Contract'],
            },
            applicationDeadline: {
              type: 'string',
              format: 'date-time',
            },
            status: {
              type: 'string',
              enum: ['active', 'closed', 'draft'],
            },
            applicants: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  student: { type: 'string' },
                  appliedAt: { type: 'string', format: 'date-time' },
                  status: {
                    type: 'string',
                    enum: ['applied', 'shortlisted', 'rejected', 'selected'],
                  },
                },
              },
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              description: 'Error message',
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'Admin authentication endpoints',
      },
      {
        name: 'Students',
        description: 'Student profile and application management',
      },
      {
        name: 'Placements',
        description: 'Placement opportunities management',
      },
      {
        name: 'AI & Document Processing',
        description: 'AI-powered document upload and data extraction using Google Gemini',
      },
      {
        name: 'Health',
        description: 'API health check endpoints',
      },
    ],
  },
  apis: ['./src/routes/*.js', './server.js'], // Path to the API routes
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
