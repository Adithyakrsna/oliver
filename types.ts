export type RoundType = 'Aptitude' | 'Technical' | 'Behavioral';

export interface EvaluationMetrics {
  clarity: number; // 0-100
  accuracy: number; // 0-100
  completeness: number; // 0-100
  confidence: number; // 0-100
  feedback: string;
}

export interface InterviewTurn {
  id: string;
  round: RoundType;
  question: string;
  answer: string | null;
  evaluation: EvaluationMetrics | null;
  timestamp: number;
  timeTakenMs: number; // Time taken to answer in ms
}

export interface InterviewConfig {
  jobRole: string;
  experienceLevel: 'Junior' | 'Mid' | 'Senior' | 'Lead';
  topic: string;
  questionsPerRound: number;
}

export enum AppState {
  SETUP,
  INTERVIEW,
  REPORT,
}
