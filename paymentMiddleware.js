import { verifyPayment, createPaymentRequest } from './solanaPayment.js';

/**
 * HTTP 402 Payment Required Middleware for Solana payments
 * Checks for payment signature in request headers and verifies it
 */
export function paymentMiddleware() {
  return async (req, res, next) => {
    console.log("\n🔒 Payment middleware activated");
    console.log(`📍 Request to: ${req.method} ${req.path}`);
    
    // Get payment signature from headers
    const paymentSignature = req.headers['x-payment-signature'];
    
    if (!paymentSignature) {
      console.log("❌ No payment signature provided");
      console.log("📤 Returning HTTP 402 Payment Required");
      
      return res.status(402).json({
        error: "Payment Required",
        code: 402,
        ...createPaymentRequest()
      });
    }
    
    console.log(`🔍 Payment signature received: ${paymentSignature.substring(0, 20)}...`);
    
    // Verify the payment
    try {
      const isValidPayment = await verifyPayment(paymentSignature);
      
      if (!isValidPayment) {
        console.log("❌ Payment verification failed");
        return res.status(402).json({
          error: "Invalid or insufficient payment",
          code: 402,
          ...createPaymentRequest()
        });
      }
      
      console.log("✅ Payment verified successfully");
      console.log("🚀 Proceeding to protected endpoint");
      
      // Payment verified, proceed to next middleware/route
      next();
      
    } catch (error) {
      console.log("❌ Payment verification error:", error.message);
      return res.status(500).json({
        error: "Payment verification failed",
        message: error.message
      });
    }
  };
}

export default paymentMiddleware;