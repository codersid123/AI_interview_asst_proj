import Groq from "groq-sdk";

let groqClient;

function getGroqClient() {
  if (!groqClient) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY is missing");
    }

    groqClient = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  return groqClient;
}

export async function evaluateAnswer(question, answer, difficulty) {
  const groq = getGroqClient();

  const prompt = `
You are an interview evaluator.

Question: ${question}
Candidate Answer: ${answer}
Difficulty: ${difficulty}

Return ONLY valid JSON:
{
  "score": number,
  "feedback": string
}
`;

  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
  });

  return JSON.parse(completion.choices[0].message.content);
}
