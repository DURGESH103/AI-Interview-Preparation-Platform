const OpenAI = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const PROMPTS = {
  codeEvaluation: (code, language, question) => `
You are a FAANG senior software engineer conducting a technical interview.
Evaluate the following ${language} code for the problem: "${question}"

Code:
\`\`\`${language}
${code}
\`\`\`

Evaluate based on:
1. Correctness (does it solve the problem?)
2. Time complexity
3. Space complexity  
4. Code quality (naming, structure, edge cases)
5. Optimization opportunities

Return ONLY valid JSON in this exact format:
{
  "score": <number 0-10>,
  "correctness": <number 0-10>,
  "timeComplexity": "<Big O notation>",
  "spaceComplexity": "<Big O notation>",
  "strengths": ["<strength1>", "<strength2>"],
  "weaknesses": ["<weakness1>", "<weakness2>"],
  "suggestions": ["<suggestion1>", "<suggestion2>"],
  "overallFeedback": "<2-3 sentence summary as an interviewer>"
}`,

  hrEvaluation: (question, answer) => `
You are a senior HR interviewer at a top tech company.
Question asked: "${question}"
Candidate's answer: "${answer}"

Evaluate the response based on:
1. Confidence and assertiveness
2. Clarity and structure (STAR method if applicable)
3. Content quality and relevance
4. Communication skills

Return ONLY valid JSON:
{
  "score": <number 0-10>,
  "confidenceScore": <number 0-10>,
  "clarityScore": <number 0-10>,
  "contentScore": <number 0-10>,
  "strengths": ["<strength1>"],
  "weaknesses": ["<weakness1>"],
  "suggestions": ["<suggestion1>"],
  "improvedAnswer": "<brief example of a stronger answer>",
  "feedback": "<conversational feedback as an interviewer>"
}`,

  hintGeneration: (question, code, language) => `
You are a helpful coding mentor. The candidate is stuck on: "${question}"

Their current code:
\`\`\`${language}
${code}
\`\`\`

Give ONE helpful hint that guides them toward the solution WITHOUT giving away the answer.
Keep it to 2-3 sentences. Be encouraging and Socratic.
Return ONLY a JSON: { "hint": "<your hint here>" }`,

  studyPlan: (weakAreas, experienceLevel) => `
You are an expert coding interview coach.
Generate a 7-day structured study plan for a ${experienceLevel} developer with weak areas in: ${weakAreas.join(", ")}.

Return ONLY valid JSON:
{
  "title": "<plan title>",
  "days": [
    {
      "day": 1,
      "topic": "<topic name>",
      "description": "<what to focus on>",
      "problems": ["<problem type 1>", "<problem type 2>", "<problem type 3>"],
      "resources": [{"title": "<resource name>", "url": "<url>"}],
      "estimatedHours": <number>
    }
  ]
}`,

  resumeFeedback: (resumeText) => `
You are a senior tech recruiter at a FAANG company reviewing a resume.
Resume content:
${resumeText}

Provide actionable feedback. Return ONLY valid JSON:
{
  "overallScore": <number 0-10>,
  "strengths": ["<strength1>"],
  "improvements": ["<improvement1>"],
  "missingKeywords": ["<keyword1>"],
  "atsScore": <number 0-100>,
  "summary": "<2-3 sentence overall assessment>"
}`,

  nextHRQuestion: (previousQA, role) => `
You are a senior HR interviewer at a top tech company interviewing for a ${role || "software engineer"} position.
${previousQA.length > 0 ? `Previous Q&A: ${JSON.stringify(previousQA.slice(-3))}` : "This is the start of the interview."}

Ask the next most relevant interview question. Keep it natural and conversational.
Return ONLY JSON: { "question": "<your question>" }`,
};

const callAI = async (prompt, temperature = 0.7) => {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    temperature,
    response_format: { type: "json_object" },
  });
  return JSON.parse(response.choices[0].message.content);
};

const evaluateCode = (code, language, question) =>
  callAI(PROMPTS.codeEvaluation(code, language, question), 0.3);

const evaluateHRAnswer = (question, answer) =>
  callAI(PROMPTS.hrEvaluation(question, answer), 0.5);

const generateHint = (question, code, language) =>
  callAI(PROMPTS.hintGeneration(question, code, language), 0.7);

const generateStudyPlan = (weakAreas, experienceLevel) =>
  callAI(PROMPTS.studyPlan(weakAreas, experienceLevel), 0.8);

const analyzeResume = (resumeText) =>
  callAI(PROMPTS.resumeFeedback(resumeText), 0.4);

const getNextHRQuestion = (previousQA, role) =>
  callAI(PROMPTS.nextHRQuestion(previousQA, role), 0.9);

module.exports = {
  evaluateCode,
  evaluateHRAnswer,
  generateHint,
  generateStudyPlan,
  analyzeResume,
  getNextHRQuestion,
};
