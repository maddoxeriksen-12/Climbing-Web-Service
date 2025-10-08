# Verify Climbing Journal Branding

## Quick Verification Commands

Run these commands to verify the branding changes are present:

```bash
# 1. Make sure you're on development branch
git branch

# 2. Pull latest changes
git pull origin development

# 3. Verify the files have been updated
echo "=== Checking SiteHeader.tsx for Mountain icon and new tab names ==="
grep -n "MountainIcon" lightrag_webui/src/features/SiteHeader.tsx
grep -n "Journal\|Insights\|Chat" lightrag_webui/src/features/SiteHeader.tsx

echo ""
echo "=== Checking LoginPage.tsx for Mountain icon ==="
grep -n "MountainIcon" lightrag_webui/src/features/LoginPage.tsx
grep -n "Climbing Journal" lightrag_webui/src/features/LoginPage.tsx

echo ""
echo "=== Checking constants.ts exists ==="
cat lightrag_webui/src/lib/constants.ts | head -10

echo ""
echo "=== Checking index.html title ==="
grep "title" lightrag_webui/index.html
```

## Expected Output

You should see:
- ✅ `MountainIcon` imported in SiteHeader.tsx and LoginPage.tsx
- ✅ Navigation tabs showing "Journal", "Insights", "Chat"
- ✅ `SiteInfo.name = 'Climbing Journal'` in constants.ts
- ✅ `<title>Climbing Journal</title>` in index.html

## Rebuild Frontend

After verifying files, rebuild the frontend:

```bash
cd lightrag_webui

# Clear any cached builds
rm -rf dist/ node_modules/.vite

# Install dependencies (if not already done)
npm install
# OR
bun install

# Build for production
npm run build
# OR
bun run build

# Check the built files
ls -la dist/
```

## Clear Browser Cache

If you still see old branding:

1. **Hard Refresh**:
   - Mac: `Cmd + Shift + R`
   - Windows/Linux: `Ctrl + Shift + R`

2. **Clear Site Data**:
   - Chrome DevTools → Application → Clear Site Data
   - Or use Incognito/Private browsing

## What Changed

### Files Modified:
1. `lightrag_webui/index.html` - Title changed to "Climbing Journal"
2. `lightrag_webui/src/App.tsx` - Mountain icon in loading screen
3. `lightrag_webui/src/features/LoginPage.tsx` - Mountain icon and climbing messaging
4. `lightrag_webui/src/features/SiteHeader.tsx` - Mountain icon and tab labels

### Files Created:
1. `lightrag_webui/src/lib/constants.ts` - Branding constants
2. `lightrag_webui/src/lib/utils.ts` - Utility functions

### Commit Hash:
- Latest: `e05580c` - "Merge main into development with climbing journal branding"
- Original: `e42cd8f` - "Refactor frontend: Transform LightRAG to Climbing Journal branding"

## Troubleshooting

### Issue: Still seeing "LightRAG" branding

**Solution 1** - Verify you're on the right branch:
```bash
git branch
# Should show: * development

git log --oneline -3
# Should show e05580c as latest commit
```

**Solution 2** - Force clean rebuild:
```bash
cd lightrag_webui
rm -rf dist/ node_modules/ .vite/
npm install
npm run build
```

**Solution 3** - Check if backend is serving old cached files:
```bash
# Restart the backend server
# It should pick up the new dist/ folder
```

### Issue: Import errors about '@/lib/constants'

This means the lib directory wasn't created. Run:
```bash
ls -la lightrag_webui/src/lib/
# Should show constants.ts and utils.ts

# If missing, pull again:
git checkout development
git pull origin development --force
```

### Issue: Build fails

Check the error message. Common issues:
- **"Cannot find module"** - Run `npm install`
- **TypeScript errors** - The code should compile, check for merge conflicts
- **Permission errors** - Run `sudo npm cache clean --force` then `npm install`
