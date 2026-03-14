import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

/**
 * Simple fallback summarizer for when Groq API is unavailable
 * @param {string} text - Text to summarize
 * @returns {string} - Simple summary
 */
function fallbackSummarize(text) {
  console.log("📝 Using fallback summarizer (Groq API unavailable)");
  
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  const wordCount = text.split(' ').length;
  
  // Take first 3 meaningful sentences
  const summary = sentences.slice(0, 3).join('. ').trim();
  
  return `• Document contains ${wordCount} words\n• Key content: ${summary}\n• Summary generated using fallback method`;
}

/**
 * Summarize document using Groq LLM API
 * @param {string} text - Document text to summarize
 * @returns {Promise<string>} - AI-generated summary
 */
export async function summarize(text) {
  console.log("🤖 Starting AI summarization...");
  
  // Check if Groq API key is available
  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_groq_api_key_here') {
    return fallbackSummarize(text);
  }

  try {
    console.log("🚀 Calling Groq API with llama-3.1-70b-versatile...");
    
    const response = await groq.chat.completions.create({
      model: "llama-3.1-70b-versatile",
      messages: [
        {
          role: "system",
          content: "Summarize the following document in clear bullet points. Be concise and focus on key information."
        },
        {
          role: "user",
          content: text
        }
      ],
      temperature: 0.3,
      max_tokens: 500
    });

    const summary = response.choices[0].message.content;
    console.log("✅ AI summarization completed successfully");
    return summary;

  } catch (error) {
    console.log("❌ Groq API failed:", error.message);
    console.log("🔄 Falling back to simple summarizer...");
    return fallbackSummarize(text);
  }
}

export default summarize;