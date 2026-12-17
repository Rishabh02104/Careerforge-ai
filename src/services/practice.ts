"use server";

import {generateAIResponse} from "./ai";

export async function getAIHint(
  problem: {title:string; description:string},
  code: string
): Promise<string> {
  try {
    const prompt = `
You are a coding mentor.

The student is solving "${problem.title}".

Current code:

\`\`\`javascript
${code}
\`\`\`

Give a helpful hint (NOT the full solution) in 2-3 sentences.
Be encouraging and point them in the right direction.
Focus on the algorithm, edge cases, or time complexity if relevant.
`;

    return await generateAIResponse(prompt);
  } catch (error) {
    console.error("AI Hint Error:", error);

    return "AI hint unavailable. Try again later.";
  }
}


export async function getAISolution(
  problem: {title:string; description:string}
): Promise<string> {
  try {
    const prompt = `
Provide a clean, well-commented JavaScript solution for:

Title: ${problem.title}

Problem:
${problem.description}

Requirements:
- Return only JavaScript code
- Add comments explaining the approach
- Include time complexity and space complexity at the top
- Follow best coding practices
`;

    return await generateAIResponse(prompt);
  } catch (error) {
    console.error("AI Solution Error:", error);

    return `// Solution unavailable`;
  }
}

export async function getAIFeedback(
  question: string,
  userAnswer: string
): Promise<string> {
  try {
    const prompt = `
You are an expert HR interview coach.

Question: "${question}"

Candidate's answer: "${userAnswer}"

Give specific, actionable feedback in 3-4 sentences.
Rate it as Strong / Good / Needs Work and explain why. Return plain text without markdown.
Be encouraging but honest.
`;

    return (await generateAIResponse(prompt)).replaceAll("**", "");
  } catch (error) {
    console.error("AI Feedback Error:", error);
    return "AI feedback unavailable. General tip: use the STAR format: specify a Situation, your exact Task, the Action you took, and the measurable Result. Aim to detail your direct individual contributions.";
  }
}
