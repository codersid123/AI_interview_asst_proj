console.log("SERVER.JS LOADED");

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { generateQuestionsByDifficulty } from "./ai/generateQuestions.js";
dotenv.config();
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-type"],
  })
);

app.options("*", cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend working");
});

app.post("/generate-questions", async (req, res) => {
  try {
    const { difficulty } = req.body;
    const questions = await generateQuestionsByDifficulty(difficulty || "easy");
    if (!Array.isArray(questions)) {
      return res.status(500).json({ error: "Invalid AI response" });
    }
    res.json({ questions });
  } catch (err) {
    console.error(" AI error: ", err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/evaluate-answer", async (req, res) => {
  console.log("POST /evaluate-answer HIT");

  try {
    let { question, answer, difficulty } = req.body;
    //Defensive unwrap
    if (typeof question === "object" && question !== null) {
      question = question.question;
    }
    if (typeof answer === "object" && answer !== null) {
      answer = answer.answer || answer.text;
    }
    if (!answer || answer.trim() === "") {
      return res.json({
        score: 0,
        feedback: "No answer provided by the candidate.",
      });
    }
    console.log("Evaluating: ", question);
    console.log({ question, answer, difficulty });

    //AI prompt
    const prompt = `
    You are an interview evaluator.
    
    Question:
    "${question}"
    
    Candidate Answer:
    "${answer}"
    
    Difficulty: ${difficulty}
    
    Return only valid JSON in this exact format:
    {
    "score": number(0-10),
    "feedback": "1-2 sentence constructive feedback"
    }
    
    Do NOT add any extra text.
    `;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    });

    const text = completion.choices[0]?.message?.content;

    console.log("AI RAW RESPONSE: ", text);

    let result;

    try {
      result = JSON.parse(text);
    } catch (err) {
      console.error("Invalid AI JSON: ", text);
      return res.status(500).json({
        score: 0,
        feedback: "AI failed to evaluate the answer",
      });
    }
    console.log("AI parsed result: ", result);

    return res.json({
      score: result.score,
      feedback: result.feedback,
    });
  } catch (err) {
    console.error("EVALUATE ERROR: ", err);
    return res.status(500).json({
      score: 0,
      feedback: "Evaluation failed",
    });
  }
});

app.post("/generate-summary", async (req, res) => {
  try {
    const { evaluatedAnswers, finalScore } = req.body;
    const prompt = `
      You are an interview evaluator.
      Candidate final score: ${finalScore}/10
      
      Here are the candidate's answers and feedback:
      ${evaluatedAnswers
        .map(
          (a, i) =>
            `${i + 1}. Question: ${a.question}
          Answer: ${a.answer}
          Score: ${a.score}
          Feedback: ${a.feedback}`
        )
        .join("\n\n")}
          
          Write a concise professional interview summary (4-5 lines).
          Highlight strengths, weakness, and overall recommendation.
          
          Return only plain text.
          `;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    });
    const summary = completion.choices[0]?.message?.content;

    return res.json({ summary });
  } catch (err) {
    console.error("Summary error: ", err);
    return res.status(500).json({
      summary: "Failed to generate interview summary",
    });
  }
});

const PORT = 5000;
app.listen(PORT, "127.0.0.1", () => {
  console.log(`Backend running on http://127.0.0.1:${PORT}`);
});
