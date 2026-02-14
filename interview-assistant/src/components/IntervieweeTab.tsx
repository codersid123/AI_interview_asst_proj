import { Upload, Button, message, Input } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import type { UploadProps } from "antd";
import { useEffect, useRef, useState } from "react";

import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setCandidate, updateCandidateField } from "../store/candidateSlice";
import {
  startCollectingMissingInfo,
  markInterviewReady,
  finishInterview,
  resetInterviewFlow,
} from "../store/interviewSlice";

import { addInterviewRecord } from "../store/interviewsSlice";

import { getMissingFields } from "../utils/getMissingFields";
import { parseResume } from "../utils/resumeParser";
import { mapParsedResumeToCandidate } from "../utils/mapParsedResumeToCandidate";
import { evaluateInterviewAnswer } from "../services/aiService";

import type { ChatMessage } from "../types/chat";
import { generateInterviewQuestions } from "../services/aiService";
import { setQuestions, startInterview } from "../store/interviewSlice";
import { tick, nextQuestion } from "../store/interviewSlice";
import {
  addEvaluatedAnswer,
  setInterviewSummary,
} from "../store/interviewSlice";

const missingFieldQuestions: Record<string, string> = {
  name: "I couldn’t find your name. What should I call you?",
  email: "Please enter your email address.",
  phone: "Please enter your phone number.",
};

const IntervieweeTab: React.FC = () => {
  // ✅ ALL HOOKS AT TOP LEVEL
  const hasSavedRef = useRef(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const interview = useAppSelector((state) => state.interview);
  const candidate = useAppSelector((state) => state.candidate.activeCandidate);
  const dispatch = useAppDispatch();

  // 🔹 EFFECTS

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (interview.phase !== "IN_PROGRESS") return;
    const interval = setInterval(() => {
      dispatch(tick());
    }, 1000);
    return () => clearInterval(interval);
  }, [interview.phase]);

  useEffect(() => {
    if (
      interview.phase !== "IN_PROGRESS" ||
      interview.timeLeft !== 0 ||
      hasSubmitted ||
      interview.currentQuestionIndex >= interview.questions.length
    ) {
      return;
    }
    submitInterviewAnswer(userInput, true);
  }, [
    interview.timeLeft,
    interview.phase,
    hasSubmitted,
    interview.currentQuestionIndex,
  ]);
  // Push AI message when missing field changes
  useEffect(() => {
    if (
      interview.phase === "COLLECTING_MISSING_INFO" &&
      interview.currentMissingField
    ) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: missingFieldQuestions[interview.currentMissingField],
        },
      ]);
    }
  }, [interview.phase, interview.currentMissingField]);

  useEffect(() => {
    setHasSubmitted(false);
  }, [interview.currentQuestionIndex]);

  useEffect(() => {
    if (interview.phase !== "FINISHED") return;
    if (hasSavedRef.current) return;
    hasSavedRef.current = true;

    const runSummary = async () => {
      const summary = await generateFinalSummary();
      dispatch(setInterviewSummary(summary));
      dispatch(
        addInterviewRecord({
          id: Date.now().toString(),
          name: candidate?.name ?? "Unknown",
          email: candidate?.email ?? "Unknown",
          finalScore: interview.finalScore ?? 0,
          summary,
          evaluatedAnswers: interview.evaluatedAnswers,
          createdAt: new Date().toISOString(),
        }),
      );
      console.log("✅ INTERVIEW SAVED TO DASHBOARD");
    };
    runSummary();
  }, [interview.phase]);

  const submitInterviewAnswer = async (
    finalAnswer?: string,
    forced = false,
  ) => {
    if (hasSubmitted) return;
    if (interview.phase !== "IN_PROGRESS") return;
    if (
      !interview.questions ||
      interview.currentQuestionIndex >= interview.questions.length
    ) {
      return;
    }
    const answerToSend = finalAnswer ?? userInput ?? "";
    if (!forced && !answerToSend.trim()) return;
    setHasSubmitted(true);

    const currentQuestion = interview.questions[interview.currentQuestionIndex];

    // push user message
    setMessages((prev) => [...prev, { role: "user", text: answerToSend }]);

    const result = await evaluateInterviewAnswer(
      currentQuestion.question,
      answerToSend,
      interview.currentDifficulty,
    );

    dispatch(
      addEvaluatedAnswer({
        question: currentQuestion.question,
        answer: answerToSend,
        score: result.score,
        feedback: result.feedback,
      }),
    );

    setMessages((prev) => [
      ...prev,
      {
        role: "ai",
        text: `Score: ${result.score}/10\nFeedback: ${result.feedback}`,
      },
    ]);

    setUserInput("");
    if (interview.currentQuestionIndex === interview.questions.length - 1) {
      dispatch(finishInterview());
      return;
    }

    dispatch(nextQuestion());
  };

  // ✅ HANDLER ONLY CONTAINS LOGIC
  const handleMissingInfoSubmit = () => {
    if (!userInput.trim() || !candidate || !interview.currentMissingField)
      return;

    const fieldName = interview.currentMissingField;

    setMessages((prev) => [...prev, { role: "user", text: userInput.trim() }]);

    dispatch(
      updateCandidateField({
        field: fieldName,
        value: userInput.trim(),
      }),
    );

    const updatedCandidate = {
      ...candidate,
      [fieldName]: userInput.trim(),
    };

    const missing = getMissingFields(updatedCandidate);

    if (missing.length > 0) {
      dispatch(startCollectingMissingInfo(missing[0]));
    } else {
      dispatch(markInterviewReady());
    }

    setUserInput("");
  };

  const handleStartInterview = async () => {
    if (interview.phase !== "READY") return;

    try {
      const questions = await generateInterviewQuestions(
        interview.currentDifficulty,
      );

      const formattedQuestions = questions.map((q: string) => ({
        question: q,
        difficulty: interview.currentDifficulty,
      }));

      if (!formattedQuestions.length) {
        throw new Error("AI returned invalid questions");
      }

      dispatch(setQuestions(formattedQuestions));
      dispatch(startInterview());
    } catch (err) {
      console.error("Failed to start interview:", err);
    }
  };

  const beforeUpload: UploadProps["beforeUpload"] = async (file) => {
    dispatch(resetInterviewFlow());
    setMessages([]);
    setUserInput("");
    setHasSubmitted(false);
    const isPdf = file.type === "application/pdf";
    const isDocx =
      file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    if (!isPdf && !isDocx) {
      message.error("Only PDF or DOCX files are allowed");
      return Upload.LIST_IGNORE;
    }

    try {
      const parsedResume = await parseResume(file as File);
      const candidate = mapParsedResumeToCandidate(parsedResume);

      dispatch(setCandidate(candidate));

      const missing = getMissingFields(candidate);

      if (missing.length > 0) {
        dispatch(startCollectingMissingInfo(missing[0]));
      } else {
        dispatch(markInterviewReady());
      }

      message.success("Resume parsed successfully!");
    } catch (error) {
      console.error(error);
      message.error("Failed to parse resume");
    }

    return false;
  };

  const generateFinalSummary = async () => {
    const res = await fetch("http://127.0.0.1:5000/generate-summary", {
      method: "POST",
      headers: { "Content-type": "application/json" },
      body: JSON.stringify({
        evaluatedAnswers: interview.evaluatedAnswers,
        finalScore: interview.finalScore,
      }),
    });
    return (await res.json()).summary;
  };

  return (
    <div>
      {interview.phase === "IDLE" && (
        <>
          <h2>Upload Resume</h2>

          <Upload beforeUpload={beforeUpload} maxCount={1} showUploadList>
            <Button icon={<UploadOutlined />}>Upload Resume (PDF/DOCX)</Button>
          </Upload>
        </>
      )}

      {interview.phase === "READY" && (
        <Button onClick={handleStartInterview}>Start Interview</Button>
      )}

      {interview?.phase === "COLLECTING_MISSING_INFO" &&
        interview.currentMissingField && (
          <div style={{ marginTop: 32 }}>
            <div
              style={{
                border: "1px solid #ddd",
                borderRadius: 8,
                padding: 16,
                height: 300,
                overflowY: "auto",
                marginBottom: 16,
              }}
            >
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    textAlign: msg.role === "user" ? "right" : "left",
                    marginBottom: 12,
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      padding: "8px 12px",
                      borderRadius: 16,
                      background: msg.role === "user" ? "#1677ff" : "#f5f5f5",
                      color: msg.role === "user" ? "#fff" : "#000",
                    }}
                  >
                    {msg.text}
                  </span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <p>
              <strong>Bot:</strong>{" "}
              {missingFieldQuestions[interview.currentMissingField]}
            </p>

            <Input
              placeholder="Type your answer and press Enter"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              disabled={interview.phase !== "COLLECTING_MISSING_INFO"}
              style={{ marginTop: 12 }}
              onPressEnter={() => {
                if (interview.phase === "COLLECTING_MISSING_INFO") {
                  handleMissingInfoSubmit();
                }
              }}
            />
          </div>
        )}

      {interview?.phase === "IN_PROGRESS" && (
        <div style={{ marginTop: 32 }}>
          <Input
            placeholder="Type your answer and press Enter"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            style={{ marginTop: 12 }}
            onPressEnter={() => submitInterviewAnswer()}
          />

          {Array.isArray(interview.questions) &&
            interview.currentQuestionIndex >= interview.questions.length && (
              <p>
                <strong>Interview completed 🎉</strong>
              </p>
            )}

          {Array.isArray(interview.questions) &&
            interview.currentQuestionIndex < interview.questions.length && (
              <>
                <div style={{ marginBottom: 16 }}>
                  <strong>Time Left: {interview.timeLeft}s</strong>
                </div>

                <h3>Interview Question</h3>
                <p>
                  {
                    interview.questions[interview.currentQuestionIndex]
                      ?.question
                  }
                </p>
              </>
            )}
        </div>
      )}
      {interview.phase === "FINISHED" && interview.questions.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <h2>Interview Completed 🎉</h2>
          <p>
            Total Score: <strong>Final Score:</strong> {interview.finalScore}
            /10
          </p>
          {interview.summary ? (
            <>
              <h3>InterviewSummary</h3>
              <p>{interview.summary}</p>
            </>
          ) : (
            <p>Generating Summary...</p>
          )}
        </div>
      )}
    </div>
  );
};
export default IntervieweeTab;
