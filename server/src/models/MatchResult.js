import mongoose from "mongoose";
const schema = new mongoose.Schema({
  resumeText: String,
  jobDescription: String,
  score: Number,
  matchedSkills: [String],
  missingSkills: [String],
  summary: String
}, { timestamps: true });
export const MatchResult = mongoose.model("MatchResult", schema);
