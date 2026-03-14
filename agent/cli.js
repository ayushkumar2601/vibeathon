import axios from "axios";
import fs from "fs";

const filePath = process.argv[2];

if (!filePath) {
  console.log("Usage: npm run cli <file>");
  process.exit();
}

const fileData = fs.readFileSync(filePath, "utf8");

async function sendDoc() {
  try {
    const res = await axios.post("http://localhost:3000/summarize", {
      text: fileData,
      sessionId: "demo-session"
    });

    console.log("\nSummary:\n");
    console.log(res.data.summary);
  } catch (err) {
    if (err.response && err.response.status === 402) {
      console.log("\nPayment Required");
      console.log(err.response.data);
      console.log("\nTo make payment, run:");
      console.log('curl -X POST http://localhost:3000/pay -H "Content-Type: application/json" -d "{\\"sessionId\\":\\"demo-session\\"}"');
    } else {
      console.error("Error:", err.response ? err.response.data : err.message);
    }
  }
}

sendDoc();