import React, { useState, useCallback } from 'react';
import { 
  createInterviewSession, 
  startInterview, 
  sendAnswerAndGetNextQuestion, 
  evaluateAnswer, 
  generateFinalReport 
} from './services/geminiService';
import WelcomeScreen from './components/WelcomeScreen';
import InterviewSession from './components/InterviewSession';
import Scorecard from './components/Scorecard';
import { AppState, InterviewQnA, MAX_QUESTIONS, FinalReport } from './types';
import { Chat } from '@google/genai';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  
  const [currentQuestionNumber, setCurrentQuestionNumber] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [interviewData, setInterviewData] = useState<InterviewQnA[]>([]);
  const [finalReport, setFinalReport] = useState<FinalReport | null>(null);

  const handleStartInterview = async () => {
    setIsLoading(true);
    try {
      const chat = createInterviewSession();
      setChatSession(chat);
      const firstQuestion = await startInterview(chat);
      
      setCurrentQuestion(firstQuestion);
      setCurrentQuestionNumber(1);
      setInterviewData([]);
      setAppState(AppState.INTERVIEW);
    } catch (error) {
      console.error("Failed to start interview:", error);
      alert("Failed to initialize the AI interviewer. Please check your API Key.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestart = () => {
    setAppState(AppState.WELCOME);
    setInterviewData([]);
    setCurrentQuestionNumber(0);
    setChatSession(null);
    setFinalReport(null);
  };

  const processAnswer = useCallback(async (answer: string) => {
    if (!chatSession) return;
    setIsLoading(true);

    try {
      // Parallel execution: Evaluate answer AND Get next question
      // 1. Evaluate current answer
      const evaluationPromise = evaluateAnswer(currentQuestion, answer);
      
      // 2. Determine next step (Get next Q or Finish)
      const isLastQuestion = currentQuestionNumber >= MAX_QUESTIONS;
      let nextQuestionPromise: Promise<string> | Promise<null> = Promise.resolve(null);

      if (!isLastQuestion) {
        nextQuestionPromise = sendAnswerAndGetNextQuestion(chatSession, answer);
      }

      const [evaluation, nextQuestion] = await Promise.all([
        evaluationPromise,
        nextQuestionPromise
      ]);

      // Save Data
      const newData: InterviewQnA = {
        id: currentQuestionNumber,
        question: currentQuestion,
        answer: answer,
        evaluation: evaluation
      };

      const updatedHistory = [...interviewData, newData];
      setInterviewData(updatedHistory);

      if (isLastQuestion) {
        // Generate Report
        const report = await generateFinalReport(updatedHistory);
        setFinalReport(report);
        setAppState(AppState.SCORECARD);
      } else {
        // Move to next question
        if (nextQuestion) {
          setCurrentQuestion(nextQuestion);
          setCurrentQuestionNumber(prev => prev + 1);
        }
      }

    } catch (error) {
      console.error("Error processing answer:", error);
      alert("Something went wrong processing your answer. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [chatSession, currentQuestion, currentQuestionNumber, interviewData]);

  // Main Render Switch
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">AI</div>
            <span className="font-bold text-xl tracking-tight text-gray-900">Interview Agent</span>
          </div>
          {appState === AppState.INTERVIEW && (
             <div className="text-sm font-medium text-gray-500">
               Session Active
             </div>
          )}
        </div>
      </header>

      <main className="flex-grow">
        {appState === AppState.WELCOME && (
          <WelcomeScreen onStart={handleStartInterview} isStarting={isLoading} />
        )}

        {appState === AppState.INTERVIEW && (
          <InterviewSession 
            questionNumber={currentQuestionNumber}
            question={currentQuestion}
            isProcessing={isLoading}
            onSubmitAnswer={processAnswer}
          />
        )}

        {appState === AppState.SCORECARD && finalReport && (
          <Scorecard 
            report={finalReport}
            interviewData={interviewData}
            onRestart={handleRestart}
          />
        )}
      </main>
    </div>
  );
}

export default App;
