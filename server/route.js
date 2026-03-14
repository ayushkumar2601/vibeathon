import express from "express";
import dotenv from "dotenv";
import { createFacinetMiddleware } from "facinet-sdk";
import summarize from "../agent/summarizer.js";

dotenv.config();

const router = express.Router();

// Create facinet middleware for x402 payments
const paywall = createFacinetMiddleware({
  price: "0.002",
  chain: "avalanche-fuji"
});

// Health check endpoint
router.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "x402-ai-summarizer"
  });
});

// Protected summarization endpoint with x402 paywall
router.post("/summarize", paywall, async (req, res) => {
  try {
    const text = req.body.text;
    if (!text) {
      return res.status(400).json({
        error: "No text provided for summarization"
      });
    }
    
    const summary = await summarize(text);
    
    res.json({
      summary,
      message: "Document summarized successfully"
    });
  } catch (error) {
    res.status(500).json({
      error: "Summarization failed",
      message: error.message
    });
  }
});

// Fallback manual payment endpoint for testing
router.post("/pay", (req, res) => {
  res.json({
    message: "Payment received - use /summarize endpoint with facinet middleware",
    note: "This is a fallback endpoint. Real payments are handled by facinet middleware."
  });
});

export default router;