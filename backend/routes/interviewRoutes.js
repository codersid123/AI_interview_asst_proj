// backend/routes/interviewRoutes.js
import express from "express";
import { generateInterviewQuestions } from "../services/openaiService.js";

const router = express.Router();

router.post("/generate-questions", async (req, res) => {
  try {
    const questions = await generateInterviewQuestions();
    res.json({ questions });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate questions" });
  }
});

export default router;
