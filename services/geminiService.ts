import { GoogleGenAI, Chat, Type, Schema } from "@google/genai";
import { EvaluationResult, FinalReport, InterviewQnA } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- INTERVIEWER AGENT ---

// System prompt for the interviewer persona
const INTERVIEWER_SYSTEM_PROMPT = `
You are a professional technical interviewer for a Senior Software Developer role. 
Your goal is to assess the candidate's technical knowledge, problem-solving skills, and communication.
Ask one clear, concise interview question at a time. 
Wait for the candidate's typed answer before asking the next question. 
Do not provide hints, explanations, or the correct answers.
Focus on topics like: React, TypeScript, System Design, Algorithms, and Web Performance.
Keep your responses short (just the question), unless acknowledging the previous answer briefly.
`;

export const createInterviewSession = (): Chat => {
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: INTERVIEWER_SYSTEM_PROMPT,
      temperature: 0.7, 
    },
  });
};

export const startInterview = async (chat: Chat): Promise<string> => {
  const response = await chat.sendMessage({ message: "Start the interview. Ask the first question." });
  return response.text || "Could not generate a question.";
};

export const sendAnswerAndGetNextQuestion = async (chat: Chat, answer: string): Promise<string> => {
  const response = await chat.sendMessage({ message: answer });
  return response.text || "Could not generate the next question.";
};

// --- EVALUATION AGENT ---

const EVALUATION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    clarity: { type: Type.INTEGER, description: "Score from 1-5" },
    technical_accuracy: { type: Type.INTEGER, description: "Score from 1-5" },
    completeness: { type: Type.INTEGER, description: "Score from 1-5" },
    confidence: { type: Type.INTEGER, description: "Score from 1-5" },
    strength: { type: Type.STRING, description: "One key strength observed" },
    improvement: { type: Type.STRING, description: "One area for improvement" },
  },
  required: ["clarity", "technical_accuracy", "completeness", "confidence", "strength", "improvement"],
};

export const evaluateAnswer = async (question: string, answer: string): Promise<EvaluationResult> => {
  // 1. AI Evaluation
  const prompt = `
    You are an expert technical interview evaluator. Analyze the candidate's answer and score it from 1 to 5.
    
    Interview Question: ${question}
    Candidate Answer: ${answer}
    
    Return the response ONLY in JSON format according to the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: EVALUATION_SCHEMA,
      },
    });

    const jsonText = response.text || "{}";
    const rawScores = JSON.parse(jsonText) as EvaluationResult;

    // 2. Confidence Heuristic Adjustment
    let adjustedConfidence = rawScores.confidence;
    const lowerAnswer = answer.toLowerCase();

    const positiveKeywords = ["i implemented", "i designed", "i built", "in my project", "i optimized", "i led"];
    const negativeKeywords = ["i think", "maybe", "not sure", "probably", "i guess"];

    if (positiveKeywords.some(kw => lowerAnswer.includes(kw))) {
      adjustedConfidence = Math.min(5, adjustedConfidence + 0.5);
    }
    
    if (negativeKeywords.some(kw => lowerAnswer.includes(kw))) {
      adjustedConfidence = Math.max(1, adjustedConfidence - 0.5);
    }

    return {
      ...rawScores,
      confidence: Number(adjustedConfidence.toFixed(1)), // Keep it clean
    };

  } catch (error) {
    console.error("Evaluation failed", error);
    // Fallback in case of error
    return {
      clarity: 3,
      technical_accuracy: 3,
      completeness: 3,
      confidence: 3,
      strength: "Could not evaluate.",
      improvement: "Please try again.",
    };
  }
};

// --- FINAL REPORT AGENT ---

const REPORT_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    averageScores: {
      type: Type.OBJECT,
      properties: {
        clarity: { type: Type.NUMBER },
        technical_accuracy: { type: Type.NUMBER },
        completeness: { type: Type.NUMBER },
        confidence: { type: Type.NUMBER },
      }
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    improvements: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    summary: { type: Type.STRING }
  }
};

export const generateFinalReport = async (interviewData: InterviewQnA[]): Promise<FinalReport> => {
  const dataString = JSON.stringify(interviewData.map(d => ({
    question: d.question,
    answer: d.answer,
    scores: d.evaluation
  })), null, 2);

  const prompt = `
    You are an interview report generator. Using the following interview data, generate a professional candidate evaluation report.
    
    Interview Data:
    ${dataString}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: REPORT_SCHEMA,
      },
    });

    const jsonText = response.text || "{}";
    return JSON.parse(jsonText) as FinalReport;
  } catch (error) {
     console.error("Report generation failed", error);
     return {
         averageScores: { clarity: 0, technical_accuracy: 0, completeness: 0, confidence: 0},
         strengths: ["Error generating report"],
         improvements: ["Error generating report"],
         summary: "An error occurred while generating the final report."
     }
  }
};
