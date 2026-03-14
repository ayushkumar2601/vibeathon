import express from 'express';
import dotenv from 'dotenv';
import { summarize } from './summarizer.js';
import { paymentMiddleware } from './paymentMiddleware.js';
import { createPaymentRequest } from './solanaPayment.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: '10mb' }));

// Add request logging
app.use((req, res, next) => {
  console.log(`\n📥 ${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'PayPerDoc AI Agent',
    network: 'solana-devnet',
    timestamp: new Date().toISOString()
  });
});

/**
 * Get payment information endpoint
 */
app.get('/payment-info', (req, res) => {
  console.log("📋 Payment info requested");
  res.json(createPaymentRequest());
});

/**
 * Protected document summarization endpoint
 * Requires Solana payment verification via HTTP 402
 */
app.post('/summarize', paymentMiddleware(), async (req, res) => {
  try {
    console.log("📄 Processing document summarization request");
    
    const { text } = req.body;
    
    if (!text) {
      console.log("❌ No text provided in request");
      return res.status(400).json({
        error: 'No text provided',
        message: 'Please include document text in the request body'
      });
    }
    
    console.log(`📊 Document length: ${text.length} characters`);
    
    // Generate AI summary
    const summary = await summarize(text);
    
    console.log("✅ Document summarization completed");
    
    res.json({
      success: true,
      summary: summary,
      metadata: {
        original_length: text.length,
        summary_length: summary.length,
        timestamp: new Date().toISOString(),
        payment_verified: true
      }
    });
    
  } catch (error) {
    console.log("❌ Summarization error:", error.message);
    res.status(500).json({
      error: 'Summarization failed',
      message: error.message
    });
  }
});

/**
 * Catch-all for undefined routes
 */
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    available_endpoints: [
      'GET /health',
      'GET /payment-info', 
      'POST /summarize'
    ]
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n🚀 PayPerDoc AI Agent Server Started');
  console.log('=====================================');
  console.log(`📍 Server running on port ${PORT}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/health`);
  console.log(`💳 Payment info: http://localhost:${PORT}/payment-info`);
  console.log(`📄 Summarize: POST http://localhost:${PORT}/summarize`);
  console.log(`🎭 Mock payment mode: ${process.env.MOCK_PAYMENT === 'true' ? 'ENABLED' : 'DISABLED'}`);
  console.log('=====================================\n');
});

export default app;