# PayPerDoc AI Agent

A CLI + API tool that summarizes documents using AI and charges crypto payments per request using Solana Devnet and HTTP 402 status codes.

## 🚀 Features

- **CLI Agent**: Command-line tool for document summarization
- **Express API**: RESTful API with payment-protected endpoints
- **AI Summarization**: Powered by Groq LLM (llama3-70b-8192)
- **Solana Integration**: Devnet payments with Web3.js
- **HTTP 402 Paywall**: Standard payment-required responses
- **Mock Payment Mode**: Demo-friendly with zero-fund wallets

## 🛠 Tech Stack

- **Backend**: Node.js + Express.js
- **Blockchain**: Solana Web3.js (Devnet)
- **AI**: Groq API (llama3-70b-8192)
- **Payment**: HTTP 402 + Solana transaction verification
- **Environment**: dotenv configuration

## 📦 Installation

```bash
# Clone and install
git clone <repository-url>
cd payperdoc-ai-agent
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your keys (optional for demo)
# GROQ_API_KEY=your_groq_key
# MERCHANT_WALLET=your_solana_wallet
```

## 🎯 Quick Start

```bash
# Start the server
npm run dev

# In another terminal, run CLI
npm run cli sample.txt

# Or run the demo
npm run demo
```

## 📋 API Endpoints

### GET /health
Health check endpoint
```bash
curl http://localhost:3000/health
```

### GET /payment-info
Get payment requirements
```bash
curl http://localhost:3000/payment-info
```

### POST /summarize
Summarize document (requires payment)
```bash
# Without payment (returns 402)
curl -X POST http://localhost:3000/summarize \
  -H "Content-Type: application/json" \
  -d '{"text":"Your document text here"}'

# With payment signature
curl -X POST http://localhost:3000/summarize \
  -H "Content-Type: application/json" \
  -H "x-payment-signature: your_transaction_signature" \
  -d '{"text":"Your document text here"}'
```

## 🔄 HTTP 402 Payment Flow

1. **Request without payment** → Server returns `HTTP 402 Payment Required`
2. **Payment details provided** → Price, wallet address, instructions
3. **User sends Solana payment** → Transaction on devnet
4. **Retry with signature** → Include `x-payment-signature` header
5. **Payment verified** → AI summarization proceeds

## 💳 Payment Configuration

### Environment Variables
```env
# Payment settings
PAYMENT_AMOUNT=0.001          # SOL amount required
MERCHANT_WALLET=9WzDX...      # Your Solana wallet address
SOLANA_RPC=https://api.devnet.solana.com

# Mock mode for demos (bypasses real payments)
MOCK_PAYMENT=true
```

### Mock Payment Mode
When `MOCK_PAYMENT=true`:
- Payment verification always succeeds
- No real SOL transactions required
- Perfect for demos and testing
- Generates fake transaction signatures

### Real Payment Mode
When `MOCK_PAYMENT=false`:
- Verifies actual Solana transactions
- Checks payment amount and recipient
- Requires real devnet SOL
- Full blockchain verification

## 🎬 Demo Script

The included demo shows the complete flow:

```bash
npm run demo
```

**Demo Output:**
1. ✅ Server health check
2. 💳 Payment information retrieval
3. ❌ Request without payment (HTTP 402)
4. 🎭 Mock payment generation
5. ✅ Successful AI summarization

## 🖥 CLI Usage

```bash
# Basic usage
node cli.js document.txt

# The CLI will:
# 1. Read your document
# 2. Attempt summarization (get 402)
# 3. Show payment instructions
# 4. Generate mock payment
# 5. Retry and display summary
```

## 🧠 AI Summarization

### Groq Integration
- **Model**: llama3-70b-8192
- **Prompt**: "Summarize the following document in clear bullet points"
- **Fallback**: Simple text processing if API unavailable

### Configuration
```env
GROQ_API_KEY=your_groq_api_key_here
```

If no API key provided, uses fallback summarizer.

## 🔧 Solana Integration

### Web3.js Features
- **Connection**: Devnet RPC endpoint
- **Transaction Verification**: Signature validation
- **Payment Checking**: Amount and recipient verification
- **Mock Mode**: Demo-friendly operation

### Payment Verification Process
1. Validate signature format
2. Fetch transaction from Solana devnet
3. Check transaction success status
4. Verify payment amount and recipient
5. Confirm sufficient payment received

## 📁 Project Structure

```
payperdoc-ai-agent/
├── server.js              # Express API server
├── cli.js                 # Command-line interface
├── demo.js                # Demo script
├── summarizer.js          # AI summarization logic
├── solanaPayment.js       # Solana payment handling
├── paymentMiddleware.js   # HTTP 402 middleware
├── package.json           # Dependencies and scripts
├── .env                   # Environment configuration
├── .env.example           # Environment template
├── sample.txt             # Sample document
└── README.md              # This file
```

## 🎯 Use Cases

- **Document Analysis**: AI-powered document summarization
- **Micropayments**: Small crypto payments for API access
- **Web3 Integration**: Blockchain payment verification
- **HTTP 402 Demo**: Standard payment-required responses
- **Hackathon Projects**: Complete payment flow example

## 🔍 Troubleshooting

### Server won't start
```bash
# Check if port is available
lsof -i :3000

# Try different port
PORT=3001 npm run dev
```

### Payment verification fails
```bash
# Enable mock mode for testing
echo "MOCK_PAYMENT=true" >> .env

# Check Solana devnet status
curl https://api.devnet.solana.com -X POST -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}'
```

### AI summarization fails
```bash
# Check Groq API key
echo $GROQ_API_KEY

# Fallback summarizer will activate automatically
```

## 🏆 Hackathon Ready

This project is designed for blockchain hackathons:

- ✅ **Complete in 3 minutes**: `npm install && npm run demo`
- ✅ **HTTP 402 implementation**: Standard payment-required responses
- ✅ **Blockchain integration**: Real Solana devnet support
- ✅ **Mock payment mode**: Works with zero funds
- ✅ **AI functionality**: Document summarization
- ✅ **Clean code**: Well-commented and production-style
- ✅ **Demo script**: Shows complete payment flow

## 📄 License

MIT License - feel free to use in hackathons and projects!

---

**Built for Vibe-A-Thon 2024** 🚀