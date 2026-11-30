// BusinessOps AI Copilot - minimal Node.js integration server
// Keep API credentials server-side. Never put secrets in public/index.html.
require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;

app.post("/api/copilot", async (req, res) => {
  const { question, context } = req.body || {};
  if (!question || typeof question !== "string") {
    return res.status(400).json({ error: "A question is required." });
  }
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: "AI is not configured. Demo mode is available in the browser." });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: [
          "You are BusinessOps AI Copilot, an assistant for management controlling and operations.",
          "Use only the supplied context for numeric claims. If data is insufficient, say so.",
          "Distinguish facts, hypotheses and recommendations. Do not invent root causes or savings.",
          "Use concise business language. Explain cost variance convention: actual above budget is unfavourable.",
          "Do not make approvals or execute financial decisions. Recommend human validation."
        ].join(" "),
        input: `Business context (JSON): ${JSON.stringify(context || {})}\n\nUser question: ${question}`
      })
    });
    const data = await response.json();
    if (!response.ok) {
      console.error("OpenAI API error:", data);
      return res.status(502).json({ error: "AI provider request failed." });
    }
    const answer = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");
    return res.json({ answer: answer || "The AI returned no text." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Unable to reach AI service." });
  }
});

app.post("/api/automation", async (req, res) => {
  const payload = req.body || {};
  if (!process.env.POWER_AUTOMATE_WEBHOOK_URL) {
    return res.status(503).json({ status: "Demo log only — Power Automate URL not configured" });
  }
  try {
    const response = await fetch(process.env.POWER_AUTOMATE_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "BusinessOps AI Copilot",
        eventType: payload.workflow,
        priority: payload.priority,
        department: payload.department,
        reference: payload.reference,
        message: payload.message,
        createdAt: payload.createdAt
      })
    });
    if (!response.ok) {
      console.error("Power Automate returned", response.status);
      return res.status(502).json({ status: "Power Automate rejected the request." });
    }
    return res.json({ status: "Sent to Power Automate" });
  } catch (error) {
    console.error(error);
    return res.status(502).json({ status: "Could not reach Power Automate." });
  }
});

app.listen(PORT, () => console.log(`BusinessOps AI Copilot running at http://localhost:${PORT}`));
