# 🎓 BWU CareerHub - Placement & Career Portal

> A comprehensive AI-powered placement and career management portal for **Brainware University (BWU)** students and administration.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-ISC-green.svg)
![Node](https://img.shields.io/badge/node-v16+-brightgreen.svg)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Installation](#installation)
- [Running the Project](#running-the-project)
- [API Documentation](#api-documentation)
- [Environment Variables](#environment-variables)
- [Database](#database)
- [Project URLs](#project-urls)
- [Key Modules](#key-modules)
- [Troubleshooting](#troubleshooting)
- [Support](#support)

---

## 🎯 Overview

**BWU CareerHub** is a full-stack placement portal that connects **Brainware University students** with placement opportunities. It features an **AI-powered intelligent system** for job description extraction, resume parsing, and interview preparation.

### Key Highlights:
- ✅ **Dual Portal Architecture**: Separate Admin & Student portals
- ✅ **AI-Powered Features**: Google Gemini integration for smart job & resume extraction
- ✅ **Real-time Notifications**: Firebase integration for instant updates
- ✅ **Secure Authentication**: JWT-based auth with Firebase
- ✅ **Interview Prep**: AI-generated interview questions and evaluation
- ✅ **Resume Parser**: Automatic CV analysis and profile building
- ✅ **Job Matching**: Intelligent student-job matching algorithm

---

## ✨ Features

### 🔐 Authentication & Authorization
- **Admin Panel**: Secure login with JWT tokens
- **Student Portal**: Firebase authentication with email
- **Role-based Access Control**: Different permissions for admins and students
- **Session Management**: Auto-logout on token expiry
- **Password Security**: bcryptjs hashing for password protection

### 💼 Job Management (Admin)
- **Manual Job Creation**: Traditional form-based job posting
- **AI-Powered Job Creation**: 
  - Upload job description (PDF, Word, Text)
  - AI extracts all job details automatically
  - Support for multiple positions in single JD
- **Job Editing & Deletion**: Full CRUD operations
- **Bulk Operations**: Create multiple positions from one JD
- **Deadline Management**: Set application deadlines
- **Eligibility Rules**: Define CGPA, department, graduation year requirements

### 👨‍🎓 Student Portal Features
- **Job Browsing**: View all available placements with detailed information
- **Profile Management**: Build professional profile with resume upload
- **AI Resume Parser**: Automatic CV analysis and profile auto-fill
- **Interview Preparation**:
  - AI-generated interview questions based on job description
  - Practice with real questions from target companies
  - Answer evaluation using AI
- **Job Matching**: See matched jobs based on profile
- **Application Tracking**: Track applied positions

### 🤖 AI Features (Google Gemini API)
- **Job Description Extraction**: Automatically extract job details from JD
- **Resume Parsing**: Parse CV and extract candidate information
- **Interview Question Generation**: Generate relevant interview questions
- **Answer Evaluation**: Evaluate student's interview answers
- **Job Matching**: Match students with suitable positions

### 📊 Dashboard & Analytics
- **Admin Dashboard**: Overview of placements, students, applications
- **Statistics**: View placement metrics and trends
- **Student Management**: Browse and view all registered students
- **Placement Tracking**: Monitor job postings and applications

---

## 🛠️ Tech Stack

### Backend (`app-server`)
| Technology | Purpose | Version |
|-----------|---------|---------|
| **Node.js** | Runtime environment | v16+ |
| **Express** | Web framework | ^5.1.0 |
| **MongoDB** | NoSQL database | - |
| **Mongoose** | ODM for MongoDB | ^8.19.2 |
| **Firebase Admin** | Authentication & Storage | ^13.5.0 |
| **Google Generative AI** | AI/ML capabilities | ^0.24.1 |
| **JWT** | Authentication tokens | ^9.0.2 |
| **Multer** | File upload handling | ^2.0.2 |
| **Swagger** | API documentation | ^6.2.8 |
| **Helmet** | Security headers | ^8.1.0 |
| **CORS** | Cross-origin requests | ^2.8.5 |
| **pnpm** | Package manager | Latest |

### Frontend (`careersathi-spark`)
| Technology | Purpose | Version |
|-----------|---------|---------|
| **React** | UI library | ^18.3.1 |
| **TypeScript** | Type safety | - |
| **Vite** | Build tool | - |
| **React Router** | Navigation | ^6.30.1 |
| **Tailwind CSS** | Styling | ^3.x |
| **Shadcn/ui** | UI components | - |
| **Firebase** | Authentication | ^12.6.0 |
| **Axios** | HTTP client | ^1.13.1 |
| **React Hook Form** | Form management | ^7.61.1 |
| **Zod** | Schema validation | ^3.25.76 |
| **TanStack Query** | Data fetching | ^5.83.0 |
| **Framer Motion** | Animations | ^12.23.24 |

---

## 📁 Project Structure

```
BwuCarrerHub/
│
├── 📄 package.json                 # Root monorepo config
├── 📄 vercel.json                  # Vercel deployment config
├── 📄 README.md                    # This file
├── 🚀 START_PROJECT.bat            # Quick start script
├── 🚀 START_PROJECT.ps1            # PowerShell start script
├── ✅ CHECK_STATUS.bat             # Health check script
│
├── 📂 app-server/                  # Backend Server
│   ├── 📄 server.js                # Express server entry point
│   ├── 📄 package.json             # Backend dependencies
│   ├── 📄 Dockerfile               # Docker configuration
│   ├── 📄 docker-compose.yml       # Docker Compose setup
│   ├── 📄 .env                     # Environment variables (excluded from git)
│   ├── 📄 .gitignore               # Git ignore rules
│   │
│   └── 📂 src/
│       ├── 📂 config/              # Configuration files
│       │   ├── database.js         # MongoDB connection
│       │   ├── firebase.js         # Firebase Admin setup
│       │   ├── gemini.js           # Google Gemini AI config
│       │   └── swagger.js          # Swagger/OpenAPI config
│       │
│       ├── 📂 controllers/         # Business logic
│       │   ├── aiController.js     # AI features (JD extraction, resume parsing)
│       │   ├── authController.js   # Authentication logic
│       │   ├── placementController.js    # Job management
│       │   └── studentController.js      # Student management
│       │
│       ├── 📂 models/              # Database schemas
│       │   ├── Admin.js            # Admin user schema
│       │   ├── Student.js          # Student profile schema
│       │   └── Placement.js        # Job listing schema
│       │
│       ├── 📂 routes/              # API endpoints
│       │   ├── aiRoutes.js         # AI feature endpoints
│       │   ├── authRoutes.js       # Auth endpoints
│       │   ├── placementRoutes.js  # Placement endpoints
│       │   └── studentRoutes.js    # Student endpoints
│       │
│       ├── 📂 middleware/          # Express middleware
│       │   ├── auth.js             # JWT authentication
│       │   ├── errorHandler.js     # Global error handler
│       │   ├── rateLimiter.js      # Rate limiting
│       │   └── upload.js           # File upload middleware
│       │
│       └── 📂 utils/               # Utility functions
│           ├── aiExtractor.js      # AI extraction logic
│           ├── firebaseStorage.js  # Firebase file operations
│           ├── jobMatcher.js       # Job-student matching
│           ├── resumeParser.js     # Resume parsing logic
│           └── tokenGenerator.js   # JWT token generation
│
└── 📂 careersathi-spark/           # Frontend Application
    ├── 📄 package.json             # Frontend dependencies
    ├── 📄 vite.config.ts           # Vite configuration
    ├── 📄 tsconfig.json            # TypeScript config
    ├── 📄 tailwind.config.ts       # Tailwind CSS config
    ├── 📄 index.html               # HTML entry point
    ├── 📄 .env                     # Frontend env variables
    ├── 📄 README.md                # Frontend README
    │
    └── 📂 src/
        ├── 📄 main.tsx             # React entry point
        ├── 📄 App.tsx              # Root component
        ├── 📄 index.css            # Global styles
        │
        ├── 📂 components/          # Reusable React components
        │   ├── AppSidebar.tsx      # Sidebar navigation
        │   ├── DashboardLayout.tsx # Main layout
        │   ├── Navbar.tsx          # Header navigation
        │   ├── ProtectedRoute.tsx  # Admin route protection
        │   ├── StudentProtectedRoute.tsx  # Student auth protection
        │   ├── JobCard.tsx         # Job listing card
        │   ├── StudentCard.tsx     # Student profile card
        │   ├── StatsCard.tsx       # Statistics card
        │   │
        │   └── 📂 ui/              # Shadcn UI components
        │       ├── button.tsx
        │       ├── card.tsx
        │       ├── dialog.tsx
        │       ├── form.tsx
        │       ├── input.tsx
        │       └── ... (40+ UI components)
        │
        ├── 📂 pages/               # Page components
        │   ├── Index.tsx           # Home page
        │   ├── Login.tsx           # Admin login
        │   ├── Dashboard.tsx       # Admin dashboard
        │   ├── Jobs.tsx            # Job listings (admin)
        │   ├── AddJob.tsx          # Create job form
        │   ├── EditJob.tsx         # Edit job form
        │   ├── Students.tsx        # Student management
        │   ├── Profile.tsx         # Admin profile
        │   ├── NotFound.tsx        # 404 page
        │   │
        │   └── 📂 student/         # Student portal pages
        │       ├── StudentLogin.tsx        # Student login
        │       ├── StudentOnboarding.tsx   # Profile setup
        │       ├── StudentDashboard.tsx    # Student dashboard
        │       ├── InterviewPrep.tsx       # Interview prep
        │       └── JobDetails.tsx         # Job details view
        │
        ├── 📂 contexts/            # React Context
        │   └── StudentAuthContext.tsx  # Student auth state
        │
        ├── 📂 hooks/               # Custom React hooks
        │   ├── use-mobile.tsx      # Mobile detection
        │   └── use-toast.ts        # Toast notifications
        │
        ├── 📂 lib/                 # Utility libraries
        │   ├── api.ts              # Axios API client
        │   ├── firebase.ts         # Firebase config
        │   └── utils.ts            # Helper functions
        │
        └── 📂 data/                # Static data files
```

---

## 📦 Prerequisites

Before running this project, ensure you have the following installed:

### Required Software
- **Node.js** v16 or higher → [Download](https://nodejs.org/)
- **MongoDB** Community Edition → [Download](https://www.mongodb.com/try/download/community)
- **pnpm** (recommended) or npm → [Install pnpm](https://pnpm.io/installation)
- **Git** → [Download](https://git-scm.com/)

### Verification Commands
```bash
# Check Node.js
node --version

# Check npm/pnpm
pnpm --version

# Check MongoDB
mongosh --version
```

### External Services
- **Firebase Project** with:
  - Firebase Authentication enabled
  - Firebase Storage configured
  - Admin SDK credentials
- **Google Cloud Project** with:
  - Generative AI API enabled (for Gemini)
  - API key or service account configured

---

## 🚀 Quick Start

### ⚡ Fastest Way - One Click Launch

1. Navigate to project folder
2. **Double-click** `START_PROJECT.bat` (Windows)
   - Or run `./START_PROJECT.ps1` (PowerShell)
   - Or run `./check-status.sh` (Linux/Mac)

This will automatically:
- Install all dependencies
- Start MongoDB
- Start backend server (Port 5000)
- Start frontend dev server (Port 5173)

---

## 📥 Installation

### Step 1: Clone the Repository
```bash
cd d:\DEBARGHA\ BISWAS\BRAINWARE\SEM\ 5\BwuCarrerHub\BwuCarrerHub
```

### Step 2: Start MongoDB

#### On Windows (if installed via MSI)
```bash
# MongoDB service should auto-start
mongosh
```

#### On Windows (if installed via Chocolatey)
```bash
mongod
```

#### On Mac/Linux
```bash
# Using Homebrew
brew services start mongodb-community

# Or manually
mongod
```

**Verify MongoDB is running:**
```bash
mongosh
# Should connect successfully
```

### Step 3: Install Backend Dependencies
```bash
cd app-server
pnpm install
# or: npm install
```

### Step 4: Install Frontend Dependencies
```bash
cd ../careersathi-spark
pnpm install
# or: npm install
```

### Step 5: Configure Environment Variables

#### Backend (app-server/.env)
Create `.env` file with:
```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/bwu-careersathi

# Firebase Admin SDK
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# JWT
JWT_SECRET=your_super_secret_jwt_key_min_32_chars

# CORS
CORS_ORIGIN=http://localhost:5173

# Swagger
SWAGGER_URL=/api-docs
```

#### Frontend (careersathi-spark/.env)
Create `.env` file with:
```env
# API Configuration
VITE_API_URL=http://localhost:5000/api

# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

---

## ▶️ Running the Project

### Option 1: Using Start Scripts (Recommended)

#### Windows
```bash
# Double-click START_PROJECT.bat
# Or via PowerShell:
.\START_PROJECT.ps1
```

#### Linux/Mac
```bash
chmod +x check-status.sh
./check-status.sh
```

### Option 2: Manual Terminal Start

#### Terminal 1: Backend Server
```bash
cd app-server
pnpm dev
# Server running on http://localhost:5000
```

#### Terminal 2: Frontend Application
```bash
cd careersathi-spark
pnpm dev
# Frontend running on http://localhost:5173
```

### Option 3: Using Docker Compose

```bash
# Start all services
docker-compose -f app-server/docker-compose.yml up

# Stop services
docker-compose -f app-server/docker-compose.yml down
```

---

## 📚 API Documentation

### Swagger Documentation
Once the backend is running, access API docs:
```
http://localhost:5000/api-docs
```

### Main API Endpoints

#### Authentication
```
POST   /api/auth/admin/login          # Admin login
POST   /api/auth/admin/register       # Admin registration
GET    /api/auth/admin/profile        # Get admin profile
```

#### Placements (Jobs)
```
GET    /api/placements                # Get all jobs
POST   /api/placements                # Create job (Admin)
GET    /api/placements/:id            # Get job details
PUT    /api/placements/:id            # Update job
DELETE /api/placements/:id            # Delete job
```

#### Students
```
GET    /api/students                  # Get all students (Admin)
GET    /api/students/:id              # Get student profile
PUT    /api/students/:id              # Update student profile
POST   /api/students/:id/resume       # Upload resume
```

#### AI Features
```
POST   /api/ai/interview-questions    # Generate interview questions
POST   /api/ai/upload-jd              # Extract job from JD file
POST   /api/ai/upload-cv              # Parse student CV
POST   /api/ai/evaluate-answer        # Evaluate interview answer
```

---

## 🔐 Environment Variables

### Backend (.env)

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` / `production` |
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/bwu-careersathi` |
| `FIREBASE_PROJECT_ID` | Firebase project ID | `bwucareerhub` |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account email | `firebase-adminsdk@...` |
| `FIREBASE_PRIVATE_KEY` | Firebase private key | (multi-line key) |
| `FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | `bwucareerhub.appspot.com` |
| `GEMINI_API_KEY` | Google Gemini API key | `AIzaSy...` |
| `JWT_SECRET` | Secret key for JWT signing | (minimum 32 characters) |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |

### Frontend (.env)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5000/api` |
| `VITE_FIREBASE_API_KEY` | Firebase API key | `AIzaSy...` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | `bwucareerhub.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | `bwucareerhub` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | `bwucareerhub.appspot.com` |

---

## 🗄️ Database

### MongoDB Setup

#### Database Name
```
bwu-careersathi
```

#### Collections (Auto-created)

**1. admins**
```javascript
{
  _id: ObjectId,
  email: String,
  password: String (hashed),
  name: String,
  createdAt: Date,
  updatedAt: Date
}
```

**2. students**
```javascript
{
  _id: ObjectId,
  firebaseUid: String,
  email: String,
  name: String,
  rollNumber: String,
  department: String,
  graduationYear: Number,
  cgpa: Number,
  phone: String,
  resume: { url: String, path: String },
  skills: [String],
  appliedJobs: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

**3. placements**
```javascript
{
  _id: ObjectId,
  companyName: String,
  position: String,
  description: String,
  requirements: {
    minCGPA: Number,
    eligibleDepartments: [String],
    graduationYear: [Number],
    requiredSkills: [String]
  },
  salary: String,
  location: String,
  jobType: String,
  deadline: Date,
  createdBy: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

### View Database

#### Using MongoDB Compass (GUI)
1. Download [MongoDB Compass](https://www.mongodb.com/products/tools/compass)
2. Connect to: `mongodb://localhost:27017`
3. Browse: `bwu-careersathi` database

#### Using Command Line
```bash
mongosh

# Connect to database
use bwu-careersathi

# View collections
show collections

# View documents
db.students.find().pretty()
db.placements.find().pretty()
db.admins.find().pretty()
```

---

## 🌐 Project URLs

### Local Development
| Service | URL |
|---------|-----|
| Frontend Application | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| API Documentation | http://localhost:5000/api-docs |
| MongoDB | mongodb://localhost:27017 |

### Admin Portal
- **Login Page**: http://localhost:5173/login
- **Dashboard**: http://localhost:5173/dashboard
- **Jobs Management**: http://localhost:5173/jobs
- **Students Management**: http://localhost:5173/students
- **Admin Profile**: http://localhost:5173/profile

### Student Portal
- **Student Login**: http://localhost:5173/student/login
- **Student Dashboard**: http://localhost:5173/student/dashboard
- **Browse Jobs**: http://localhost:5173/student/jobs
- **Interview Prep**: http://localhost:5173/student/interview-prep
- **Student Profile**: http://localhost:5173/student/profile

---

## 🔧 Key Modules

### AI Features (Powered by Google Gemini)

#### 1. **Job Description Extraction**
```javascript
// Extract job details from uploaded JD file
POST /api/ai/upload-jd
Content-Type: multipart/form-data
- file: job_description.pdf

// Response
{
  success: true,
  jobs: [
    {
      companyName: "Tech Corp",
      position: "Senior Developer",
      description: "...",
      requirements: {...}
    }
  ]
}
```

#### 2. **Resume Parser**
```javascript
// Parse student's CV
POST /api/ai/upload-cv
Content-Type: multipart/form-data
- file: resume.pdf

// Response
{
  success: true,
  profile: {
    name: "John Doe",
    email: "john@example.com",
    skills: ["React", "Node.js", "MongoDB"],
    experience: "..."
  }
}
```

#### 3. **Interview Question Generation**
```javascript
// Generate interview questions from job description
POST /api/ai/interview-questions
{
  "jdText": "We are looking for a React Developer with 3+ years experience..."
}

// Response
{
  success: true,
  questions: [
    {
      question: "Describe your experience with React hooks...",
      category: "Technical",
      difficulty: "Medium"
    },
    ...
  ]
}
```

#### 4. **Answer Evaluation**
```javascript
// Evaluate student's interview answer
POST /api/ai/evaluate-answer
{
  "question": "Describe your experience with React...",
  "studentAnswer": "I have worked with React for 2 years...",
  "jobDescription": "..."
}

// Response
{
  success: true,
  score: 7.5,
  feedback: "Good technical knowledge, but could elaborate more on...",
  strengths: ["Clear explanation", "Technical accuracy"],
  improvements: ["Add more real-world examples"]
}
```

### Job Matching Algorithm
```javascript
// Smart algorithm that matches students with jobs based on:
- CGPA requirements vs student's CGPA
- Department eligibility
- Required skills vs student's skills
- Graduation year requirements
- Backlogs and academic standing
```

### Authentication & Security
- **JWT Tokens**: Secure, stateless authentication
- **Password Hashing**: bcryptjs with salt rounds
- **Rate Limiting**: Prevent brute force attacks
- **CORS Protection**: Whitelist allowed origins
- **Helmet Security**: HTTP headers protection
- **MongoDB Sanitization**: Prevent NoSQL injection

---

## 🐛 Troubleshooting

### Common Issues & Solutions

#### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:**
```bash
# Check if MongoDB is running
mongosh

# If not installed, install it
# Download from: https://www.mongodb.com/try/download/community

# Mac: brew install mongodb-community
# Windows: Download from official site
# Linux: apt-get install mongodb
```

#### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
**Solution:**
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or use different port
PORT=5001 npm run dev
```

#### Firebase Initialization Failed
```
Error: Firebase initialization failed
```
**Solution:**
- Verify Firebase credentials in `.env`
- Check if service account JSON is valid
- Ensure Firebase project exists on console.firebase.google.com

#### Dependencies Installation Failed
```
Error: pnpm install failed
```
**Solution:**
```bash
# Clear cache
pnpm store prune

# Install dependencies again
pnpm install

# Or use npm
npm install
```

#### VITE Port Conflict
```
Error: Port 5173 is already in use
```
**Solution:**
```bash
# Kill the process or specify different port
VITE_PORT=5174 pnpm dev
```

---

## 📞 Support

### Getting Help

#### Documentation
- 📖 API Swagger Docs: http://localhost:5000/api-docs
- 📄 Frontend README: [careersathi-spark/README.md](careersathi-spark/README.md)
- 📝 Setup Guide: [00_READ_ME_FIRST.txt](00_READ_ME_FIRST.txt)

#### Common Commands
```bash
# Check server health
curl http://localhost:5000

# Check frontend
curl http://localhost:5173

# View logs
# Backend: Check terminal where 'pnpm dev' is running
# Frontend: Check terminal where 'pnpm dev' is running
```

#### Issues & Bug Reports
1. Check the [Troubleshooting](#troubleshooting) section
2. Review error messages in console
3. Check MongoDB connection
4. Verify environment variables
5. Clear cache and reinstall dependencies

---

## 📝 Development Workflow

### Adding a New Feature

1. **Create a branch**
   ```bash
   git checkout -b feature/feature-name
   ```

2. **Make changes** to backend/frontend as needed

3. **Test locally**
   ```bash
   # Run backend tests
   cd app-server && npm test
   
   # Run frontend tests
   cd careersathi-spark && npm test
   ```

4. **Commit changes**
   ```bash
   git add .
   git commit -m "feat: add new feature description"
   ```

5. **Push to remote**
   ```bash
   git push origin feature/feature-name
   ```

---

## 🚀 Deployment

### Deploy to Vercel

The project is configured for Vercel deployment with `vercel.json`:

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow prompts and it will deploy both frontend and backend
```

### Deploy Backend Separately

```bash
# Using Docker
docker build -t bwu-careerhub:latest -f app-server/Dockerfile .
docker push your-registry/bwu-careerhub:latest
```

### Environment Variables for Production
Set these in Vercel dashboard or production environment:
- `MONGODB_URI` (Atlas cloud connection string)
- `FIREBASE_*` credentials
- `GEMINI_API_KEY`
- `JWT_SECRET` (strong, random value)
- `NODE_ENV=production`

---

## 📄 License

This project is licensed under the ISC License - see the LICENSE file for details.

---

## 👥 Author

**Brainware University CareerHub Team**
- Project: BWU CareerHub - Placement Portal
- University: Brainware University
- Version: 1.0.0

---

## 🎉 Quick Reference

### Start Project
```bash
# Option 1: Double-click START_PROJECT.bat
# Option 2: Manual start
cd app-server && pnpm dev     # Terminal 1
cd careersathi-spark && pnpm dev   # Terminal 2
```

### Stop Project
```bash
Ctrl + C (in both terminals)
```

### Check Status
```bash
# Run health check script
./CHECK_STATUS.bat
# or
curl http://localhost:5000
```

### View Logs
```bash
# Backend logs: Check terminal running backend
# Frontend logs: Check terminal running frontend
```

### Reset Database
```bash
mongosh
use bwu-careersathi
db.dropDatabase()
# Restart server to re-initialize
```

---

## 📈 Performance Tips

1. **Use MongoDB Indexes** for frequently queried fields
2. **Enable Redis Caching** for student listings
3. **Optimize AI API Calls** - cache results when possible
4. **Use CDN** for Firebase Storage files
5. **Enable Compression** in production
6. **Monitor API Response Times** with Swagger

---

## 🔄 Monorepo Structure

This is a **pnpm workspaces** monorepo:

```bash
# Install all dependencies
pnpm install

# Run dev in all packages
pnpm dev

# Start only backend
pnpm dev --filter app-server

# Start only frontend
pnpm dev --filter careersathi-spark
```

---

**Happy Coding! 🎓✨**

For more information or issues, refer to the individual README files in `app-server/` and `careersathi-spark/` directories.
