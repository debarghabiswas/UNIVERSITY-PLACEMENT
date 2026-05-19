# Interview Agentic AI - Complete Project Documentation

**Version:** 1.0  
**Status:** Production Ready ✅  
**Last Updated:** May 3, 2026

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Quick Start](#quick-start)
3. [Features](#features)
4. [Technology Stack](#technology-stack)
5. [Architecture](#architecture)
6. [Installation & Setup](#installation--setup)
7. [Configuration](#configuration)
8. [Project Structure](#project-structure)
9. [Database Design](#database-design)
10. [LLM Providers](#llm-providers)
11. [API Endpoints](#api-endpoints)
12. [Running the Application](#running-the-application)
13. [Testing](#testing)
14. [Development Guide](#development-guide)
15. [Docker Deployment](#docker-deployment)
16. [Troubleshooting](#troubleshooting)
17. [Performance Optimization](#performance-optimization)
18. [Complete Examples](#complete-examples)
19. [File Reference](#file-reference)
20. [FAQ & Support](#faq--support)

---

## Project Overview

### What is Interview Agentic AI?

Interview Agentic AI is a **mock interview preparation system** that helps students and professionals practice for technical interviews. The system uses AI/LLM providers to:

- **Generate tailored interview questions** based on job title, description, and experience level
- **Evaluate candidate answers** with intelligent feedback
- **Track performance** across multiple sessions
- **Provide detailed analytics** on interview performance

### Goals

✅ Help candidates prepare for real interviews  
✅ Generate realistic, role-specific questions  
✅ Provide intelligent, constructive feedback  
✅ Track progress over time  
✅ Support multiple LLM providers (cloud & local)  
✅ Easy-to-use REST API  
✅ Production-ready deployment  

### Use Cases

1. **Individual Preparation** - Self-study for upcoming interviews
2. **Coaching** - Interview coaches using the system with clients
3. **Corporate Training** - Companies training employees for promotions
4. **Interview Practice** - Unlimited, free practice sessions
5. **Performance Analytics** - Track improvement over time

---

## Quick Start

### 5-Minute Setup (Using Ollama - Free & Local)

```bash
# 1. Install Ollama from https://ollama.ai (one-time)
# 2. Download a model
ollama pull gemma2

# 3. Clone/navigate to project
cd INTERVIEW-AGENT

# 4. Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 5. Install dependencies
pip install -r requirements.txt

# 6. Copy configuration
cp env.example .env
# Edit .env with:
# LLM_PROVIDER=ollama
# LLM_MODEL=gemma2

# 7. Start services (3 terminals)
Terminal 1: mongod                    # MongoDB
Terminal 2: ollama serve              # Ollama server
Terminal 3: python main.py            # Application

# 8. Test
python test_client.py
```

### Or with Cloud Provider (OpenAI, Anthropic, Gemini)

```bash
# Get API key from your provider
# Set in .env:
# LLM_PROVIDER=openai
# LLM_API_KEY=sk-...
# LLM_MODEL=gpt-4

# Then run:
python main.py
```

---

## Features

### Core Features

#### 1. **Smart Question Generation**
- ✅ Technical, behavioral, and situational questions
- ✅ Difficulty progression (easy → medium → hard)
- ✅ Tailored to job title and description
- ✅ Experience-level aware
- ✅ Realistic interview scenarios

#### 2. **Intelligent Answer Evaluation**
- ✅ LLM-powered feedback
- ✅ Score 0-10 with detailed reasoning
- ✅ Strengths identification
- ✅ Areas for improvement
- ✅ Actionable suggestions

#### 3. **Session Management**
- ✅ Create multiple sessions per user
- ✅ Track progress across sessions
- ✅ Session status (active, completed)
- ✅ Detailed timestamps for all interactions
- ✅ Save all questions, answers, feedback

#### 4. **Performance Analytics**
- ✅ Average score per session
- ✅ Score by question type
- ✅ Score by difficulty level
- ✅ Response time tracking
- ✅ Strengths and weaknesses summary
- ✅ Progress trends

#### 5. **Multiple LLM Support**
- ✅ **OpenAI GPT-4** (cloud, best quality)
- ✅ **Anthropic Claude** (cloud, excellent reasoning)
- ✅ **Google Gemini** (cloud, good performance)
- ✅ **Ollama Local Models** (free, private, offline)
  - gemma2 (recommended)
  - llama2
  - mistral
  - neural-chat

#### 6. **REST API**
- ✅ 13 fully functional endpoints
- ✅ RESTful design principles
- ✅ Consistent response format
- ✅ Comprehensive error handling
- ✅ Status codes and error messages

#### 7. **Production Ready**
- ✅ Docker & Docker Compose support
- ✅ MongoDB integration
- ✅ Comprehensive logging
- ✅ Environment configuration
- ✅ Error handling and recovery

---

## Technology Stack

### Backend
- **Python 3.8+** - Main language
- **Flask 3.0** - Web framework
- **Pydantic 2.5** - Data validation
- **Gunicorn** - WSGI server (production)

### Database
- **MongoDB 4.0+** - NoSQL database
- **PyMongo 4.6** - Python driver

### LLM Providers
- **OpenAI** - GPT-4, GPT-3.5-turbo
- **Anthropic** - Claude models
- **Google Generative AI** - Gemini models
- **Ollama** - Local models (gemma2, llama2, mistral, neural-chat)

### Additional Libraries
- **python-dotenv** - Environment variables
- **requests** - HTTP client for Ollama
- **Flask-CORS** - Cross-origin support
- **logging** - Application logging

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration

### Development Tools
- **pytest** - Testing framework (optional)
- **MongoDB Community** - Local database

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────┐
│         Client (Frontend/Mobile)            │
│    (Web Browser, Mobile App, etc.)          │
└────────────────┬────────────────────────────┘
                 │ HTTP Requests (JSON)
                 ▼
┌─────────────────────────────────────────────┐
│       Flask REST API (Port 5000)            │
│  ├─ /api/v1/sessions                        │
│  ├─ /api/v1/questions                       │
│  ├─ /api/v1/answers                         │
│  ├─ /api/v1/feedback                        │
│  └─ ... (13 total endpoints)                │
└────────────────┬────────────────────────────┘
                 │
    ┌────────────┼────────────┐
    ▼            ▼            ▼
┌─────────┐  ┌─────────┐  ┌──────────┐
│ Agent   │  │   LLM   │  │ Database │
│ Core    │  │Provider │  │ MongoDB  │
│ (Python)│  │ (API)   │  │ (5 cols) │
└─────────┘  └─────────┘  └──────────┘
    │            │
    │        ┌───┴──────┬──────────┬──────────┐
    │        │          │          │          │
    ▼        ▼          ▼          ▼          ▼
 Queue     OpenAI   Anthropic  Gemini    Ollama
 Mgmt      (GPT-4)  (Claude)   (Local)   (Local)
           (Cloud)  (Cloud)   (HTTP)    (HTTP)
```

### Module Structure

```
INTERVIEW-AGENT/
├── main.py                 # Entry point
├── config.py              # Configuration management
├── requirements.txt       # Dependencies
├── env.example           # Env template
├── test_client.py        # Test client
├── Dockerfile            # Container image
├── docker-compose.yml    # Multi-container
├── api/                  # REST API layer
│   ├── __init__.py
│   ├── app.py           # Flask app factory
│   └── endpoints.py     # All 13 routes
├── agent/               # Interview logic
│   ├── __init__.py
│   └── core.py         # Interview agent
├── llm/                 # LLM integrations
│   ├── __init__.py
│   ├── base.py         # Abstract interface
│   └── providers.py    # Implementations
├── database/            # Data layer
│   ├── __init__.py
│   ├── connection.py   # MongoDB connection
│   └── models.py       # Pydantic models
├── logs/               # Application logs
│   └── interview_agent.log
└── Documentation/
    ├── README.md
    ├── SETUP.md
    ├── API_ENDPOINTS.md
    ├── DEVELOPER.md
    ├── OLLAMA_GUIDE.md
    └── ... (more docs)
```

### Data Flow

```
User Request
    ↓
API Endpoint Handler (endpoints.py)
    ↓ Validate Input
Request Processing
    ↓
Interview Agent (core.py)
    ├─→ Generate Question
    │   └─→ Call LLM Provider
    │       └─→ Store in Database
    │
    ├─→ Submit Answer
    │   └─→ Store in Database
    │
    └─→ Evaluate Answer
        ├─→ Retrieve Q/A from DB
        ├─→ Call LLM Provider
        └─→ Store Feedback in DB
         ↓
Response to Client (JSON)
```

---

## Installation & Setup

### Prerequisites

- **Python 3.8+** (3.9+ recommended)
- **MongoDB 4.0+** (local or cloud)
- **Node.js** (optional, if using npm)
- **Git** (for version control)

### System Requirements

- **CPU**: 2+ cores recommended
- **RAM**: 4GB minimum (8GB for smooth operation)
- **Disk**: 2GB for application + 5GB for Ollama models
- **Network**: Internet for cloud LLM providers (not needed for Ollama)

### Step 1: Clone/Navigate to Project

```bash
cd INTERVIEW-AGENT
```

### Step 2: Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

**requirements.txt contains:**
```
Flask==3.0.0
pymongo==4.6.1
pydantic==2.5.0
openai==1.3.0
anthropic==0.7.0
google-generativeai==0.3.0
requests==2.31.0
python-dotenv==1.0.0
Flask-CORS==4.0.0
gunicorn==21.2.0
```

### Step 4: Setup MongoDB

#### Option A: Local MongoDB

**Windows:**
```bash
mongod
# Should output: listening on port 27017
```

**macOS (with Homebrew):**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongodb
```

#### Option B: MongoDB Atlas (Cloud)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a cluster
4. Get connection string
5. Set in `.env`:
   ```
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/
   ```

### Step 5: Setup Environment Configuration

```bash
cp env.example .env
```

Edit `.env` file with your settings:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=interview_agent_db

# LLM Provider (choose one)
LLM_PROVIDER=ollama              # or: openai, anthropic, gemini
LLM_API_KEY=                     # Leave empty for Ollama
LLM_MODEL=gemma2                 # Model name

# Flask
FLASK_HOST=0.0.0.0
FLASK_PORT=5000
FLASK_ENV=development
FLASK_DEBUG=True

# Agent Config
MAX_QUESTIONS_PER_SESSION=10
INITIAL_CONTEXT_QUESTIONS=3

# Logging
LOG_LEVEL=INFO
```

### Step 6: Setup LLM Provider

#### Option A: Ollama (FREE, Recommended for quick start)

```bash
# 1. Download from https://ollama.ai
# 2. Install following instructions
# 3. Pull a model
ollama pull gemma2

# 4. Start server
ollama serve

# 5. In .env:
LLM_PROVIDER=ollama
LLM_API_KEY=
LLM_MODEL=gemma2
```

#### Option B: OpenAI

```bash
# 1. Get API key from https://platform.openai.com/api-keys
# 2. In .env:
LLM_PROVIDER=openai
LLM_API_KEY=sk-...
LLM_MODEL=gpt-4
```

#### Option C: Anthropic

```bash
# 1. Get API key from https://console.anthropic.com
# 2. In .env:
LLM_PROVIDER=anthropic
LLM_API_KEY=sk-ant-...
LLM_MODEL=claude-3-sonnet-20240229
```

#### Option D: Google Gemini

```bash
# 1. Get API key from https://aistudio.google.com/app/apikeys
# 2. In .env:
LLM_PROVIDER=gemini
LLM_API_KEY=...
LLM_MODEL=gemini-pro
```

---

## Configuration

### Environment Variables (.env)

#### MongoDB Configuration

```env
# Local MongoDB
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=interview_agent_db

# OR MongoDB Atlas (Cloud)
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=interview_agent_db
```

#### LLM Provider Configuration

**For Ollama (Local, Free):**
```env
LLM_PROVIDER=ollama
LLM_API_KEY=                    # Leave empty
LLM_MODEL=gemma2                # or: llama2, mistral, neural-chat
```

**For OpenAI:**
```env
LLM_PROVIDER=openai
LLM_API_KEY=sk-...              # Get from https://platform.openai.com/api-keys
LLM_MODEL=gpt-4                 # or: gpt-3.5-turbo
```

**For Anthropic:**
```env
LLM_PROVIDER=anthropic
LLM_API_KEY=sk-ant-...          # Get from https://console.anthropic.com
LLM_MODEL=claude-3-sonnet-20240229  # Latest Claude model
```

**For Google Gemini:**
```env
LLM_PROVIDER=gemini
LLM_API_KEY=...                 # Get from https://aistudio.google.com/app/apikeys
LLM_MODEL=gemini-pro
```

#### Flask Configuration

```env
FLASK_HOST=0.0.0.0              # Listen on all interfaces
FLASK_PORT=5000                 # Server port
FLASK_ENV=development           # or: production
FLASK_DEBUG=True                # or: False for production
```

#### Agent Configuration

```env
MAX_QUESTIONS_PER_SESSION=10    # Max questions per session
INITIAL_CONTEXT_QUESTIONS=3     # Questions before difficulty increase
```

#### Logging Configuration

```env
LOG_LEVEL=INFO                  # DEBUG, INFO, WARNING, ERROR, CRITICAL
LOG_FILE=logs/interview_agent.log
```

### Configuration Precedence

1. Environment variables from `.env` file
2. Environment variables from system
3. Default values in `config.py`

---

## Project Structure

### Root Level Files

```
main.py                  # Application entry point - RUN THIS
config.py              # Configuration management
requirements.txt       # Python dependencies
env.example           # Environment variable template
test_client.py        # Complete test client with workflow
Dockerfile            # Docker image definition
docker-compose.yml    # Docker Compose configuration
.gitignore           # Git ignore patterns
.dockerignore        # Docker ignore patterns
```

### API Module (`api/`)

```
api/
├── __init__.py           # Module init
├── app.py               # Flask app factory
│   ├── setup_logging()  # Configure logging
│   ├── create_app()     # Create Flask app
│   └── Error handlers   # 404, 500 handlers
└── endpoints.py         # 13 REST API endpoints
    ├── /health (GET)
    ├── /sessions (POST)
    ├── /sessions/<id> (GET)
    ├── /sessions/<id>/end (POST)
    ├── /sessions/<id>/questions (POST)
    ├── /sessions/<id>/answers (POST)
    ├── /sessions/<id>/feedback (GET)
    ├── /sessions/<id>/summary (GET)
    ├── /questions/<id> (GET)
    ├── /answers/<id> (GET)
    ├── /feedback (POST)
    ├── /feedback/<id> (GET)
    └── /users/<id>/sessions (GET)
```

### Agent Module (`agent/`)

```
agent/
├── __init__.py       # Module init
└── core.py          # Main agent logic (200+ lines)
    ├── InterviewAgent class
    ├── create_session()
    ├── generate_question()
    ├── submit_answer()
    ├── evaluate_answer()
    ├── get_session_summary()
    ├── end_session()
    ├── get_session()
    └── Helper methods
```

### Database Module (`database/`)

```
database/
├── __init__.py           # Module init
├── connection.py         # MongoDB connection (singleton)
│   ├── MongoDBConnection class
│   ├── __new__() - Singleton pattern
│   ├── _create_indexes() - Auto indexing
│   └── get_db() - Get database instance
└── models.py            # Pydantic models (200+ lines)
    ├── PyObjectId custom type
    ├── UserModel
    ├── SessionModel
    ├── QuestionModel
    ├── AnswerModel
    ├── FeedbackModel
    └── SessionSummaryModel
```

### LLM Module (`llm/`)

```
llm/
├── __init__.py           # Module init
├── base.py              # Abstract base class
│   └── LLMProvider (abstract)
│       ├── generate_response()
│       ├── generate_questions()
│       └── evaluate_answer()
└── providers.py         # Implementations (400+ lines)
    ├── OpenAIProvider
    ├── AnthropicProvider
    ├── GeminiProvider
    ├── OllamaProvider (NEW)
    └── get_llm_provider() factory
```

### Logs Directory

```
logs/
└── interview_agent.log  # Rotating file handler
    ├── DEBUG messages
    ├── INFO messages
    ├── Errors and exceptions
    └── Timestamps for all events
```

---

## Database Design

### Collections Overview

The system uses 5 main collections in MongoDB:

```
interview_agent_db/
├── users          # User accounts (optional)
├── sessions       # Interview sessions
├── questions      # Interview questions
├── answers        # Candidate answers
└── feedback       # LLM feedback and evaluations
```

### Collection Schemas

#### 1. Users Collection

```json
{
  "_id": ObjectId,
  "user_id": "string (unique)",
  "email": "string",
  "name": "string",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

**Indexes:**
- `user_id` (unique)
- `email` (unique)

#### 2. Sessions Collection

```json
{
  "_id": ObjectId,
  "user_id": "string",
  "job_title": "string",
  "job_description": "string",
  "experience_level": "string (junior|mid|senior)",
  "status": "string (active|completed)",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

**Indexes:**
- `user_id`
- `created_at`

#### 3. Questions Collection

```json
{
  "_id": ObjectId,
  "session_id": ObjectId,
  "question_text": "string",
  "question_type": "string (technical|behavioral|situational)",
  "difficulty": "string (easy|medium|hard)",
  "created_at": "datetime"
}
```

**Indexes:**
- `session_id`

#### 4. Answers Collection

```json
{
  "_id": ObjectId,
  "session_id": ObjectId,
  "question_id": ObjectId,
  "answer_text": "string",
  "duration_seconds": "integer",
  "created_at": "datetime"
}
```

**Indexes:**
- `session_id`
- `question_id`

#### 5. Feedback Collection

```json
{
  "_id": ObjectId,
  "session_id": ObjectId,
  "question_id": ObjectId,
  "answer_id": ObjectId,
  "score": "float (0-10)",
  "strengths": ["string"],
  "areas_for_improvement": ["string"],
  "feedback": "string",
  "suggestions": ["string"],
  "created_at": "datetime"
}
```

**Indexes:**
- `session_id`
- `answer_id`

### Database Queries

**Find all sessions for a user:**
```javascript
db.sessions.find({ user_id: "user123" })
```

**Get all feedback for a session:**
```javascript
db.feedback.find({ session_id: ObjectId("...") })
```

**Calculate average score:**
```javascript
db.feedback.aggregate([
  { $match: { session_id: ObjectId("...") } },
  { $group: { _id: null, avgScore: { $avg: "$score" } } }
])
```

**Find all answers for a question:**
```javascript
db.answers.find({ question_id: ObjectId("...") })
```

**Get questions by difficulty:**
```javascript
db.questions.find({ difficulty: "hard" })
```

---

## LLM Providers

### Overview

The system supports 4 different LLM providers:

| Provider | Type | Cost | Quality | Speed | Setup |
|----------|------|------|---------|-------|-------|
| **Ollama** | Local | Free | Good | Medium | Easy ⭐ |
| **OpenAI** | Cloud | $ | Best | Fast | Medium |
| **Anthropic** | Cloud | $ | Best | Fast | Medium |
| **Gemini** | Cloud | $ | Good | Fast | Medium |

### Provider Architecture

```python
LLMProvider (Abstract Base Class)
├── generate_response(prompt, temperature, max_tokens)
├── generate_questions(job_title, job_description, experience_level, question_type, count)
└── evaluate_answer(question, answer, job_requirements)

├── OpenAIProvider
│   ├── Uses: openai.ChatCompletion
│   ├── API: https://api.openai.com/v1/
│   ├── Models: gpt-4, gpt-3.5-turbo
│   └── Features: Chat format, streaming support
│
├── AnthropicProvider
│   ├── Uses: anthropic.Anthropic client
│   ├── API: https://api.anthropic.com/
│   ├── Models: claude-3-sonnet, claude-3-opus, claude-3-haiku
│   └── Features: Constitutional AI, reliable reasoning
│
├── GeminiProvider
│   ├── Uses: google.generativeai
│   ├── API: https://generativelanguage.googleapis.com/
│   ├── Models: gemini-pro
│   └── Features: Content generation, multimodal
│
└── OllamaProvider (NEW)
    ├── Uses: HTTP POST to local Ollama
    ├── API: http://localhost:11434/api/generate
    ├── Models: gemma2, llama2, mistral, neural-chat
    └── Features: Local, offline, no API key
```

### 1. Ollama Provider (Local & Free)

**Setup:**
```bash
# Download Ollama from https://ollama.ai
# Pull a model
ollama pull gemma2
# Start server
ollama serve
```

**Configuration:**
```env
LLM_PROVIDER=ollama
LLM_API_KEY=              # Leave empty
LLM_MODEL=gemma2
```

**Advantages:**
- ✅ Completely free
- ✅ Private (no data sent anywhere)
- ✅ Works offline
- ✅ No API key needed
- ✅ Fast (with GPU)

**Disadvantages:**
- ❌ Requires local Ollama installation
- ❌ Slower than cloud (on CPU)
- ❌ Requires 4-10GB disk space per model

**Recommended Models:**
- **gemma2** (9GB) - Best quality ⭐
- **neural-chat** (4GB) - Fast & good
- **mistral** (4GB) - Very fast
- **llama2** (7GB) - Balanced

### 2. OpenAI Provider (Cloud)

**Setup:**
```bash
# Get API key from https://platform.openai.com/api-keys
# Set in .env:
LLM_PROVIDER=openai
LLM_API_KEY=sk-...
LLM_MODEL=gpt-4
```

**Configuration:**
- **gpt-4** - Most powerful, most expensive
- **gpt-3.5-turbo** - Faster, cheaper
- **Max tokens:** Up to 8k (gpt-3.5) or 32k (gpt-4)

**Advantages:**
- ✅ Best quality
- ✅ Fastest responses
- ✅ Most reliable
- ✅ Great for complex problems

**Disadvantages:**
- ❌ Requires paid API key
- ❌ Data sent to OpenAI servers
- ❌ Per-request costs

**Pricing:**
- gpt-4: ~$0.03 per 1K input tokens, $0.06 per 1K output tokens
- gpt-3.5-turbo: ~$0.50 per 1M input tokens, $1.50 per 1M output tokens

### 3. Anthropic Provider (Cloud)

**Setup:**
```bash
# Get API key from https://console.anthropic.com
LLM_PROVIDER=anthropic
LLM_API_KEY=sk-ant-...
LLM_MODEL=claude-3-sonnet-20240229
```

**Available Models:**
- **claude-3-opus** - Most powerful
- **claude-3-sonnet** - Balanced (recommended)
- **claude-3-haiku** - Fast & cheap

**Advantages:**
- ✅ Excellent reasoning
- ✅ Good quality responses
- ✅ Constitutional AI (safer)
- ✅ Large context window (100k tokens)

**Disadvantages:**
- ❌ Requires paid API key
- ❌ Data sent to Anthropic servers
- ❌ Slightly more expensive than gpt-3.5

### 4. Google Gemini Provider (Cloud)

**Setup:**
```bash
# Get API key from https://aistudio.google.com/app/apikeys
LLM_PROVIDER=gemini
LLM_API_KEY=...
LLM_MODEL=gemini-pro
```

**Advantages:**
- ✅ Free tier available (rate limited)
- ✅ Good multimodal support
- ✅ Fast responses
- ✅ Easy setup

**Disadvantages:**
- ❌ Requires API key
- ❌ Data sent to Google servers
- ❌ Paid tier for production use

### Provider Comparison Table

| Feature | Ollama | OpenAI | Anthropic | Gemini |
|---------|--------|--------|-----------|--------|
| **Cost** | Free | $ | $ | Free/$ |
| **Quality** | Good | Best | Best | Good |
| **Speed** | Medium | Fast | Fast | Fast |
| **Privacy** | Complete | Cloud | Cloud | Cloud |
| **Setup** | Easy | Medium | Medium | Easy |
| **Offline** | Yes | No | No | No |
| **Requires Key** | No | Yes | Yes | Yes |

### Switching Providers

Easy one-line switch in `.env`:

```bash
# Try Ollama
LLM_PROVIDER=ollama

# Switch to OpenAI
LLM_PROVIDER=openai

# Try Anthropic
LLM_PROVIDER=anthropic
```

No code changes needed!

---

## API Endpoints

### Quick Reference

```
GET    /api/v1/health                         # Health check
POST   /api/v1/sessions                       # Create session
GET    /api/v1/sessions/<id>                  # Get session
POST   /api/v1/sessions/<id>/end              # End session
POST   /api/v1/sessions/<id>/questions        # Generate question
GET    /api/v1/questions/<id>                 # Get question
POST   /api/v1/sessions/<id>/answers          # Submit answer
GET    /api/v1/answers/<id>                   # Get answer
POST   /api/v1/feedback                       # Evaluate answer
GET    /api/v1/feedback/<id>                  # Get feedback
GET    /api/v1/sessions/<id>/feedback         # Get session feedback
GET    /api/v1/sessions/<id>/summary          # Get session summary
GET    /api/v1/users/<id>/sessions            # Get user sessions
```

### 1. Health Check

**GET /api/v1/health**

Check if API is running.

**Request:**
```bash
curl http://localhost:5000/api/v1/health
```

**Response (200):**
```json
{
  "status": "healthy",
  "service": "Interview Agentic AI",
  "timestamp": "2024-05-03T10:30:45.123456"
}
```

---

### 2. Create Session

**POST /api/v1/sessions**

Create a new interview session.

**Request:**
```bash
curl -X POST http://localhost:5000/api/v1/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "john_doe",
    "job_title": "Python Developer",
    "job_description": "Backend development with Django",
    "experience_level": "mid"
  }'
```

**Fields:**
- `user_id` (required) - Unique user identifier
- `job_title` (required) - Position being interviewed for
- `job_description` (optional) - Job requirements
- `experience_level` (optional) - "junior", "mid", "senior"

**Response (201):**
```json
{
  "success": true,
  "session_id": "507f1f77bcf86cd799439011",
  "user_id": "john_doe",
  "job_title": "Python Developer",
  "created_at": "2024-05-03T10:30:45.123456"
}
```

---

### 3. Get Session

**GET /api/v1/sessions/{session_id}**

Retrieve session details.

**Request:**
```bash
curl http://localhost:5000/api/v1/sessions/507f1f77bcf86cd799439011
```

**Response (200):**
```json
{
  "success": true,
  "session": {
    "_id": "507f1f77bcf86cd799439011",
    "user_id": "john_doe",
    "job_title": "Python Developer",
    "status": "active",
    "created_at": "2024-05-03T10:30:45.123456"
  }
}
```

---

### 4. Generate Question

**POST /api/v1/sessions/{session_id}/questions**

Generate next interview question.

**Request:**
```bash
curl -X POST http://localhost:5000/api/v1/sessions/507f1f77bcf86cd799439011/questions
```

**Response (201):**
```json
{
  "success": true,
  "question_id": "507f1f77bcf86cd799439012",
  "question_text": "Explain your approach to system design...",
  "question_type": "technical",
  "difficulty": "medium"
}
```

**Question Types:**
- `technical` - Technical skills
- `behavioral` - Soft skills
- `situational` - Real-world scenarios

**Difficulty Levels:**
- `easy` - Junior level
- `medium` - Mid level
- `hard` - Senior level

---

### 5. Submit Answer

**POST /api/v1/sessions/{session_id}/answers**

Submit answer to a question.

**Request:**
```bash
curl -X POST http://localhost:5000/api/v1/sessions/507f1f77bcf86cd799439011/answers \
  -H "Content-Type: application/json" \
  -d '{
    "question_id": "507f1f77bcf86cd799439012",
    "answer_text": "I would use microservices architecture...",
    "duration_seconds": 120
  }'
```

**Fields:**
- `question_id` (required) - Question being answered
- `answer_text` (required) - The answer text
- `duration_seconds` (optional) - Time taken to answer

**Response (201):**
```json
{
  "success": true,
  "answer_id": "507f1f77bcf86cd799439013",
  "session_id": "507f1f77bcf86cd799439011"
}
```

---

### 6. Evaluate Answer

**POST /api/v1/feedback**

Get LLM feedback on answer.

**Request:**
```bash
curl -X POST http://localhost:5000/api/v1/feedback \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "507f1f77bcf86cd799439011",
    "question_id": "507f1f77bcf86cd799439012",
    "answer_id": "507f1f77bcf86cd799439013"
  }'
```

**Response (201):**
```json
{
  "success": true,
  "feedback_id": "507f1f77bcf86cd799439014",
  "score": 8.0,
  "strengths": [
    "Good architectural understanding",
    "Addressed scalability concerns"
  ],
  "areas_for_improvement": [
    "Discuss load balancing more",
    "Consider cost implications"
  ],
  "feedback": "Solid system design answer with good trade-offs.",
  "suggestions": [
    "Study distributed systems patterns",
    "Learn about database sharding"
  ]
}
```

**Score:** 0-10 (higher is better)

---

### 7. Get Session Summary

**GET /api/v1/sessions/{session_id}/summary**

Get comprehensive performance summary.

**Request:**
```bash
curl http://localhost:5000/api/v1/sessions/507f1f77bcf86cd799439011/summary
```

**Response (200):**
```json
{
  "success": true,
  "session_id": "507f1f77bcf86cd799439011",
  "total_questions": 5,
  "total_answered": 5,
  "average_score": 7.6,
  "highest_score": 8.5,
  "lowest_score": 6.0,
  "average_response_time": 145,
  "question_breakdown": {
    "technical": {
      "count": 3,
      "average_score": 8.0
    },
    "behavioral": {
      "count": 2,
      "average_score": 6.8
    }
  },
  "difficulty_breakdown": {
    "easy": {
      "count": 1,
      "average_score": 8.5
    },
    "medium": {
      "count": 3,
      "average_score": 7.6
    },
    "hard": {
      "count": 1,
      "average_score": 6.0
    }
  },
  "strengths": [
    "Strong technical knowledge",
    "Good problem-solving"
  ],
  "areas_for_improvement": [
    "Need more system design practice",
    "Improve communication"
  ]
}
```

---

### 8. Get User Sessions

**GET /api/v1/users/{user_id}/sessions**

Get all sessions for a user.

**Request:**
```bash
curl http://localhost:5000/api/v1/users/john_doe/sessions
```

**Response (200):**
```json
{
  "success": true,
  "count": 3,
  "sessions": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "user_id": "john_doe",
      "job_title": "Python Developer",
      "status": "completed",
      "created_at": "2024-05-03T10:30:45.123456"
    },
    ...
  ]
}
```

---

### Response Format

All responses follow standard format:

**Success (200, 201):**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error (400, 404, 500):**
```json
{
  "success": false,
  "error": "Error message describing what went wrong"
}
```

### Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Data retrieved successfully |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Missing/invalid parameters |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Internal error |

---

## Running the Application

### Development Mode

```bash
# Terminal 1: Start MongoDB
mongod

# Terminal 2: Start Ollama (if using Ollama provider)
ollama serve

# Terminal 3: Run application
python main.py

# Terminal 4: Test
python test_client.py
```

**Output:**
```
 * Running on http://127.0.0.1:5000
 * Press CTRL+C to quit
 * Restarting with reloader
```

### Production Mode

```bash
# Set environment
export FLASK_ENV=production
export FLASK_DEBUG=False

# Run with Gunicorn (production WSGI server)
gunicorn -w 4 -b 0.0.0.0:5000 main:app
```

### Using Docker

```bash
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down

# View running containers
docker-compose ps
```

### Using Docker Compose

```yaml
# docker-compose.yml starts:
# - MongoDB on port 27017
# - Flask API on port 5000
# - Ollama (optional) on port 11434
```

Start services:
```bash
docker-compose up -d
```

Check status:
```bash
docker-compose ps
```

View logs:
```bash
docker-compose logs -f api
docker-compose logs -f db
```

---

## Testing

### Test Client

Complete test workflow included:

```bash
python test_client.py
```

**Features:**
- Creates session
- Generates questions
- Submits answers
- Gets feedback
- Calculates summary
- Shows all responses

### Manual Testing with cURL

```bash
# 1. Health check
curl http://localhost:5000/api/v1/health

# 2. Create session
SESSION=$(curl -X POST http://localhost:5000/api/v1/sessions \
  -H "Content-Type: application/json" \
  -d '{"user_id":"test","job_title":"Developer"}' | jq -r '.session_id')

# 3. Generate question
curl -X POST http://localhost:5000/api/v1/sessions/$SESSION/questions

# 4. View logs
tail -f logs/interview_agent.log
```

### Python Testing

```python
import requests

BASE_URL = "http://localhost:5000/api/v1"

# Health check
response = requests.get(f"{BASE_URL}/health")
print(response.json())

# Create session
response = requests.post(f"{BASE_URL}/sessions", json={
    "user_id": "test_user",
    "job_title": "Software Engineer"
})
print(response.json())
```

### Postman Testing

1. Create Postman collection
2. Import endpoints
3. Set environment variables
4. Run test sequences
5. View response assertions

---

## Development Guide

### Adding a New LLM Provider

**1. Create provider class in `llm/providers.py`:**

```python
class MyLLMProvider(LLMProvider):
    def __init__(self, api_key: str, model: str):
        super().__init__(api_key, model)
        # Initialize your provider
    
    def generate_response(self, prompt, temperature=0.7, max_tokens=1000):
        # Implement your API call
        pass
    
    def generate_questions(self, job_title, job_description, 
                          experience_level, question_type, count=1):
        # Implement question generation
        pass
    
    def evaluate_answer(self, question, answer, job_requirements):
        # Implement answer evaluation
        pass
```

**2. Update factory function:**

```python
def get_llm_provider(provider_name, api_key, model):
    if provider_name == "myprovider":
        return MyLLMProvider(api_key, model)
```

**3. Add to `.env.example`:**

```env
# Or: myprovider
LLM_PROVIDER=myprovider
LLM_API_KEY=...
LLM_MODEL=...
```

### Adding a New API Endpoint

**In `api/endpoints.py`:**

```python
@api_bp.route('/your-new-endpoint', methods=['POST'])
def your_endpoint():
    """Description of endpoint"""
    try:
        data = request.get_json()
        
        # Validate input
        if not data or 'required_field' not in data:
            return jsonify({
                "success": False,
                "error": "Missing required fields"
            }), 400
        
        # Process request
        result = process_request(data)
        
        # Return response
        return jsonify({
            "success": True,
            "data": result
        }), 201
    except Exception as e:
        logger.error(f"Error: {str(e)}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500
```

### Adding Database Indexes

**In `database/connection.py`:**

```python
def _create_indexes(self):
    # Existing indexes...
    
    # Add new index
    self.db.your_collection.create_index([('field_name', ASCENDING)])
    self.db.your_collection.create_index([('field1', ASCENDING), ('field2', DESCENDING)])
```

### Code Structure

```
Function → Input Validation → Processing → Database Operations → Response
```

**Error Handling:**
- Try-catch in endpoints
- Log all errors
- Return user-friendly messages
- Use appropriate status codes

**Logging:**
```python
import logging
logger = logging.getLogger(__name__)

logger.info("Operation successful")
logger.warning("This is unusual")
logger.error("Error occurred: " + str(e))
```

---

## Docker Deployment

### Dockerfile

Multi-stage build:

```dockerfile
# Build stage
FROM python:3.11-slim as builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Runtime stage
FROM python:3.11-slim
WORKDIR /app
COPY --from=builder /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages
COPY . .

ENV PYTHONUNBUFFERED=1
EXPOSE 5000

CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "main:app"]
```

### Docker Compose

```yaml
version: '3.8'
services:
  db:
    image: mongo:7.0
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://db:27017
      - FLASK_ENV=production
    depends_on:
      - db

volumes:
  mongo_data:
```

### Building Docker Image

```bash
# Build image
docker build -t interview-agent:latest .

# Run container
docker run -p 5000:5000 interview-agent:latest

# View logs
docker logs -f <container_id>
```

### Docker Compose Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild images
docker-compose build

# Run command in container
docker-compose exec api bash
```

---

## Troubleshooting

### Common Issues

#### 1. "Cannot connect to MongoDB"

**Error:**
```
Error: Could not connect to MongoDB server
```

**Solutions:**
```bash
# Check MongoDB is running
ps aux | grep mongod          # Linux/Mac
tasklist | findstr mongod     # Windows

# Start MongoDB
mongod

# Check connection string in .env
MONGODB_URI=mongodb://localhost:27017

# If using remote MongoDB
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/
```

#### 2. "LLM Provider Error"

**Error:**
```
Error: Could not connect to OpenAI API
```

**Solutions:**
```bash
# Check API key
echo $LLM_API_KEY

# Verify API key format
# OpenAI: sk-...
# Anthropic: sk-ant-...
# Gemini: AIza...

# Check internet connection
ping api.openai.com

# For Ollama:
curl http://localhost:11434/api/tags
```

#### 3. "Port Already in Use"

**Error:**
```
OSError: [Errno 48] Address already in use
```

**Solutions:**
```bash
# Windows: Find process on port 5000
netstat -ano | findstr :5000
# Kill process
taskkill /PID <PID> /F

# Linux/Mac: Find and kill
lsof -i :5000
kill -9 <PID>

# Or use different port
FLASK_PORT=5001
```

#### 4. "Module Not Found"

**Error:**
```
ModuleNotFoundError: No module named 'flask'
```

**Solutions:**
```bash
# Activate virtual environment
source venv/bin/activate     # Linux/Mac
venv\Scripts\activate        # Windows

# Reinstall requirements
pip install -r requirements.txt

# Check Python version
python --version             # Should be 3.8+
```

#### 5. "Ollama Server Not Running"

**Error:**
```
Could not connect to Ollama server at http://localhost:11434
```

**Solutions:**
```bash
# Start Ollama
ollama serve

# Check it's running
curl http://localhost:11434/api/tags

# Download a model if needed
ollama pull gemma2

# Check logs
ollama logs
```

#### 6. "Database Connection Timeout"

**Error:**
```
pymongo.errors.ServerSelectionTimeoutError
```

**Solutions:**
```bash
# Verify MongoDB connection string
# Local: mongodb://localhost:27017
# Remote: mongodb+srv://user:pass@cluster.mongodb.net/

# Check MongoDB is running
mongosh               # Try to connect

# Check network/firewall
ping mongodb_host
```

### Debug Mode

Enable debug logging:

```env
LOG_LEVEL=DEBUG
FLASK_DEBUG=True
```

View logs:
```bash
tail -f logs/interview_agent.log
```

---

## Performance Optimization

### 1. Database Optimization

**Create indexes:**
```javascript
// On sessions collection
db.sessions.createIndex({ "user_id": 1 })
db.sessions.createIndex({ "created_at": -1 })

// On questions collection
db.questions.createIndex({ "session_id": 1 })

// On feedback collection
db.feedback.createIndex({ "session_id": 1 })
db.feedback.createIndex({ "answer_id": 1 })
```

**Use projections:**
```python
# Only fetch needed fields
db.sessions.find({}, {"_id": 1, "user_id": 1, "status": 1})
```

### 2. LLM Provider Optimization

**Ollama:**
- Use GPU acceleration (auto-detected)
- Faster models: mistral, neural-chat
- Reduce max_tokens for faster response

**Cloud Providers:**
- Use faster models (gpt-3.5 vs gpt-4)
- Implement response caching
- Batch requests when possible

### 3. API Optimization

**Caching:**
```python
from functools import lru_cache

@lru_cache(maxsize=128)
def get_session(session_id):
    # Cache session lookups
    pass
```

**Async Operations:**
```python
import asyncio
# Use async for concurrent requests
```

**Connection Pooling:**
- MongoDB connection pooling (automatic)
- HTTP connection reuse

### 4. Load Testing

```bash
# Using Apache Bench
ab -n 1000 -c 10 http://localhost:5000/api/v1/health

# Using wrk
wrk -t4 -c100 -d30s http://localhost:5000/api/v1/health
```

### 5. Gunicorn Workers

Production configuration:

```bash
# CPU-bound: (2 × CPU cores) + 1
# For 4-core machine: 9 workers
gunicorn -w 9 -b 0.0.0.0:5000 main:app

# With threading for I/O
gunicorn -w 4 --threads 2 -b 0.0.0.0:5000 main:app
```

---

## Complete Examples

### Example 1: Full Interview Workflow

```bash
#!/bin/bash

BASE_URL="http://localhost:5000/api/v1"

# 1. Create session
echo "Creating session..."
SESSION=$(curl -s -X POST $BASE_URL/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "alice",
    "job_title": "Senior Python Developer",
    "job_description": "Microservices, asyncio, FastAPI",
    "experience_level": "senior"
  }' | jq -r '.session_id')

echo "Session ID: $SESSION"

# 2. Generate 3 questions
for i in {1..3}; do
  echo "Generating question $i..."
  QUESTION=$(curl -s -X POST $BASE_URL/sessions/$SESSION/questions | jq -r '.question_id')
  echo "Question $i ID: $QUESTION"
  
  # 3. Submit answer
  echo "Submitting answer for question $i..."
  ANSWER=$(curl -s -X POST $BASE_URL/sessions/$SESSION/answers \
    -H "Content-Type: application/json" \
    -d '{
      "question_id": "'$QUESTION'",
      "answer_text": "Sample answer for question $i",
      "duration_seconds": '$((RANDOM % 300 + 60))'
    }' | jq -r '.answer_id')
  
  echo "Answer $i ID: $ANSWER"
  
  # 4. Get feedback
  echo "Getting feedback..."
  curl -s -X POST $BASE_URL/feedback \
    -H "Content-Type: application/json" \
    -d '{
      "session_id": "'$SESSION'",
      "question_id": "'$QUESTION'",
      "answer_id": "'$ANSWER'"
    }' | jq '.score'
done

# 5. Get summary
echo "Getting session summary..."
curl -s -X GET $BASE_URL/sessions/$SESSION/summary | jq '.'

# 6. End session
echo "Ending session..."
curl -s -X POST $BASE_URL/sessions/$SESSION/end | jq '.'
```

### Example 2: Python Client

```python
import requests
import json
from time import time

BASE_URL = "http://localhost:5000/api/v1"

class InterviewClient:
    def __init__(self, user_id, job_title):
        self.user_id = user_id
        self.job_title = job_title
        self.session_id = None
        self.responses = []
    
    def create_session(self):
        response = requests.post(
            f"{BASE_URL}/sessions",
            json={
                "user_id": self.user_id,
                "job_title": self.job_title,
                "experience_level": "mid"
            }
        )
        self.session_id = response.json()['session_id']
        print(f"Session created: {self.session_id}")
    
    def run_interview(self, num_questions=3):
        for i in range(num_questions):
            # Generate question
            q_response = requests.post(
                f"{BASE_URL}/sessions/{self.session_id}/questions"
            )
            question = q_response.json()
            print(f"\nQuestion {i+1}: {question['question_text']}")
            
            # Simulate answer (in real app, get from user)
            answer_text = f"This is my answer to question {i+1}"
            start_time = time()
            
            # Submit answer
            a_response = requests.post(
                f"{BASE_URL}/sessions/{self.session_id}/answers",
                json={
                    "question_id": question['question_id'],
                    "answer_text": answer_text,
                    "duration_seconds": int(time() - start_time)
                }
            )
            answer = a_response.json()
            
            # Get feedback
            f_response = requests.post(
                f"{BASE_URL}/feedback",
                json={
                    "session_id": self.session_id,
                    "question_id": question['question_id'],
                    "answer_id": answer['answer_id']
                }
            )
            feedback = f_response.json()
            
            print(f"Score: {feedback['score']}/10")
            print(f"Feedback: {feedback['feedback']}")
            self.responses.append(feedback)
    
    def get_summary(self):
        response = requests.get(
            f"{BASE_URL}/sessions/{self.session_id}/summary"
        )
        return response.json()
    
    def print_results(self):
        summary = self.get_summary()
        print("\n" + "="*50)
        print("INTERVIEW SUMMARY")
        print("="*50)
        print(f"Average Score: {summary['average_score']:.1f}/10")
        print(f"Highest: {summary['highest_score']}, Lowest: {summary['lowest_score']}")
        print(f"Strengths: {', '.join(summary['strengths'])}")
        print(f"Areas for improvement: {', '.join(summary['areas_for_improvement'])}")

# Run interview
if __name__ == "__main__":
    client = InterviewClient("bob", "Data Scientist")
    client.create_session()
    client.run_interview(num_questions=3)
    client.print_results()
```

### Example 3: Continuous Learning Pipeline

```python
import requests
import json
from datetime import datetime, timedelta

BASE_URL = "http://localhost:5000/api/v1"

class ContinuousLearning:
    def __init__(self, user_id):
        self.user_id = user_id
        self.history = []
    
    def weekly_practice(self, job_title, num_sessions=3):
        """Simulate weekly practice sessions"""
        for week in range(1, 5):  # 4 weeks
            print(f"\n{'='*50}")
            print(f"WEEK {week} - PRACTICE SESSIONS")
            print(f"{'='*50}")
            
            for session_num in range(1, num_sessions + 1):
                # Create session
                response = requests.post(
                    f"{BASE_URL}/sessions",
                    json={
                        "user_id": f"{self.user_id}_week{week}_s{session_num}",
                        "job_title": job_title,
                        "experience_level": "mid"
                    }
                )
                session_id = response.json()['session_id']
                
                scores = []
                for q in range(3):  # 3 questions per session
                    # Generate & answer question
                    q_resp = requests.post(
                        f"{BASE_URL}/sessions/{session_id}/questions"
                    )
                    question = q_resp.json()
                    
                    a_resp = requests.post(
                        f"{BASE_URL}/sessions/{session_id}/answers",
                        json={
                            "question_id": question['question_id'],
                            "answer_text": f"Answer to Q{q+1}",
                            "duration_seconds": 120
                        }
                    )
                    answer = a_resp.json()
                    
                    # Get feedback
                    f_resp = requests.post(
                        f"{BASE_URL}/feedback",
                        json={
                            "session_id": session_id,
                            "question_id": question['question_id'],
                            "answer_id": answer['answer_id']
                        }
                    )
                    feedback = f_resp.json()
                    scores.append(feedback['score'])
                
                avg = sum(scores) / len(scores)
                print(f"Session {session_num}: Avg Score = {avg:.1f}/10")
                self.history.append(avg)
            
            print(f"Week {week} Avg: {sum(self.history[-3:]) / 3:.1f}/10")
    
    def show_progress(self):
        """Show learning progress over time"""
        print("\n" + "="*50)
        print("LEARNING PROGRESS")
        print("="*50)
        for i, score in enumerate(self.history):
            print(f"Session {i+1}: {score:.1f}/10 {'📈' if i > 0 and score > self.history[i-1] else '📉' if i > 0 else ''}")
        
        overall_avg = sum(self.history) / len(self.history)
        print(f"\nOverall Average: {overall_avg:.1f}/10")

# Run continuous learning
if __name__ == "__main__":
    learner = ContinuousLearning("charlie")
    learner.weekly_practice("Software Engineer", num_sessions=3)
    learner.show_progress()
```

---

## File Reference

### Core Application Files

| File | Purpose | Lines |
|------|---------|-------|
| **main.py** | Entry point, starts Flask server | 20 |
| **config.py** | Configuration management, env loading | 80 |
| **requirements.txt** | Python dependencies list | 15 |
| **env.example** | Environment variables template | 25 |

### API Layer

| File | Purpose | Lines |
|------|---------|-------|
| **api/app.py** | Flask app factory, logging, CORS | 100 |
| **api/endpoints.py** | 13 REST API endpoints | 280 |

### Agent & Core Logic

| File | Purpose | Lines |
|------|---------|-------|
| **agent/core.py** | Interview orchestration, session management | 250 |

### Database & Models

| File | Purpose | Lines |
|------|---------|-------|
| **database/connection.py** | MongoDB singleton connection | 120 |
| **database/models.py** | Pydantic data models (6 models) | 200 |

### LLM Integration

| File | Purpose | Lines |
|------|---------|-------|
| **llm/base.py** | Abstract LLM provider interface | 60 |
| **llm/providers.py** | 4 LLM implementations + factory | 450 |

### Testing & Documentation

| File | Purpose | Type |
|------|---------|------|
| **test_client.py** | Complete test client workflow | Python |
| **Dockerfile** | Docker container image | Docker |
| **docker-compose.yml** | Multi-container setup | Docker |

### Documentation Files

| File | Purpose | Size |
|------|---------|------|
| **README.md** | Main documentation & quick start | ~2000 lines |
| **SETUP.md** | Installation & configuration guide | ~500 lines |
| **API_ENDPOINTS.md** | Complete API reference | ~1500 lines |
| **DEVELOPER.md** | Architecture & development guide | ~400 lines |
| **OLLAMA_GUIDE.md** | Complete Ollama setup guide | ~600 lines |
| **QUICK_REFERENCE.md** | One-page cheat sheet | ~300 lines |

### Configuration Files

| File | Purpose |
|------|---------|
| **.env** | Environment variables (user creates) |
| **.env.example** | Template for .env file |
| **.gitignore** | Git ignore patterns |
| **.dockerignore** | Docker ignore patterns |

---

## FAQ & Support

### Getting Started FAQs

**Q: What do I need to get started?**
A: Python 3.8+, MongoDB, and an LLM provider (free Ollama or cloud API key)

**Q: How long does setup take?**
A: 5-10 minutes with Ollama, 15 minutes with cloud provider

**Q: Can I use it offline?**
A: Yes, with Ollama! Cloud providers require internet

**Q: What if I don't have GPU?**
A: Works on CPU (slower). Ollama uses GPU if available

**Q: How much do LLM providers cost?**
A: Ollama is free. OpenAI/Anthropic/Gemini have free/paid tiers

---

### Usage FAQs

**Q: How many questions per session?**
A: Default 10, configurable in .env: MAX_QUESTIONS_PER_SESSION

**Q: How long should answers be?**
A: Any length, more detailed = better feedback

**Q: Can I use multiple LLM providers?**
A: Yes, switch in .env anytime without code changes

**Q: How are scores calculated?**
A: LLM evaluates 0-10 based on quality, completeness, accuracy

**Q: Can I get feedback without scores?**
A: Yes, score is included but focus on feedback text

---

### Technical FAQs

**Q: Which database is used?**
A: MongoDB (NoSQL, scalable)

**Q: Is there authentication?**
A: Not currently (add for production)

**Q: How do I scale this?**
A: Use MongoDB Atlas, cloud deployment, Gunicorn workers

**Q: Can I add more providers?**
A: Yes, implement LLMProvider interface

**Q: What's the API rate limit?**
A: No limit currently (add for production)

---

### Troubleshooting FAQs

**Q: API won't start - "Port in use"**
A: Change FLASK_PORT or kill process on port 5000

**Q: MongoDB connection fails**
A: Check mongod is running, verify MONGODB_URI in .env

**Q: LLM responses are slow**
A: Normal for CPU/local models. Try faster model or cloud provider

**Q: Getting JSON parse errors from LLM**
A: Happens occasionally with local models, retrying usually works

**Q: How do I see detailed logs?**
A: Check `logs/interview_agent.log` or set LOG_LEVEL=DEBUG

---

### Production FAQs

**Q: How do I deploy to production?**
A: Use Docker, Docker Compose, or cloud platform (AWS, Azure, GCP)

**Q: How do I add authentication?**
A: Implement JWT tokens or API key validation in endpoints

**Q: How do I monitor performance?**
A: Use logs, monitor database indexes, track API response times

**Q: How do I backup data?**
A: MongoDB Atlas automatic backups or manual mongodump

**Q: What's the maximum concurrent users?**
A: Depends on infrastructure, ~100 concurrent with standard setup

---

### Support Resources

- **Documentation**: All docs in project directory
- **Test Client**: Run `python test_client.py` to test features
- **Logs**: Check `logs/interview_agent.log` for detailed info
- **API Docs**: See API_ENDPOINTS.md for all endpoints
- **Code Comments**: All code has docstrings and comments

---

## Summary

This comprehensive documentation covers:

✅ **Project Overview** - What it is and goals  
✅ **Quick Start** - Get running in 5 minutes  
✅ **Complete Setup** - Step-by-step installation  
✅ **Configuration** - All environment variables explained  
✅ **Architecture** - System design and data flow  
✅ **Database** - Collections, indexes, queries  
✅ **API** - All 13 endpoints with examples  
✅ **LLM Providers** - 4 providers compared  
✅ **Development** - How to extend the system  
✅ **Deployment** - Docker and production setup  
✅ **Testing** - Multiple testing approaches  
✅ **Troubleshooting** - Common issues and solutions  
✅ **Examples** - Complete working code samples  
✅ **FAQs** - Answers to common questions  

### Next Steps

1. **Get Started**: Follow Quick Start section
2. **Explore**: Run test_client.py to see features
3. **Experiment**: Try different LLM providers
4. **Customize**: Add your own questions/logic
5. **Deploy**: Use Docker for production

### Key Features

- ✅ **4 LLM Providers** (Cloud + Local/Ollama)
- ✅ **13 REST API Endpoints** (fully documented)
- ✅ **Complete Test Client** (ready to use)
- ✅ **Production Ready** (Docker, logging, error handling)
- ✅ **Performance Analytics** (score tracking, progress)
- ✅ **Comprehensive Documentation** (this file!)

---

**Version:** 1.0  
**Status:** Production Ready ✅  
**Last Updated:** May 3, 2026

**For more information, see individual documentation files or explore the codebase!**
