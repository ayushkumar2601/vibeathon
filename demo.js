#!/usr/bin/env node

import axios from 'axios';
import { generateMockSignature } from './solanaPayment.js';

const SERVER_URL = 'http://localhost:3000';

/**
 * Demo script showing complete PayPerDoc AI Agent workflow
 */
async function runDemo() {
  console.log('\n🎬 PayPerDoc AI Agent Demo');
  console.log('============================');
  console.log('This demo shows the complete HTTP 402 payment flow\n');
  
  // Sample document for demo
  const sampleDocument = `
    Artificial Intelligence and Machine Learning have revolutionized modern technology. 
    AI systems can now process natural language, recognize images, and make complex decisions. 
    Machine learning algorithms learn from data to improve their performance over time. 
    Deep learning, a subset of ML, uses neural networks with multiple layers to solve complex problems. 
    These technologies are being applied in healthcare, finance, autonomous vehicles, and many other industries. 
    The future of AI promises even more advanced capabilities including artificial general intelligence.
  `.trim();
  
  try {
    // Step 1: Check server health
    console.log('1️⃣ Checking server status...');
    const healthResponse = await axios.get(`${SERVER_URL}/health`);
    console.log('✅ Server is healthy:', healthResponse.data.status);
    console.log(`   Service: ${healthResponse.data.service}`);
    console.log(`   Network: ${healthResponse.data.network}\n`);
    
    // Step 2: Get payment information
    console.log('2️⃣ Getting payment information...');
    const paymentInfo = await axios.get(`${SERVER_URL}/payment-info`);
    console.log('💳 Payment Details:');
    console.log(`   Price: ${paymentInfo.data.price}`);
    console.log(`   Wallet: ${paymentInfo.data.wallet}`);
    console.log(`   Network: ${paymentInfo.data.network}\n`);
    
    // Step 3: Attempt request without payment (should get 402)
    console.log('3️⃣ Attempting summarization without payment...');
    console.log(`📄 Document preview: "${sampleDocument.substring(0, 100)}..."`);
    
    try {
      await axios.post(`${SERVER_URL}/summarize`, {
        text: sampleDocument
      });
      console.log('❌ Unexpected: Request succeeded without payment');
    } catch (error) {
      if (error.response && error.response.status === 402) {
        console.log('✅ Received HTTP 402 Payment Required (as expected)');
        console.log('📋 Payment instructions received');
        console.log(`   Message: ${error.response.data.message}`);
        console.log(`   Price: ${error.response.data.price}`);
        console.log(`   Wallet: ${error.response.data.wallet}\n`);
      } else {
        throw error;
      }
    }
    
    // Step 4: Generate mock payment
    console.log('4️⃣ Generating mock payment...');
    const mockSignature = generateMockSignature();
    console.log(`🎭 Mock transaction signature: ${mockSignature.substring(0, 30)}...`);
    console.log('💡 In production, this would be a real Solana transaction\n');
    
    // Step 5: Retry with payment signature
    console.log('5️⃣ Retrying request with payment signature...');
    
    const paidResponse = await axios.post(`${SERVER_URL}/summarize`, {
      text: sampleDocument
    }, {
      headers: {
        'x-payment-signature': mockSignature
      }
    });
    
    console.log('✅ Payment verified! Summarization completed');
    console.log('\n📄 AI SUMMARY RESULT:');
    console.log('======================');
    console.log(paidResponse.data.summary);
    console.log('======================\n');
    
    console.log('📊 Request Metadata:');
    console.log(`   Original length: ${paidResponse.data.metadata.original_length} characters`);
    console.log(`   Summary length: ${paidResponse.data.metadata.summary_length} characters`);
    console.log(`   Payment verified: ${paidResponse.data.metadata.payment_verified}`);
    console.log(`   Timestamp: ${paidResponse.data.metadata.timestamp}\n`);
    
    console.log('🎉 Demo completed successfully!');
    console.log('\n💡 Key Features Demonstrated:');
    console.log('   ✅ HTTP 402 Payment Required responses');
    console.log('   ✅ Solana devnet payment integration');
    console.log('   ✅ Mock payment system for demos');
    console.log('   ✅ AI-powered document summarization');
    console.log('   ✅ Complete payment verification flow');
    
  } catch (error) {
    console.log('\n❌ Demo failed:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Server not running. Start it with:');
      console.log('   npm run dev');
    } else if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Data:', error.response.data);
    }
  }
}

// Run the demo
console.log('Starting PayPerDoc AI Agent Demo...');
runDemo().catch(error => {
  console.error('❌ Fatal demo error:', error.message);
  process.exit(1);
});