import { GoogleGenAI, Type } from "@google/genai";
import { InterviewConfig, EvaluationMetrics, RoundType } from '../types';

// Use the provided key if env var is not set
const apiKey = process.env.API_KEY || 'AIzaSyA8REsMZDgs85CZEK0Buct0Lm5ixtV02a8';
const ai = new GoogleGenAI({ apiKey });

// Helper to sanitize JSON string if the model returns markdown code blocks
const cleanJson = (text: string) => {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

export interface EvaluationResponse {
  metrics: EvaluationMetrics;
  nextQuestion: string | null;
  isRoundComplete: boolean;
}

const getSystemInstructionForRound = (config: InterviewConfig, round: RoundType) => {
  const base = `You are an expert interviewer for a ${config.experienceLevel} ${config.jobRole} position.`;

  switch (round) {
    case 'Aptitude':
      return `${base} 
      ROUND 1: APTITUDE & LOGIC.
      Generate a logic puzzle, quantitative problem, or pattern recognition question.
      Focus on analytical thinking.
      Keep the question concise. Do not ask for code yet.`;
    
    case 'Technical':
      return `${base} 
      ROUND 2: TECHNICAL & CODING.
      The topic is: ${config.topic}.
      Ask questions that require writing code snippets OR conceptual Multiple Choice Questions (MCQ) where the user must explain their choice.
      Alternate between coding challenges and conceptual checks.`;
    
    case 'Behavioral':
      return `${base} 
      ROUND 3: HR & BEHAVIORAL (JOHARI WINDOW).
      Focus on the Johari Window model (Open, Blind, Hidden, Unknown areas).
      Ask questions about:
      - How they perceive themselves vs how others see them.
      - Conflict resolution and team dynamics.
      - Handling feedback (Blind spot).
      - Integrity and hidden struggles (Hidden area).
      Assess their self-awareness and emotional intelligence.`;
    
    default:
      return base;
  }
};

export const generateRoundStartQuestion = async (config: InterviewConfig, round: RoundType): Promise<string> => {
  const model = "gemini-3-flash-preview";
  const systemInstruction = getSystemInstructionForRound(config, round);
  
  const prompt = `
    Generate the FIRST question for the ${round} round.
    Return ONLY the question text.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
      }
    });
    return response.text.trim();
  } catch (error) {
    console.error(`Error generating start question for ${round}:`, error);
    return `Could not generate ${round} question.`;
  }
};

export const evaluateAndContinue = async (
  config: InterviewConfig,
  currentRound: RoundType,
  currentQuestion: string,
  userAnswer: string,
  history: { question: string; answer: string }[],
  questionsAnsweredInRound: number
): Promise<EvaluationResponse> => {
  const model = "gemini-3-flash-preview";
  const isLastQuestionInRound = questionsAnsweredInRound >= config.questionsPerRound;

  const historyText = history.map((h, i) => `Q: ${h.question}\nA: ${h.answer}`).join("\n---\n");
  const systemInstruction = getSystemInstructionForRound(config, currentRound);

  const prompt = `
    Context:
    ${historyText ? `Previous Conversation in this round:\n${historyText}\n---` : ''}
    
    Current Question: "${currentQuestion}"
    Candidate Answer: "${userAnswer}"
    
    Task 1: Evaluate the Answer based on the current round type (${currentRound}).
    - Aptitude: Check logic and calculation accuracy.
    - Technical: Check syntax, efficiency, and correctness.
    - Behavioral: Check depth of introspection, honesty, and cultural fit.
    
    Scores (0-100): clarity, accuracy, completeness, confidence.
    Feedback: Max 2 sentences.

    Task 2: Determine Next Step.
    - We have asked ${questionsAnsweredInRound} questions so far in this round. The limit is ${config.questionsPerRound}.
    - If ${isLastQuestionInRound} is true, set 'isRoundComplete' to true and 'nextQuestion' to null.
    - Otherwise, generate 'nextQuestion' relevant to the ${currentRound} round.

    Output JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            metrics: {
              type: Type.OBJECT,
              properties: {
                clarity: { type: Type.INTEGER },
                accuracy: { type: Type.INTEGER },
                completeness: { type: Type.INTEGER },
                confidence: { type: Type.INTEGER },
                feedback: { type: Type.STRING },
              },
              required: ["clarity", "accuracy", "completeness", "confidence", "feedback"],
            },
            nextQuestion: { type: Type.STRING, nullable: true },
            isRoundComplete: { type: Type.BOOLEAN },
          },
          required: ["metrics", "isRoundComplete"],
        },
      },
    });

    const jsonText = cleanJson(response.text);
    const data = JSON.parse(jsonText) as EvaluationResponse;
    
    if (isLastQuestionInRound) {
      data.isRoundComplete = true;
      data.nextQuestion = null;
    }

    return data;
  } catch (error) {
    console.error("Error evaluating answer:", error);
    return {
      metrics: { clarity: 0, accuracy: 0, completeness: 0, confidence: 0, feedback: "Error evaluating response." },
      nextQuestion: null,
      isRoundComplete: true,
    };
  }
};
