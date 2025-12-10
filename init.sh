#!/bin/bash

# ============================================================================
# PhotoSnap MVP - Environment Setup Script
# ============================================================================
# This script sets up and runs the development environment for PhotoSnap,
# a minimal Instagram-style photo sharing application.
# ============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "=============================================="
echo "  PhotoSnap MVP - Development Setup"
echo "=============================================="
echo -e "${NC}"

# Check for required tools
echo -e "${YELLOW}Checking prerequisites...${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}Error: Node.js is not installed.${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}Error: Node.js 18+ is required. Current version: $(node -v)${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node -v)${NC}"

# Check npm or pnpm
if command -v pnpm &> /dev/null; then
    PKG_MANAGER="pnpm"
    echo -e "${GREEN}✓ pnpm $(pnpm -v)${NC}"
elif command -v npm &> /dev/null; then
    PKG_MANAGER="npm"
    echo -e "${GREEN}✓ npm $(npm -v)${NC}"
else
    echo -e "${RED}Error: npm or pnpm is required.${NC}"
    exit 1
fi

# Navigate to project directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Check if package.json exists (project initialized)
if [ ! -f "package.json" ]; then
    echo -e "${YELLOW}Initializing Next.js project...${NC}"

    # Create Next.js app with TypeScript and Tailwind
    npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-$PKG_MANAGER --yes

    echo -e "${GREEN}✓ Next.js project created${NC}"
fi

# Install dependencies
echo -e "${YELLOW}Installing dependencies...${NC}"
$PKG_MANAGER install

# Install additional required packages
echo -e "${YELLOW}Installing PhotoSnap dependencies...${NC}"

# Core dependencies
$PKG_MANAGER add next-auth@beta drizzle-orm better-sqlite3 @libsql/client bcryptjs uploadthing @uploadthing/react date-fns lucide-react

# Dev dependencies
$PKG_MANAGER add -D drizzle-kit @types/better-sqlite3 @types/bcryptjs

echo -e "${GREEN}✓ Dependencies installed${NC}"

# Initialize shadcn/ui if not already done
if [ ! -f "components.json" ]; then
    echo -e "${YELLOW}Initializing shadcn/ui...${NC}"
    npx shadcn@latest init -y -d

    # Add required components
    echo -e "${YELLOW}Adding shadcn/ui components...${NC}"
    npx shadcn@latest add button card input avatar skeleton -y

    echo -e "${GREEN}✓ shadcn/ui initialized${NC}"
fi

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}Creating .env file...${NC}"
    cat > .env << 'EOF'
# Auth.js Configuration
NEXTAUTH_SECRET=your-super-secret-key-change-in-production
NEXTAUTH_URL=http://localhost:3000

# Database (SQLite for local development)
DATABASE_URL=file:./local.db

# Turso (for production - optional)
# TURSO_DATABASE_URL=libsql://your-database.turso.io
# TURSO_AUTH_TOKEN=your-turso-auth-token

# Uploadthing Configuration
UPLOADTHING_SECRET=your-uploadthing-secret
UPLOADTHING_APP_ID=your-uploadthing-app-id
EOF
    echo -e "${GREEN}✓ .env file created${NC}"
    echo -e "${YELLOW}⚠ Please update .env with your actual credentials!${NC}"
fi

# Create database directory if needed
mkdir -p ./drizzle

# Generate a random NEXTAUTH_SECRET if using default
if grep -q "your-super-secret-key-change-in-production" .env 2>/dev/null; then
    NEW_SECRET=$(openssl rand -base64 32 2>/dev/null || node -e "console.log(require('crypto').randomBytes(32).toString('base64'))")
    if [ -n "$NEW_SECRET" ]; then
        sed -i.bak "s/your-super-secret-key-change-in-production/$NEW_SECRET/" .env
        rm -f .env.bak
        echo -e "${GREEN}✓ Generated random NEXTAUTH_SECRET${NC}"
    fi
fi

# Run database migrations if schema exists
if [ -f "src/db/schema.ts" ] || [ -f "db/schema.ts" ]; then
    echo -e "${YELLOW}Running database migrations...${NC}"
    npx drizzle-kit push 2>/dev/null || echo -e "${YELLOW}⚠ Database migration skipped (run manually if needed)${NC}"
fi

echo ""
echo -e "${GREEN}=============================================="
echo "  Setup Complete!"
echo "==============================================${NC}"
echo ""
echo -e "${BLUE}To start the development server:${NC}"
echo "  $PKG_MANAGER run dev"
echo ""
echo -e "${BLUE}The app will be available at:${NC}"
echo "  http://localhost:3000"
echo ""
echo -e "${YELLOW}Important next steps:${NC}"
echo "  1. Update .env with your Uploadthing credentials"
echo "  2. Run 'npx drizzle-kit push' after creating schema"
echo "  3. Visit http://localhost:3000 to see the app"
echo ""

# Optionally start the dev server
if [ "$1" == "--start" ] || [ "$1" == "-s" ]; then
    echo -e "${YELLOW}Starting development server...${NC}"
    $PKG_MANAGER run dev
fi
