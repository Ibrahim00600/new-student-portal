#!/bin/bash

# PWA Testing Script
# Run this script to verify PWA implementation

echo "================================"
echo "PWA Implementation Test Script"
echo "================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if files exist
echo "Checking required files..."
echo ""

check_file() {
  if [ -f "$1" ]; then
    echo -e "${GREEN}✓${NC} $1"
    return 0
  else
    echo -e "${RED}✗${NC} $1 - NOT FOUND"
    return 1
  fi
}

# Check all required files
FILES=(
  "public/service-worker.js"
  "public/manifest.json"
  "public/logo.png"
  "public/logo192.png"
  "public/logo512.png"
  "src/app/offline/page.tsx"
  "src/lib/pwa/register-sw.ts"
  "src/lib/pwa/index.ts"
  "src/components/pwa/service-worker-provider.tsx"
  "next.config.ts"
)

all_files_exist=true
for file in "${FILES[@]}"; do
  if ! check_file "$file"; then
    all_files_exist=false
  fi
done

echo ""

if [ "$all_files_exist" = true ]; then
  echo -e "${GREEN}✓ All required files exist!${NC}"
else
  echo -e "${RED}✗ Some files are missing!${NC}"
  exit 1
fi

echo ""
echo "================================"
echo "File Statistics"
echo "================================"
echo ""

# Count lines
echo "Service Worker: $(wc -l < public/service-worker.js) lines"
echo "Offline Page: $(wc -l < src/app/offline/page.tsx) lines"
echo "Registration Utility: $(wc -l < src/lib/pwa/register-sw.ts) lines"
echo "Provider Component: $(wc -l < src/components/pwa/service-worker-provider.tsx) lines"

echo ""
echo "================================"
echo "Manifest Validation"
echo "================================"
echo ""

# Check if manifest is valid JSON
if command -v jq &> /dev/null; then
  if jq empty public/manifest.json 2>/dev/null; then
    echo -e "${GREEN}✓${NC} Manifest is valid JSON"
    echo ""
    echo "Manifest details:"
    echo "  Name: $(jq -r '.name' public/manifest.json)"
    echo "  Short Name: $(jq -r '.short_name' public/manifest.json)"
    echo "  Start URL: $(jq -r '.start_url' public/manifest.json)"
    echo "  Display: $(jq -r '.display' public/manifest.json)"
    echo "  Theme Color: $(jq -r '.theme_color' public/manifest.json)"
    echo "  Icons: $(jq '.icons | length' public/manifest.json)"
    echo "  Shortcuts: $(jq '.shortcuts | length' public/manifest.json)"
  else
    echo -e "${RED}✗${NC} Manifest JSON is invalid"
  fi
else
  echo -e "${YELLOW}⚠${NC} jq not installed, skipping manifest validation"
fi

echo ""
echo "================================"
echo "Next Steps"
echo "================================"
echo ""
echo "1. Build the application:"
echo "   npm run build"
echo ""
echo "2. Start production server:"
echo "   npm run start"
echo ""
echo "3. Open browser:"
echo "   http://localhost:3000"
echo ""
echo "4. Open Chrome DevTools (F12):"
echo "   - Go to Application tab"
echo "   - Check Service Workers section"
echo "   - Check Manifest section"
echo "   - Check Cache Storage"
echo ""
echo "5. Test offline:"
echo "   - Navigate around the app"
echo "   - Open DevTools > Network tab"
echo "   - Check 'Offline' checkbox"
echo "   - Navigate to see offline page"
echo ""
echo "6. Test install:"
echo "   - Look for install button in address bar"
echo "   - Or check Application > Manifest > Install"
echo ""
echo "================================"
echo "Documentation"
echo "================================"
echo ""
echo "- Detailed docs: PWA_IMPLEMENTATION.md"
echo "- Quick start: PWA_QUICK_START.md"
echo ""
echo -e "${GREEN}PWA implementation verification complete!${NC}"
echo ""
