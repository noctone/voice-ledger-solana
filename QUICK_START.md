# VoiceLedger Solana - Quick Start Guide

Get VoiceLedger running on Solana devnet in 5 minutes.

## 1. Prerequisites (2 min)

```bash
# Install dependencies
cd /home/ubuntu/voice-ledger-solana
pnpm install
```

## 2. Get ElevenLabs API Key (1 min)

1. Visit https://elevenlabs.io
2. Sign up (free tier available)
3. Go to Settings → API Keys
4. Copy your API key

## 3. Get Test SOL (1 min)

1. Install Phantom Wallet: https://phantom.app
2. Create wallet or import existing
3. Switch to **Devnet** in settings
4. Visit https://faucet.solana.com
5. Paste wallet address → Request 2 SOL

## 4. Start the App (1 min)

```bash
# Set environment variables
export ELEVENLABS_API_KEY=your_key_here

# Start dev server
pnpm dev

# In another terminal, scan QR code with Expo Go
# Or open web preview: https://localhost:8081
```

## 5. Test It Out

1. **Record a transaction**: Tap "Record" → Say "Received 500 from customer"
2. **Connect wallet**: Go to Settings → Connect Wallet → Approve in Phantom
3. **View transactions**: Check Transactions tab
4. **Generate statement**: Statements tab → Select date range → Export PDF

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Wallet not connected" | Switch Phantom to Devnet, then reconnect |
| "Insufficient balance" | Get more SOL from https://faucet.solana.com |
| "API error" | Verify API key in `ELEVENLABS_API_KEY` env var |
| "RPC not responding" | Try QuickNode or Alchemy RPC endpoints |

---

## Full Documentation

For detailed setup instructions, see: **SOLANA_DEVNET_GUIDE.md**

---

## Key Features

✅ **Voice Recording** - Real-time speech-to-text with ElevenLabs  
✅ **Micro-Transactions** - Optimized for 50-500 KES transactions  
✅ **Solana Devnet** - On-chain transaction recording  
✅ **Statement Generation** - KES to SOL conversion  
✅ **Mobile-First UI** - One-handed usage on iOS/Android  

---

**Ready?** Run `pnpm dev` and start recording transactions!
