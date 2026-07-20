import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { MatchResult } from "./models/MatchResult.js";
import { generateText, parseJson } from "./openai.js";

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "2mb" }));

async function connectDatabase() {
  if (!process.env.MONGODB_URI) {
    console.warn("MONGODB_URI is missing. Add it to .env before using database routes.");
    return;
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
}


app.post("/api/match", async (req, res, next) => {
  try {
    const { resumeText, jobDescription } = req.body;
    if (!resumeText?.trim() || !jobDescription?.trim()) {
      return res.status(400).json({ message: "Resume text and job description are required." });
    }

    const raw = await generateText(
      'Act as a careful recruiter. Return only JSON: {"score":0-100,"matchedSkills":[""],"missingSkills":[""],"summary":"2-3 sentences"}. Do not infer protected personal characteristics.',
      `RESUME:\n${resumeText}\n\nJOB DESCRIPTION:\n${jobDescription}`
    );
    const parsed = parseJson(raw);
    const saved = await MatchResult.create({
      resumeText, jobDescription,
      score: Math.max(0, Math.min(100, Number(parsed.score) || 0)),
      matchedSkills: Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : [],
      missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
      summary: String(parsed.summary || "")
    });
    res.status(201).json(saved);
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: error.message || "Server error" });
});
const port = process.env.PORT || 5000;
connectDatabase().then(() => app.listen(port, () => console.log(`API running on http://localhost:${port}`)))
.catch(error => { console.error(error); process.exit(1); });
