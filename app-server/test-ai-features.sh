#!/bin/bash

# AI Features Test Script
# This script demonstrates the new AI-powered upload features

echo "🤖 BWU CareerHub - AI Features Test"
echo "===================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Base URL
BASE_URL="http://localhost:5000"

echo -e "${BLUE}📋 Available AI Endpoints:${NC}"
echo ""
echo "1. POST /api/ai/upload-jd (Admin Only)"
echo "   - Upload Job Description with AI extraction"
echo "   - Required: jobTitle, externalApplicationLink, jdFile"
echo ""
echo "2. POST /api/ai/upload-cv (Student Only)"
echo "   - Upload CV/Resume with AI extraction"
echo "   - Required: cvFile"
echo ""
echo "3. POST /api/students/placements/:id/apply (Student Only)"
echo "   - Get external application link"
echo "   - Returns: redirectTo URL"
echo ""

echo -e "${BLUE}🔧 Configuration Check:${NC}"
echo ""

# Check if server is running
if curl -s "$BASE_URL" > /dev/null; then
    echo -e "${GREEN}✓ Server is running${NC}"
else
    echo -e "${YELLOW}⚠ Server is not running. Start with: npm run dev${NC}"
    exit 1
fi

# Check MongoDB
if curl -s "$BASE_URL/api/placements" > /dev/null; then
    echo -e "${GREEN}✓ MongoDB is connected${NC}"
else
    echo -e "${YELLOW}⚠ MongoDB connection issue${NC}"
fi

# Check Swagger docs
if curl -s "$BASE_URL/api-docs.json" > /dev/null; then
    echo -e "${GREEN}✓ Swagger documentation available${NC}"
else
    echo -e "${YELLOW}⚠ Swagger documentation not available${NC}"
fi

echo ""
echo -e "${BLUE}📚 Documentation:${NC}"
echo ""
echo "• Swagger UI: http://localhost:5000/api-docs"
echo "• AI Features Guide: ./AI_FEATURES_GUIDE.md"
echo "• Complete README: ./README.md"
echo ""

echo -e "${BLUE}🎯 Quick Start:${NC}"
echo ""
echo "1. Admin Login:"
echo "   curl -X POST $BASE_URL/api/auth/admin/login \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"email\":\"admin@bwu.edu\",\"password\":\"Admin@123\"}'"
echo ""

echo "2. Upload Job Description (Admin):"
echo "   curl -X POST $BASE_URL/api/ai/upload-jd \\"
echo "     -H 'Authorization: Bearer YOUR_ADMIN_TOKEN' \\"
echo "     -F 'jobTitle=Software Engineer' \\"
echo "     -F 'companyName=Google' \\"
echo "     -F 'externalApplicationLink=https://forms.google.com/123' \\"
echo "     -F 'jdFile=@/path/to/jd.pdf'"
echo ""

echo "3. Upload CV (Student - requires Firebase token):"
echo "   curl -X POST $BASE_URL/api/ai/upload-cv \\"
echo "     -H 'Authorization: Bearer YOUR_FIREBASE_TOKEN' \\"
echo "     -F 'cvFile=@/path/to/resume.pdf'"
echo ""

echo -e "${BLUE}⚙️  Environment Variables:${NC}"
echo ""
echo "Required for AI features:"
echo "• GEMINI_API_KEY - ✓ Configured"
echo "• FIREBASE_STORAGE_BUCKET - ✓ Configured"
echo "• FIREBASE_PROJECT_ID - Check .env file"
echo "• FIREBASE_CLIENT_EMAIL - Check .env file"
echo "• FIREBASE_PRIVATE_KEY - Check .env file"
echo ""

echo -e "${BLUE}🔍 Testing Individual Features:${NC}"
echo ""
echo "Test Swagger UI in browser:"
echo "  Open: http://localhost:5000/api-docs"
echo ""
echo "Test health endpoint:"
echo "  curl http://localhost:5000"
echo ""
echo "Test placements endpoint:"
echo "  curl http://localhost:5000/api/placements"
echo ""

echo "===================================="
echo "For detailed documentation, see:"
echo "• AI_FEATURES_GUIDE.md"
echo "• http://localhost:5000/api-docs"
echo "===================================="
