import Groq from "groq-sdk";

function getGroqClient() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing");
  }

  return new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });
}

export async function generateQuestionsByDifficulty(difficulty = "easy") {
  const groq = getGroqClient();

  const prompt = `
Generate 6 ${difficulty} React interview questions.
Return ONLY a JSON array of strings.
No markdown. No explanation.
`;

  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
  });

  const text = completion.choices[0]?.message?.content;

  if (!text) {
    throw new Error("AI returned empty response");
  }

  let questions;
  try {
    questions = JSON.parse(text);
  } catch {
    throw new Error("AI did not return valid JSON");
  }

  if (!Array.isArray(questions)) {
    throw new Error("AI returned invalid questions");
  }

  return questions;
}
