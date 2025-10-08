# Building and Deploying the Frontend

## The Problem

The frontend source code has been updated with Climbing Journal branding, but Render is serving **old built files** from `lightrag/api/webui/`.

The build process needs to:
1. Compile the React/TypeScript source code in `lightrag_webui/src/`
2. Copy the compiled files to `lightrag/api/webui/`
3. Commit and push these built files to git

## Quick Fix: Build the Frontend

### Option 1: Local Build (Recommended)

```bash
# Navigate to the webui directory
cd lightrag_webui

# Install dependencies (first time only)
npm install
# OR if you have bun
bun install

# Build the production bundle
npm run build-no-bun
# OR with bun
bun run build

# The dist/ folder now contains the built files

# Copy built files to the API webui directory
rm -rf ../lightrag/api/webui/*
cp -r dist/* ../lightrag/api/webui/

# Verify the title changed
grep "Climbing Journal" ../lightrag/api/webui/index.html
# Should output: <title>Climbing Journal</title>

# Go back to root and commit
cd ..
git add lightrag/api/webui/
git commit -m "Build frontend with Climbing Journal branding"
git push origin development
```

### Option 2: Use a Clean Environment

If you're having npm cache issues:

```bash
# Clear npm cache (might need sudo)
npm cache clean --force

# Or use a different package manager
# Install bun: https://bun.sh
curl -fsSL https://bun.sh/install | bash

# Then try building
cd lightrag_webui
bun install
bun run build
```

### Option 3: Build in Docker

```bash
# Use the project's Dockerfile to build
docker build -t climbing-journal-builder .
docker run --rm -v $(pwd)/lightrag/api/webui:/output climbing-journal-builder
```

## What Gets Built

The build process:
1. **Compiles TypeScript** → JavaScript
2. **Bundles React components** → Optimized JS chunks
3. **Processes CSS** → Minified stylesheets
4. **Optimizes assets** → Compressed images/fonts
5. **Generates** `dist/index.html` with references to all assets

Files generated in `dist/`:
```
dist/
├── index.html          ← Main HTML (title should be "Climbing Journal")
├── favicon.png
├── logo.svg
└── assets/
    ├── index-*.js      ← Main JavaScript bundle
    ├── index-*.css     ← Compiled styles
    ├── feature-*.js    ← Code-split chunks
    └── *.woff2         ← Font files
```

## Verifying the Build

After building, check:

```bash
# 1. Title should be "Climbing Journal"
grep "<title>" lightrag/api/webui/index.html

# 2. Check asset hashes changed (old vs new)
ls lightrag/api/webui/assets/index-*.js
# Old: index-ChHCiuyG.js
# New: Should be different hash

# 3. Look for our constants file in the bundle
grep -r "Climbing Journal" lightrag/api/webui/assets/
# Should find references in the JS bundles
```

## Automated Build (Future Enhancement)

To automate this, we can add a GitHub Action:

**.github/workflows/build-frontend.yml**
```yaml
name: Build Frontend
on:
  push:
    branches: [development, main]
    paths:
      - 'lightrag_webui/**'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install and Build
        working-directory: ./lightrag_webui
        run: |
          npm install
          npm run build-no-bun

      - name: Copy to API webui
        run: |
          rm -rf lightrag/api/webui/*
          cp -r lightrag_webui/dist/* lightrag/api/webui/

      - name: Commit built files
        run: |
          git config user.name github-actions
          git config user.email github-actions@github.com
          git add lightrag/api/webui/
          git diff --staged --quiet || git commit -m "Auto-build: Update webui dist files"
          git push
```

## Troubleshooting

### Issue: "bunx: command not found"

**Solution**: Use the npm fallback commands:
```bash
npm run build-no-bun
npm run dev-no-bun
npm run preview-no-bun
```

### Issue: npm permission errors

**Solution 1** - Clear cache with sudo:
```bash
sudo npm cache clean --force
npm install
```

**Solution 2** - Use a different directory:
```bash
export npm_config_cache=~/.npm-temp
npm install
```

**Solution 3** - Use bun instead:
```bash
curl -fsSL https://bun.sh/install | bash
bun install
bun run build
```

### Issue: Build succeeds but changes not visible on Render

**Possible causes:**
1. Built files not committed to git
2. Render needs manual redeploy trigger
3. Browser cache not cleared

**Solutions:**
```bash
# 1. Verify built files are committed
git log --stat -1 | grep "lightrag/api/webui"

# 2. Trigger manual redeploy in Render dashboard

# 3. Clear browser cache (Cmd+Shift+R / Ctrl+Shift+R)
```

## Current Status

❌ **Not Built Yet** - The source code has the branding changes, but the built files in `lightrag/api/webui/` are still from the old version.

📝 **Action Required**: Follow Option 1 above to build and commit the files.

✅ **Once Built**: Render will automatically pick up the new files on next deployment.
