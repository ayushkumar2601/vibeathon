#!/usr/bin/env node

import fs from 'fs';
import axios from 'axios';
import { generateMockSignature } from './solanaPayment.js';

const SERVER_URL = 'http://localhost:3000';

/**
 * Display CLI usage instructions
 */
function showUsage() {
  console.log('\n📚 PayPerDoc AI Agent CLI');
  console.log('==========================');
  console.log('Usage: node cli.js <file-path>');
  console.log('');
  console.log('Example:');
  console.log('  node cli.js document.txt');
  console.log('  node cli.js sample.txt');
  console.log('');
  console.log('The CLI will:');
  console.log('1. Read your document');
  console.log('2. Request AI summarization');
  console.log('3. Handle payment flow (HTTP 402)');
  console.log('4. Display the summary');
  console.log('');
}

/**
 * Main CLI function
 */
async function main() {
  const filePath = process.argv[2];
  
  if (!filePath) {
    showUsage();
    process.exit(1);
  }
  
  console.log('\n🤖 PayPerDoc AI Agent CLI');
  console.log('==========================\n');
  
  try {
    // Step 1: Read the document
    console.log(`📖 Reading document: ${filePath}`);
    
    if (!fs.existsSync(filePath)) {
      console.log(`❌ File not found: ${filePath}`);
      process.exit(1);
    }
    
    const documentText = fs.readFileSync(filePath, 'utf8');
    console.log(`✅ Document loaded (${documentText.length} characters)`);
    
    // Step 2: First attempt - should get HTTP 402
    console.log('\n💡 Attempting summarization (without payment)...');
    
    try {
      const response = await axios.post(`${SERVER_URL}/summarize`, {
        text: documentText
      });
      
      // This shouldn't happen in normal flow
      console.log('✅ Unexpected success:', response.data);
      
    } catch (error) {
      if (error.response && error.response.status === 402) {
        console.log('💳 Payment Required (HTTP 402)');
        console.log('Payment Details:');
        console.log(`  💰 Price: ${error.response.data.price}`);
        console.log(`  📍 Wallet: ${error.response.data.wallet}`);
        console.log(`  🌐 Network: ${error.response.data.network}`);
        
        console.log('\n📋 Payment Instructions:');
        error.response.data.instructions?.forEach((instruction, i) => {
          console.log(`  ${i + 1}. ${instruction}`);
        });
        
        // Step 3: Simulate payment (mock mode)
        console.log('\n🎭 Simulating payment (mock mode)...');
        const mockSignature = generateMockSignature();
        console.log(`📝 Generated mock signature: ${mockSignature.substring(0, 20)}...`);
        
        // Step 4: Retry with payment signature
        console.log('\n🔄 Retrying request with payment signature...');
        
        try {
          const paidResponse = await axios.post(`${SERVER_URL}/summarize`, {
            text: documentText
          }, {
            headers: {
              'x-payment-signature': mockSignature
            }
          });
          
          console.log('\n✅ Payment Verified! Summarization Complete');
          console.log('==========================================');
          console.log('\n📄 AI SUMMARY:');
          console.log('---------------');
          console.log(paidResponse.data.summary);
          console.log('---------------');
          
          console.log('\n📊 Metadata:');
          console.log(`  Original length: ${paidResponse.data.metadata.original_length} chars`);
          console.log(`  Summary length: ${paidResponse.data.metadata.summary_length} chars`);
          console.log(`  Timestamp: ${paidResponse.data.metadata.timestamp}`);
          console.log(`  Payment verified: ${paidResponse.data.metadata.payment_verified}`);
          
        } catch (retryError) {
          console.log('❌ Retry failed:', retryError.response?.data || retryError.message);
        }
        
      } else {
        console.log('❌ Unexpected error:', error.response?.data || error.message);
      }
    }
    
  } catch (error) {
    console.log('❌ CLI Error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Make sure the server is running:');
      console.log('   npm run dev');
    }
  }
}

// Handle CLI interruption gracefully
process.on('SIGINT', () => {
  console.log('\n\n👋 CLI interrupted by user');
  process.exit(0);
});

// Run the CLI
main().catch(error => {
  console.error('❌ Fatal error:', error.message);
  process.exit(1);
});