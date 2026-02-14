export const evaluateAnswer = async (
  question: string,
  answer: string,
  difficulty: string
) => {
  const res = await fetch("http://localhost:5000/evaluate-answer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, answer, difficulty }),
  });

  return res.json();
};
