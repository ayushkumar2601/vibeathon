import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import dotenv from 'dotenv';

dotenv.config();

const connection = new Connection(process.env.SOLANA_RPC || 'https://api.devnet.solana.com');

/**
 * Create a payment request for document summarization
 * @returns {Object} Payment request details
 */
export function createPaymentRequest() {
  const merchantWallet = process.env.MERCHANT_WALLET;
  const amount = parseFloat(process.env.PAYMENT_AMOUNT || '0.001');
  
  console.log("💳 Creating payment request...");
  console.log(`📍 Merchant wallet: ${merchantWallet}`);
  console.log(`💰 Amount: ${amount} SOL`);
  
  return {
    message: "Payment required to summarize document",
    price: `${amount} SOL`,
    wallet: merchantWallet,
    amount_lamports: Math.floor(amount * LAMPORTS_PER_SOL),
    network: "solana-devnet",
    instructions: [
      "1. Send the specified SOL amount to the merchant wallet",
      "2. Copy the transaction signature",
      "3. Retry your request with the signature in x-payment-signature header"
    ]
  };
}

/**
 * Verify a Solana payment transaction
 * @param {string} signature - Transaction signature to verify
 * @returns {Promise<boolean>} - Whether payment is valid
 */
export async function verifyPayment(signature) {
  console.log("🔍 Verifying payment...");
  
  // Mock payment mode - always return true for demo purposes
  if (process.env.MOCK_PAYMENT === 'true') {
    console.log("🎭 Mock payment mode enabled - payment verification bypassed");
    return true;
  }
  
  try {
    console.log(`📋 Checking transaction: ${signature}`);
    
    // Validate signature format
    if (!signature || signature.length < 80) {
      console.log("❌ Invalid signature format");
      return false;
    }
    
    // Get transaction details from Solana
    const transaction = await connection.getTransaction(signature, {
      commitment: 'confirmed'
    });
    
    if (!transaction) {
      console.log("❌ Transaction not found on Solana devnet");
      return false;
    }
    
    // Check if transaction was successful
    if (transaction.meta?.err) {
      console.log("❌ Transaction failed on blockchain");
      return false;
    }
    
    // Verify payment amount and recipient
    const merchantWallet = new PublicKey(process.env.MERCHANT_WALLET);
    const expectedAmount = Math.floor(parseFloat(process.env.PAYMENT_AMOUNT) * LAMPORTS_PER_SOL);
    
    // Check post-transaction balances
    const postBalances = transaction.meta.postBalances;
    const preBalances = transaction.meta.preBalances;
    const accountKeys = transaction.transaction.message.accountKeys;
    
    // Find merchant wallet in account keys
    const merchantIndex = accountKeys.findIndex(key => key.equals(merchantWallet));
    
    if (merchantIndex === -1) {
      console.log("❌ Merchant wallet not found in transaction");
      return false;
    }
    
    // Calculate received amount
    const receivedAmount = postBalances[merchantIndex] - preBalances[merchantIndex];
    
    if (receivedAmount >= expectedAmount) {
      console.log("✅ Payment verified successfully");
      return true;
    } else {
      console.log(`❌ Insufficient payment: received ${receivedAmount}, expected ${expectedAmount}`);
      return false;
    }
    
  } catch (error) {
    console.log("❌ Payment verification failed:", error.message);
    return false;
  }
}

/**
 * Generate a mock transaction signature for demo purposes
 * @returns {string} Mock signature
 */
export function generateMockSignature() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let signature = '';
  for (let i = 0; i < 88; i++) {
    signature += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return signature;
}

export default {
  createPaymentRequest,
  verifyPayment,
  generateMockSignature
};