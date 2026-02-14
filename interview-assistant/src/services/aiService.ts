export async function generateInterviewQuestions(difficulty = "easy") {
  const res = await fetch("http://127.0.0.1:5000/generate-questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ difficulty }),
  });

  return (await res.json()).questions;
}

export async function evaluateInterviewAnswer(
  question: { question: string; difficulty: string } | string,
  answer: string,
  difficulty: string
) {
  const questionText =
    typeof question === "string" ? question : question.question;

  const res = await fetch("http://127.0.0.1:5000/evaluate-answer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: questionText, answer, difficulty }),
  });

  return res.json();
}
