import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const genAI = new GoogleGenAI(process.env.GEMINI_API_KEY || "");
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  // API Route: Analyze message deletion/tampering
  app.post("/api/analyze-message", async (req, res) => {
    try {
      const { content, context } = req.body;
      const prompt = `
        You are a security AI for OmniComm Secure. 
        Analyze the following message content for potential anomalies or signs of tampering/deletion recovery.
        Message: "${content}"
        Context: ${context}
        Provide a security report including:
        1. Authenticity score (0-100)
        2. Potential original meaning if deleted content was detected (heuristic)
        3. Risk level.
        Return JSON.
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      res.json({ analysis: response.text() });
    } catch (error) {
      console.error("AI Analysis error:", error);
      res.status(500).json({ error: "Failed to analyze message" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`OmniComm Secure Server running on http://localhost:${PORT}`);
  });
}

startServer();
