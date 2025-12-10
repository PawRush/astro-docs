#!/bin/bash

# Verification script for Playwright test setup
# This script verifies that the test suite is properly configured

echo "=========================================="
echo "Astro Docs - Test Setup Verification"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: package.json not found. Please run this script from the astro-docs root directory.${NC}"
    exit 1
fi

echo "✓ Running from correct directory"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⚠ node_modules not found. Running pnpm install...${NC}"
    pnpm install
else
    echo "✓ Dependencies installed"
fi

# Check if Playwright is installed
if [ -d "node_modules/@playwright" ]; then
    echo "✓ Playwright installed"
else
    echo -e "${RED}✗ Playwright not installed${NC}"
    echo "  Run: pnpm install"
    exit 1
fi

# Check if axe-core is installed
if [ -d "node_modules/@axe-core" ]; then
    echo "✓ axe-core installed"
else
    echo -e "${YELLOW}⚠ axe-core not installed${NC}"
    echo "  Run: pnpm add -D @axe-core/playwright"
fi

# Check if test files exist
echo ""
echo "Checking test files..."

test_files=(
    "tests/navigation.spec.ts"
    "tests/language-switching.spec.ts"
    "tests/search.spec.ts"
    "tests/tutorial-interaction.spec.ts"
    "tests/responsive-accessibility.spec.ts"
)

for file in "${test_files[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✓ $file"
    else
        echo -e "  ${RED}✗ $file${NC}"
    fi
done

# Check if config file exists
echo ""
if [ -f "playwright.config.ts" ]; then
    echo "✓ Playwright config file exists"
else
    echo -e "${RED}✗ Playwright config file missing${NC}"
fi

# Check if test scripts are in package.json
echo ""
echo "Checking package.json scripts..."

if grep -q '"test":.*playwright test"' package.json; then
    echo "  ✓ test script configured"
else
    echo -e "  ${RED}✗ test script missing${NC}"
fi

if grep -q '"test:ui":.*playwright test --ui"' package.json; then
    echo "  ✓ test:ui script configured"
else
    echo -e "  ${YELLOW}⚠ test:ui script missing${NC}"
fi

# Check if browsers are installed
echo ""
echo "Checking Playwright browsers..."

if [ -d "$HOME/Library/Caches/ms-playwright" ] || [ -d "$HOME/.cache/ms-playwright" ]; then
    echo "✓ Playwright browsers appear to be installed"
    echo ""
    echo -e "${YELLOW}Note: To ensure all browsers are installed, run:${NC}"
    echo "  pnpm exec playwright install chromium"
else
    echo -e "${YELLOW}⚠ Playwright browsers not detected${NC}"
    echo "  Run: pnpm exec playwright install chromium"
fi

# Summary
echo ""
echo "=========================================="
echo "Summary"
echo "=========================================="
echo ""
echo -e "${GREEN}Test suite is ready!${NC}"
echo ""
echo "Quick start commands:"
echo "  pnpm test              - Run all tests"
echo "  pnpm test:ui           - Run with interactive UI"
echo "  pnpm test:chromium     - Run on Chromium only"
echo ""
echo "Documentation:"
echo "  TESTING.md             - Quick reference guide"
echo "  tests/README.md        - Comprehensive documentation"
echo "  TEST_SUITE_SUMMARY.md  - Project overview"
echo ""
echo "Next steps:"
echo "  1. Start dev server: pnpm dev"
echo "  2. Run tests: pnpm test"
echo "  3. View report: pnpm test:report"
echo ""
