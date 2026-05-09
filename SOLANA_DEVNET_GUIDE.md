# VoiceLedger Solana - Devnet Deployment & Setup Guide

This guide provides step-by-step instructions to deploy and run VoiceLedger on Solana devnet.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Devnet Setup](#devnet-setup)
3. [Wallet Configuration](#wallet-configuration)
4. [ElevenLabs API Setup](#elevenlabs-api-setup)
5. [Running the App](#running-the-app)
6. [Testing on Devnet](#testing-on-devnet)
7. [Troubleshooting](#troubleshooting)
8. [Mainnet Deployment Roadmap](#mainnet-deployment-roadmap)

---

## Prerequisites

Before you begin, ensure you have:

- **Node.js 18+** and **pnpm** installed
- **Expo CLI** installed globally: `npm install -g expo-cli`
- **Phantom Wallet** or **Solflare** browser extension/mobile app
- **ElevenLabs API Key** (free tier available at https://elevenlabs.io)
- **iOS/Android device** or emulator for testing

### Install Required Tools

```bash
# Install Solana CLI (optional, for advanced debugging)
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"

# Verify installation
solana --version
```

---

## Devnet Setup

### 1. Configure Devnet RPC Endpoint

The app uses the official Solana devnet RPC endpoint by default:

```
https://api.devnet.solana.com
```

You can also use alternative RPC providers:

- **QuickNode**: https://quicknode.com (free tier available)
- **Alchemy**: https://alchemy.com (free tier available)
- **Helius**: https://helius.dev (free tier available)

### 2. Environment Configuration

Create a `.env.local` file in the project root:

```bash
# .env.local

# Solana Configuration
VITE_SOLANA_CLUSTER=devnet
VITE_SOLANA_RPC_URL=https://api.devnet.solana.com

# ElevenLabs Configuration
VITE_ELEVENLABS_API_KEY=your_api_key_here

# App Configuration
VITE_APP_TITLE=VoiceLedger
VITE_APP_LOGO=https://your-logo-url.com/logo.png
```

### 3. Load Environment Variables

The app automatically loads environment variables from `.env.local`. You can verify they're loaded by checking the app settings screen.

---

## Wallet Configuration

### 1. Install Phantom Wallet

**For Mobile (iOS/Android):**
- Download Phantom from App Store or Google Play
- Create a new wallet or import existing one
- **Switch to Devnet**: Settings → Network → Devnet

**For Browser:**
- Install Phantom extension: https://phantom.app
- Create a new wallet or import existing one
- **Switch to Devnet**: Click network selector → Devnet

### 2. Get Test SOL (Devnet Faucet)

Devnet SOL is free and only works on devnet. Get test SOL from:

**Option A: Using Phantom Wallet**
1. Open Phantom → Settings → Devnet
2. Click "Request Airdrop" (if available)
3. Receive 2 SOL instantly

**Option B: Using Solana CLI**
```bash
# Set cluster to devnet
solana config set --url devnet

# Request airdrop (2 SOL)
solana airdrop 2
```

**Option C: Using Web Faucet**
1. Visit: https://faucet.solana.com
2. Enter your wallet address
3. Select "Devnet"
4. Receive 2 SOL

### 3. Verify Wallet Connection

1. Open VoiceLedger app
2. Go to Settings tab
3. Tap "Connect Wallet"
4. Approve connection in Phantom/Solflare
5. Verify wallet address and balance display

---

## ElevenLabs API Setup

### 1. Create ElevenLabs Account

1. Visit https://elevenlabs.io
2. Sign up for a free account
3. Verify your email

### 2. Get API Key

1. Log in to ElevenLabs dashboard
2. Go to Settings → API Keys
3. Copy your API key
4. Add to `.env.local`:

```bash
VITE_ELEVENLABS_API_KEY=your_key_here
```

### 3. Test API Key

The app includes an API key validation test. Run:

```bash
pnpm test lib/elevenlabs.test.ts
```

Expected output:
```
✓ ElevenLabs API Key Validation (3 tests)
  ✓ should have ELEVENLABS_API_KEY set
  ✓ should validate API key format
  ✓ should be able to authenticate with ElevenLabs API
```

---

## Running the App

### 1. Install Dependencies

```bash
cd /home/ubuntu/voice-ledger-solana
pnpm install
```

### 2. Start Dev Server

```bash
pnpm dev
```

This starts:
- **Metro Bundler** on port 8081
- **Backend API** on port 3000

### 3. Run on Device/Emulator

**iOS Simulator:**
```bash
pnpm ios
```

**Android Emulator:**
```bash
pnpm android
```

**Web Preview:**
```bash
# Dev server already running
# Open: https://localhost:8081
```

**Expo Go (Mobile):**
1. Install Expo Go from App Store/Play Store
2. Scan QR code from terminal output
3. App opens in Expo Go

---

## Testing on Devnet

### 1. Test Voice Recording

1. Open app → Home tab
2. Tap "Record Transaction" button
3. Tap microphone icon
4. Say: "Received five hundred from customer" (500 KES)
5. Verify transcript appears
6. Tap "Save Transaction"

### 2. Test Wallet Connection

1. Go to Settings tab
2. Tap "Connect Wallet"
3. Approve in Phantom/Solflare
4. Verify wallet address displays
5. Check balance (should show devnet SOL)

### 3. Test Transaction Recording

1. Record a transaction (see above)
2. Transaction should appear in Transactions tab
3. Verify blockchain status shows "confirmed"

### 4. Test Statement Generation

1. Go to Statements tab
2. Select date range (e.g., last 7 days)
3. Tap "Generate Statement"
4. Verify KES amount and SOL conversion
5. Tap "Export PDF" to download

### 5. Test Micro-Transactions (50-500 KES)

Record multiple transactions:
- "Sold 50 shillings of tomatoes"
- "Customer paid 250 for vegetables"
- "Received 150 from delivery"
- "Expense: 100 for supplies"

Verify they all appear and convert correctly.

---

## Troubleshooting

### Issue: "Wallet not connected"

**Solution:**
1. Ensure Phantom/Solflare is installed
2. Switch to Devnet in wallet settings
3. Tap "Connect Wallet" in app Settings
4. Approve connection request

### Issue: "Insufficient balance"

**Solution:**
1. Go to devnet faucet: https://faucet.solana.com
2. Enter wallet address
3. Request 2 SOL airdrop
4. Wait 30 seconds and refresh app

### Issue: "ElevenLabs API error"

**Solution:**
1. Verify API key in `.env.local`
2. Check API key format (should be alphanumeric + hyphens/underscores)
3. Run test: `pnpm test lib/elevenlabs.test.ts`
4. Check ElevenLabs account has remaining quota

### Issue: "RPC endpoint not responding"

**Solution:**
1. Try alternative RPC endpoint:
   - QuickNode: https://quicknode.com
   - Alchemy: https://alchemy.com
2. Update `VITE_SOLANA_RPC_URL` in `.env.local`
3. Restart dev server: `pnpm dev`

### Issue: "Transaction failed to confirm"

**Solution:**
1. Check wallet has sufficient SOL balance
2. Verify network is set to Devnet
3. Wait 30 seconds and retry
4. Check Solana devnet status: https://status.solana.com

---

## Mainnet Deployment Roadmap

### Phase 1: Testnet Validation (Week 1-2)

- [ ] Deploy to Solana testnet
- [ ] Conduct security audit
- [ ] Test with real users
- [ ] Gather feedback

### Phase 2: Mainnet Preparation (Week 3-4)

- [ ] Update environment to mainnet
- [ ] Set up production monitoring
- [ ] Create backup/recovery procedures
- [ ] Deploy to app stores (iOS/Android)

### Phase 3: Mainnet Launch (Week 5+)

- [ ] Switch RPC to mainnet
- [ ] Enable real KES/SOL conversion
- [ ] Launch marketing campaign
- [ ] Monitor performance and user adoption

### Configuration for Mainnet

```bash
# .env.production

# Solana Configuration
VITE_SOLANA_CLUSTER=mainnet-beta
VITE_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com

# Or use a premium RPC provider:
# VITE_SOLANA_RPC_URL=https://your-quicknode-url.solana-mainnet.quiknode.pro/...

# ElevenLabs Configuration
VITE_ELEVENLABS_API_KEY=your_production_key

# App Configuration
VITE_APP_TITLE=VoiceLedger
VITE_APP_LOGO=https://production-logo-url.com/logo.png
```

### Mainnet Considerations

1. **Real Money**: Transactions use real SOL (not test SOL)
2. **Security**: Implement additional security measures
3. **Compliance**: Ensure KES/SOL conversion complies with local regulations
4. **Support**: Set up customer support for mainnet users
5. **Monitoring**: Use Solana devnet monitoring tools

---

## Additional Resources

- **Solana Documentation**: https://docs.solana.com
- **Phantom Wallet**: https://phantom.app
- **ElevenLabs Docs**: https://elevenlabs.io/docs
- **Solana Devnet Status**: https://status.solana.com
- **Solana Discord**: https://discord.gg/solana

---

## Support

For issues or questions:

1. Check this guide's Troubleshooting section
2. Review app logs: `pnpm dev` (check terminal output)
3. Visit Solana Discord: https://discord.gg/solana
4. Contact ElevenLabs support: https://elevenlabs.io/help

---

**Last Updated**: May 9, 2026

**VoiceLedger Version**: 1.0.0

**Solana Cluster**: Devnet
