import React, { useState } from 'react';
import { AppState, InterviewConfig, InterviewTurn, RoundType } from './types';
import { SetupForm } from './components/SetupForm';
import { InterviewSession } from './components/InterviewSession';
import { Scorecard } from './components/Scorecard';
import { generateRoundStartQuestion, evaluateAndContinue } from './services/geminiService';
import { Loader2 } from 'lucide-react';

const generateId = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SETUP);
  const [config, setConfig] = useState<InterviewConfig | null>(null);
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [currentRound, setCurrentRound] = useState<RoundType>('Aptitude');
  const [isProcessing, setIsProcessing] = useState(false);

  // Helper to generate the start question for a round
  const generateNextRound = async (round: RoundType, currentConfig: InterviewConfig) => {
    try {
      const firstQ = await generateRoundStartQuestion(currentConfig, round);
      return {
        id: generateId(),
        round: round,
        question: firstQ,
        answer: null,
        evaluation: null,
        timestamp: Date.now(),
        timeTakenMs: 0
      } as InterviewTurn;
    } catch (e) {
      console.error("Failed to generate round", e);
      return {
        id: generateId(),
        round: round,
        question: "Could not generate question. Please restart.",
        answer: null,
        evaluation: null,
        timestamp: Date.now(),
        timeTakenMs: 0
      } as InterviewTurn;
    }
  };

  const handleStart = async (newConfig: InterviewConfig) => {
    setIsProcessing(true);
    setConfig(newConfig);
    
    // Generate the first turn BEFORE switching state to prevent render crash
    const firstTurn = await generateNextRound('Aptitude', newConfig);
    
    setTurns([firstTurn]);
    setCurrentRound('Aptitude');
    setAppState(AppState.INTERVIEW);
    setIsProcessing(false);
  };

  const handleAnswer = async (answerText: string, timeTakenMs: number) => {
    if (!config) return;

    // 1. Update current turn
    const currentTurnIndex = turns.findIndex(t => t.answer === null);
    if (currentTurnIndex === -1) return;

    const currentTurn = turns[currentTurnIndex];
    const updatedTurns = [...turns];
    updatedTurns[currentTurnIndex] = { 
        ...currentTurn, 
        answer: answerText,
        timeTakenMs: timeTakenMs 
    };
    setTurns(updatedTurns);
    setIsProcessing(true);

    // 2. Prepare history for THIS round only
    const roundHistory = updatedTurns
        .filter(t => t.round === currentRound)
        .map(t => ({
            question: t.question,
            answer: t.answer || '',
        }));

    // 3. AI Evaluation
    const evaluationResult = await evaluateAndContinue(
        config,
        currentRound,
        currentTurn.question,
        answerText,
        roundHistory,
        roundHistory.length // questions answered so far in this round
    );

    // 4. Update Evaluation
    updatedTurns[currentTurnIndex].evaluation = evaluationResult.metrics;
    setTurns(updatedTurns); // Update state with evaluation immediately

    // 5. Flow Logic
    if (evaluationResult.isRoundComplete) {
        let nextRound: RoundType | null = null;
        
        if (currentRound === 'Aptitude') {
             nextRound = 'Technical';
        } else if (currentRound === 'Technical') {
             nextRound = 'Behavioral';
        }

        if (nextRound) {
            setCurrentRound(nextRound);
            // Generate first question for next round
            const nextTurn = await generateNextRound(nextRound, config);
            setTurns([...updatedTurns, nextTurn]);
        } else {
             // All rounds done
             setAppState(AppState.REPORT);
        }
    } else {
        // Continue current round
        const nextTurn: InterviewTurn = {
            id: generateId(),
            round: currentRound,
            question: evaluationResult.nextQuestion || "Next question...",
            answer: null,
            evaluation: null,
            timestamp: Date.now(),
            timeTakenMs: 0
        };
        setTurns([...updatedTurns, nextTurn]);
    }

    setIsProcessing(false);
  };

  const handleRestart = () => {
    setTurns([]);
    setConfig(null);
    setCurrentRound('Aptitude');
    setAppState(AppState.SETUP);
  };

  return (
    <div className="min-h-screen bg-dark text-slate-200">
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[100px]"></div>
            <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[100px]"></div>
        </div>

        <main className="relative z-10 container mx-auto px-4 py-8 md:py-12 min-h-screen flex flex-col justify-center">
            
            {appState === AppState.SETUP && (
                <SetupForm onStart={handleStart} isLoading={isProcessing} />
            )}

            {appState === AppState.INTERVIEW && config && (
                <>
                  {turns.length > 0 ? (
                    <InterviewSession 
                        config={config}
                        turns={turns}
                        currentTurnId={turns[turns.length - 1].id}
                        isProcessing={isProcessing}
                        currentRound={currentRound}
                        onAnswer={handleAnswer}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <Loader2 className="w-12 h-12 text-primary animate-spin" />
                      <p className="text-slate-400">Initializing interview session...</p>
                    </div>
                  )}
                </>
            )}

            {appState === AppState.REPORT && config && (
                <Scorecard 
                    config={config}
                    turns={turns}
                    onRestart={handleRestart}
                />
            )}

        </main>
    </div>
  );
};

export default App;
