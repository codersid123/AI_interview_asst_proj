// src/services/interviewApi.ts

export const generateInterviewQuestions = async (): Promise<string[]> => {
  const response = await fetch("http://127.0.0.1:5000/generate-questions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      role: "Frontend Developer",
      difficulty: "easy",
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch questions");
  }

  const data = await response.json();
  return data.questions;
};
