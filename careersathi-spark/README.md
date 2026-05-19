# BWU CareerHub Admin - Frontend

Admin portal for managing placements at Brainware University.

## 🚀 Features

### Authentication
- ✅ **Admin Login System** - Secure JWT-based authentication
- ✅ **Protected Routes** - Auto-redirect to login if not authenticated
- ✅ **Session Management** - Token-based session with auto-logout on expiry
- ✅ **Profile Display** - Shows logged-in admin name and details

### Job Creation - Two Methods

#### 1. Manual Job Creation
Traditional form-based job posting with all fields:
- Company name, position, location, job type
- Salary, CGPA requirements
- Eligible departments and graduation years
- Required skills
- Application deadline
- External application form link (Google Forms, etc.)

#### 2. AI-Powered Job Creation
Upload JD file and let AI extract everything:

**Single Position JD:**
```
Upload JD → AI extracts details → Review → Add deadline & form link → Confirm → Done! ✅
```

**Multiple Positions JD (e.g., SDE-1, SDE-2, SDE-3):**
```
Upload JD once → AI extracts all positions → Review each position step-by-step → 
Add deadline & form link for each → Create all jobs ✅
```

**Supported File Types:** PDF (.pdf), Word (.doc, .docx), Text (.txt)

**AI Extracts:** Company name, positions, description, requirements, salary, location

**You Just Add:** Application deadline & External form link

### Other Features
- ✅ View/Edit/Delete jobs
- ✅ Student management
- ✅ Dashboard with statistics
- ✅ Applicant tracking

## 📦 Installation & Setup

### Prerequisites
- Node.js & npm installed
- Backend server running on `http://localhost:5000`

### Setup Steps

```bash
# Step 1: Navigate to the project directory
cd careersathi-spark

# Step 2: Install dependencies
npm install

# Step 3: Configure environment
cp .env.example .env
# Edit .env and set VITE_API_URL=http://localhost:5000/api

# Step 4: Start development server
npm run dev
```

App runs on `http://localhost:5173`

## 🎯 Usage Guide

### Login
1. Go to `http://localhost:5173`
2. Enter admin credentials (default: `admin@bwu.edu` / `Admin@123`)
3. Click "Login"

### Create Job Manually
1. Jobs → Add Job → Manual Entry tab
2. Fill all fields
3. Click "Post Job"

### Create Job with AI
1. Jobs → Add Job → AI-Powered tab
2. Upload JD file (PDF/DOC/DOCX/TXT)
3. Click "Extract Job Details with AI"
4. Review extracted data
5. Add deadline & form link for each position
6. Click "Confirm & Create Job"

### Example: Multiple Positions
**Scenario:** Google JD with SDE-1, SDE-2, Tech Lead

1. Upload Google JD (PDF)
2. AI detects 3 positions
3. For each position:
   - Review data
   - Add deadline
   - Add form link
   - Click Confirm
4. All 3 jobs created! ✅

## 🔐 Admin Credentials

Create admin using backend:
```bash
cd ../app-server
npm run seed
```

Default: `admin@bwu.edu` / `Admin@123`

## 📱 Pages

- `/` - Login
- `/dashboard` - Dashboard
- `/jobs` - All jobs
- `/jobs/add` - Add job (Manual/AI)
- `/students` - Students
- `/profile` - Profile

## 🛠 Backend Connection

**Make sure backend is running:**
```bash
cd ../app-server
npm start
```

**API Endpoints:**
- Auth: `/api/auth/admin/login`, `/api/auth/admin/me`
- Manual Job: `POST /api/placements`
- AI Job: `POST /api/ai/upload-jd`, `POST /api/ai/confirm-jd`
- Management: `GET/PUT/DELETE /api/placements/:id`

## 📝 Environment Variables

```env
VITE_API_URL=http://localhost:5000/api
```

## 🔄 Build for Production

```bash
npm run build
```

Output: `dist/` folder

## 🛠 Tech Stack

- React 18 + TypeScript
- Vite
- Shadcn/ui + Tailwind CSS
- React Router v6
- TanStack Query
- Axios
- Framer Motion
- Lucide React

## 🐛 Troubleshooting

**Cannot connect to API:**
- Ensure backend runs on `http://localhost:5000`
- Check `.env` has correct `VITE_API_URL`

**Login Failed:**
- Verify admin exists in database
- Check credentials
- Test `/api/auth/admin/login` endpoint

**File upload failed:**
- Max file size: 5MB
- Supported: PDF, DOC, DOCX, TXT
- Check backend uploads folder permissions
- Verify Firebase Storage configured

**AI extraction not working:**
- Check Gemini API key in backend `.env`
- Check backend logs
- Try simpler JD file first

## 📚 Documentation

- Backend API: `http://localhost:5000/api-docs`
- Job Creation: `../app-server/JOB_CREATION_APIs.md`
- Quick Reference: `../app-server/QUICK_API_REFERENCE.md`

## 🎓 About

**University:** Brainware University (BWU)  
**System:** BWU CareerHub Admin  
**Purpose:** Placement Office Management

## 📄 License

ISC
