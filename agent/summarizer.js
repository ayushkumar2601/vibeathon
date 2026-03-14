import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Simple fallback summarizer for demo purposes
function simpleSummarize(text) {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const summary = sentences.slice(0, 3).join('. ') + '.';
  return summary;
}

export default async function summarize(text) {
  // If no API key is provided, use simple summarizer
  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_key') {
    console.log("Using simple summarizer (no API key provided)");
    return simpleSummarize(text);
  }

  try {
    const response = await groq.chat.completions.create({
      model: "llama3-70b-8192", // Updated to current model
      messages: [
        {
          role: "system",
          content: "Summarize the following document clearly and concisely."
        },
        {
          role: "user",
          content: text
        }
      ]
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.log("Groq API failed, falling back to simple summarizer:", error.message);
    return simpleSummarize(text);
  }
}