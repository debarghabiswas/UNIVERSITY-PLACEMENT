#!/usr/bin/env bash
# BwuCarrerHub Pre-Flight Checklist
# Run this to verify everything is ready before starting the project

echo ""
echo "======================================"
echo "  BwuCarrerHub Pre-Flight Checklist"
echo "======================================"
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

checks_passed=0
checks_failed=0

# Function to check command availability
check_command() {
    local cmd=$1
    local name=$2
    
    if command -v $cmd &> /dev/null; then
        echo -e "${GREEN}✓${NC} $name is installed"
        ((checks_passed++))
    else
        echo -e "${RED}✗${NC} $name is NOT installed"
        ((checks_failed++))
    fi
}

# Function to check file existence
check_file() {
    local file=$1
    local name=$2
    
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC} $name exists"
        ((checks_passed++))
    else
        echo -e "${RED}✗${NC} $name is MISSING"
        ((checks_failed++))
    fi
}

# Function to check directory existence
check_dir() {
    local dir=$1
    local name=$2
    
    if [ -d "$dir" ]; then
        echo -e "${GREEN}✓${NC} $dir is ready"
        ((checks_passed++))
    else
        echo -e "${RED}✗${NC} $dir is MISSING"
        ((checks_failed++))
    fi
}

echo "1️⃣  Checking Required Tools..."
echo "================================"
check_command "node" "Node.js"
check_command "pnpm" "pnpm"
check_command "mongosh" "MongoDB Shell"
echo ""

echo "2️⃣  Checking MongoDB..."
echo "================================"
if command -v mongosh &> /dev/null; then
    if mongosh --eval "db.runCommand('ping')" &>/dev/null; then
        echo -e "${GREEN}✓${NC} MongoDB is running"
        ((checks_passed++))
    else
        echo -e "${YELLOW}⚠${NC} MongoDB may not be running"
        echo "   Start with: mongod --dbpath 'C:\data\db'"
        ((checks_failed++))
    fi
else
    echo -e "${RED}✗${NC} MongoDB not found"
    ((checks_failed++))
fi
echo ""

echo "3️⃣  Checking Project Structure..."
echo "================================"
check_dir "app-server" "Backend folder"
check_dir "careersathi-spark" "Frontend folder"
check_file "app-server/.env" "Backend .env"
check_file "careersathi-spark/.env" "Frontend .env"
echo ""

echo "4️⃣  Checking Dependencies..."
echo "================================"
if [ -d "app-server/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Backend dependencies installed"
    ((checks_passed++))
else
    echo -e "${YELLOW}⚠${NC} Backend dependencies not installed"
    echo "   Run: cd app-server && pnpm install"
    ((checks_failed++))
fi

if [ -d "careersathi-spark/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Frontend dependencies installed"
    ((checks_passed++))
else
    echo -e "${YELLOW}⚠${NC} Frontend dependencies not installed"
    echo "   Run: cd careersathi-spark && pnpm install"
    ((checks_failed++))
fi
echo ""

echo "5️⃣  Checking Environment Variables..."
echo "================================"
# Check backend .env
if grep -q "mongodb://localhost:27017" app-server/.env; then
    echo -e "${GREEN}✓${NC} Backend MongoDB: Local"
    ((checks_passed++))
else
    echo -e "${RED}✗${NC} Backend MongoDB not configured for local"
    ((checks_failed++))
fi

# Check frontend .env
if grep -q "http://localhost:5000" careersathi-spark/.env; then
    echo -e "${GREEN}✓${NC} Frontend API URL: Correct"
    ((checks_passed++))
else
    echo -e "${RED}✗${NC} Frontend API URL not configured"
    ((checks_failed++))
fi
echo ""

echo "6️⃣  Checking Ports..."
echo "================================"
if ! netstat -ano | grep -q :5000; then
    echo -e "${GREEN}✓${NC} Port 5000 is available"
    ((checks_passed++))
else
    echo -e "${YELLOW}⚠${NC} Port 5000 might be in use"
    ((checks_failed++))
fi

if ! netstat -ano | grep -q :5173; then
    echo -e "${GREEN}✓${NC} Port 5173 is available"
    ((checks_passed++))
else
    echo -e "${YELLOW}⚠${NC} Port 5173 might be in use"
    ((checks_failed++))
fi
if ! netstat -ano | grep -q :27017; then
    echo -e "${YELLOW}⚠${NC} Port 27017 (MongoDB) might not be running"
    ((checks_failed++))
else
    echo -e "${GREEN}✓${NC} Port 27017 (MongoDB) is listening"
    ((checks_passed++))
fi
echo ""

echo "======================================"
echo "  📊 Summary"
echo "======================================"
echo -e "${GREEN}Passed: $checks_passed${NC}"
echo -e "${RED}Failed: $checks_failed${NC}"
echo ""

if [ $checks_failed -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed! You're ready to start.${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Run: START_PROJECT.bat (or START_PROJECT.ps1)"
    echo "2. Or manually:"
    echo "   - Terminal 1: cd app-server && pnpm dev"
    echo "   - Terminal 2: cd careersathi-spark && pnpm dev"
    exit 0
else
    echo -e "${YELLOW}⚠ Some checks failed. Please fix the issues above.${NC}"
    exit 1
fi
