# VoiceLedger Solana - Web Deployment Guide

Deploy your VoiceLedger web version to Vercel in 5 minutes for hackathon visibility and testing.

---

## 🚀 Option 1: Deploy to Vercel (Recommended - Free & Easy)

### Step 1: Push to GitHub

```bash
# Initialize git (if not already done)
cd /home/ubuntu/voice-ledger-solana
git init
git add .
git commit -m "Initial commit: VoiceLedger Solana dApp"

# Create repository on GitHub
# Visit https://github.com/new
# Create repo: voice-ledger-solana (public)

# Add remote and push
git remote add origin https://github.com/YOUR_USERNAME/voice-ledger-solana.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Vercel

**Option A: Via Vercel CLI**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts:
# - Link to GitHub? Yes
# - Deploy existing project? Yes
# - Which project? voice-ledger-solana
# - Environment variables? Add ELEVENLABS_API_KEY

# Your app will be live at: https://voice-ledger-solana.vercel.app
```

**Option B: Via Vercel Web UI**
1. Visit https://vercel.com
2. Sign in with GitHub
3. Click "New Project"
4. Select your `voice-ledger-solana` repository
5. Configure:
   - **Framework**: Expo
   - **Build Command**: `pnpm build`
   - **Output Directory**: `dist`
   - **Environment Variables**: 
     - `ELEVENLABS_API_KEY`: [your key]
6. Click "Deploy"

### Step 3: Configure Environment Variables

In Vercel dashboard:
1. Go to Project Settings → Environment Variables
2. Add:
   - `ELEVENLABS_API_KEY`: Your ElevenLabs API key
   - `SOLANA_RPC_URL`: `https://api.devnet.solana.com`
   - `SOLANA_NETWORK`: `devnet`

---

## 🌐 Option 2: Deploy to Netlify (Alternative)

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build the project
pnpm build

# Deploy
netlify deploy --prod --dir=dist

# Your app will be live at: https://voice-ledger-solana.netlify.app
```

---

## 🐳 Option 3: Docker Deployment (Advanced)

### Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package.json pnpm-lock.yaml ./
RUN npm i -g pnpm && pnpm install

# Build
COPY . .
RUN pnpm build

# Serve
EXPOSE 8081
CMD ["pnpm", "start"]
```

### Build and Run

```bash
# Build image
docker build -t voice-ledger-solana .

# Run container
docker run -p 8081:8081 \
  -e ELEVENLABS_API_KEY=your_key \
  -e SOLANA_RPC_URL=https://api.devnet.solana.com \
  voice-ledger-solana

# Access at http://localhost:8081
```

---

## 📱 Build for Mobile

### Android APK

```bash
# Build APK
eas build --platform android --local

# Output: app-release.apk
# Share via: https://appetize.io or email
```

### iOS IPA

```bash
# Build IPA
eas build --platform ios --local

# Output: app.ipa
# Requires Apple Developer account
```

---

## ✅ Pre-Deployment Checklist

Before going live:

- [ ] All environment variables set
- [ ] README updated with live URL
- [ ] Demo video uploaded
- [ ] GitHub repo is public
- [ ] License file added (MIT/Apache)
- [ ] No console errors in dev
- [ ] Tested on mobile and web
- [ ] Devnet wallet has test SOL
- [ ] ElevenLabs API key valid

---

## 🔗 Live URLs

After deployment, update these links:

| Resource | URL |
|----------|-----|
| **Web App** | https://voice-ledger-solana.vercel.app |
| **GitHub** | https://github.com/YOUR_USERNAME/voice-ledger-solana |
| **Demo Video** | https://youtube.com/watch?v=... |
| **Documentation** | https://github.com/YOUR_USERNAME/voice-ledger-solana/blob/main/README.md |

---

## 🧪 Testing After Deployment

1. **Test Web Version**
   ```bash
   # Visit live URL
   # Test voice recording
   # Connect wallet
   # Generate statement
   ```

2. **Test Mobile (Expo Go)**
   ```bash
   # Scan QR code from dev server
   # Or use: npx expo start --qr-code
   ```

3. **Test Devnet Integration**
   - Connect Phantom wallet
   - Verify wallet balance shows
   - Record transaction
   - Check Solana Explorer for tx hash

---

## 🚨 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Build failed" | Check Node version (18+), run `pnpm install` |
| "API key error" | Verify `ELEVENLABS_API_KEY` in env vars |
| "Wallet not connecting" | Ensure Phantom is on Devnet |
| "Slow loading" | Check network tab, verify Solana RPC is responding |
| "Blank page" | Check browser console for errors |

---

## 📊 Deployment Comparison

| Platform | Cost | Setup Time | Features |
|----------|------|-----------|----------|
| **Vercel** | Free | 5 min | Auto-deploy from GitHub, edge functions |
| **Netlify** | Free | 5 min | Forms, serverless functions |
| **Docker** | $5-20/mo | 15 min | Full control, self-hosted |
| **AWS** | $5-50/mo | 30 min | Scalable, complex setup |

**Recommendation**: Use **Vercel** for fastest setup and best GitHub integration.

---

## 🔐 Security Notes

- Never commit `.env` files to GitHub
- Use Vercel/Netlify environment variables
- Private keys handled by Phantom wallet (not stored locally)
- API keys rotated regularly
- Use HTTPS only (automatic on Vercel/Netlify)

---

## 📈 Performance Optimization

After deployment, optimize for speed:

```bash
# Analyze bundle size
pnpm build --analyze

# Optimize images
npx imagemin assets/images/* --out-dir=assets/images

# Enable caching in vercel.json
```

### vercel.json Configuration

```json
{
  "buildCommand": "pnpm build",
  "outputDirectory": "dist",
  "env": {
    "ELEVENLABS_API_KEY": "@elevenlabs_api_key",
    "SOLANA_RPC_URL": "https://api.devnet.solana.com"
  },
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

---

## 🎯 Next Steps

1. ✅ Deploy to Vercel
2. ✅ Update README with live URL
3. ✅ Share link in hackathon submission
4. ✅ Test with judges
5. ✅ Monitor for errors in Vercel dashboard

---

**Your app is now live and ready for the hackathon! 🎉**
