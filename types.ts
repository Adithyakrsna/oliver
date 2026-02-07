export interface EvaluationScores {
  clarity: number;
  technical_accuracy: number;
  completeness: number;
  confidence: number;
}

export interface EvaluationResult extends EvaluationScores {
  strength: string;
  improvement: string;
}

export interface InterviewQnA {
  id: number;
  question: string;
  answer: string;
  evaluation: EvaluationResult;
}

export interface FinalReport {
  averageScores: EvaluationScores;
  strengths: string[];
  improvements: string[];
  summary: string;
}

export enum AppState {
  WELCOME = 'WELCOME',
  INTERVIEW = 'INTERVIEW',
  SCORECARD = 'SCORECARD',
}

export const MAX_QUESTIONS = 5;
