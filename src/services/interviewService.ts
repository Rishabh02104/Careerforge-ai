"use server";

import { generateAIResponse } from "./ai";

export type InterviewMode = "behavioral" | "technical" | "hr";

export interface Message {
  role: "interviewer" | "user";
  content: string;
  score?: number;
  feedback?: string;
  timestamp: Date;
}

export interface InterviewSession {
  mode: InterviewMode;
  jobTitle: string;
  messages: Message[];
  currentQuestionIndex: number;
  totalScore: number;
  isComplete: boolean;
}

const FALLBACK_QUESTIONS: Record<InterviewMode, string[]> = {
  behavioral: [
    "Tell me about a challenging project you worked on and how you handled it.",
    "Describe a situation where you had a disagreement with a team member and how you resolved it.",
    "Tell me about a time you had to learn a new technology quickly to solve a problem.",
    "How do you handle tight deadlines and prioritize your work under pressure?",
    "What is a project you are particularly proud of, and what was your role in it?"
  ],
  technical: [
    "Can you explain the difference between client-side rendering and server-side rendering?",
    "How would you design a rate limiting system for a public API?",
    "Explain how you would optimize a web page that is loading slowly.",
    "What are the trade-offs between SQL and NoSQL databases, and when would you use each?",
    "Explain the concept of closures in JavaScript and provide a practical usecase."
  ],
  hr: [
    "Why do you want to work at our company specifically?",
    "What are your career goals for the next three to five years?",
    "How do you handle constructive criticism or feedback from your peers or manager?",
    "Do you prefer working independently or collaborating in a team, and why?",
    "What are your salary expectations, and how do you determine your value?"
  ]
};

export async function getNextQuestion(
  session: InterviewSession,
  userAnswer?: string
): Promise<{ question: string; score?: number; feedback?: string; offline?: boolean }> {
  const systemPrompt = `You are an expert ${session.mode} interviewer conducting a ${session.jobTitle} interview.

Prior questions (do not repeat; evaluate the answer against the last question):
${session.messages.filter(m => m.role === "interviewer").map(m => m.content).join("\n")}

Your job:
1. Ask ONE clear interview question at a time
2. If the user answered a previous question, evaluate it first
3. Keep questions relevant to ${session.mode} interviews
4. Be professional but encouraging
5. ALWAYS respond with valid JSON only

${userAnswer
    ? `The candidate just answered: "${userAnswer}"`
    : "Start the interview with your first question."}

Respond with ONLY this JSON:
{
  "question": "<your next interview question>",
  "score": <number 1-10 rating of their last answer, or null if first question>,
  "feedback": "<2 sentence feedback on their answer, or null if first question>"
}`;

  try {
    const text = await generateAIResponse(systemPrompt);

    const cleanText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const value = JSON.parse(cleanText);
    if (typeof value.question !== "string" || !value.question.trim()) throw new Error();
    if (!userAnswer) return { question: value.question };
    if (!Number.isFinite(value.score) || value.score < 1 || value.score > 10 ||
        typeof value.feedback !== "string") throw new Error();
    return {question: value.question, score: value.score, feedback: value.feedback};
  } catch {

    const questions = FALLBACK_QUESTIONS[session.mode] || FALLBACK_QUESTIONS.behavioral;
    const idx = session.messages.filter((m) => m.role === "interviewer").length;
    const question = questions[idx % questions.length];

    return { question, offline: true };
  }
}

export async function getFinalReport(
  session: InterviewSession
): Promise<{
  overallScore: number | null;
  grade: string;
  summary: string;
  strengths: string[];
  improvements: string[];
  recommendation: string;
}> {
  // Ending early can leave an unattempted question at the end.
  const answered = session.messages.at(-1)?.role === "interviewer"
    ? session.messages.slice(0, -1) : session.messages;
  const transcript = answered
    .map((m) => `${m.role === "interviewer" ? "Q" : "A"}: ${m.content}`)
    .join("\n");

  const prompt = `You are an expert interview coach.

Analyze this ${session.mode} interview for a ${session.jobTitle} position.

Assess only the answers provided. Do not infer missing answers or penalize the session length.
Interview transcript:
${transcript}

Respond with ONLY valid JSON:
{
  "overallScore": <number 0-100>,
  "grade": "<A+/A/B+/B/C+/C/D>",
  "summary": "<3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": ["<area 1>", "<area 2>", "<area 3>"],
  "recommendation": "<1 sentence hiring recommendation>"
}`;

  try {
    const text = await generateAIResponse(prompt);

    const cleanText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const report = JSON.parse(cleanText);
    if (!Number.isFinite(report.overallScore) || report.overallScore < 0 || report.overallScore > 100 ||
        ![report.grade, report.summary, report.recommendation].every(v => typeof v === "string" && v.trim()) ||
        ![report.strengths, report.improvements].every(a => Array.isArray(a) && a.every(v => typeof v === "string"))) {
      throw new Error("Invalid interview report");
    }
    return report;
  } catch {

    return {
      overallScore: null, grade: "", strengths: [], improvements: [], recommendation: "",
      summary: "AI scoring is unavailable. You can still review your answers below.",
    };
  }
}
