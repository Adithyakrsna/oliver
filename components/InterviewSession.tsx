import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Clock, Brain, Code, HeartHandshake } from 'lucide-react';
import { InterviewTurn, InterviewConfig, RoundType } from '../types';

interface InterviewSessionProps {
  config: InterviewConfig;
  turns: InterviewTurn[];
  currentTurnId: string;
  isProcessing: boolean;
  currentRound: RoundType;
  onAnswer: (answer: string, timeTakenMs: number) => void;
}

export const InterviewSession: React.FC<InterviewSessionProps> = ({
  config,
  turns,
  currentTurnId,
  isProcessing,
  currentRound,
  onAnswer,
}) => {
  const [input, setInput] = useState('');
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [turns, isProcessing]);

  // Reset timer on new turn
  useEffect(() => {
    // Only reset if we are not processing (meaning it's the user's turn)
    if (!isProcessing) {
      setStartTime(Date.now());
      setElapsedTime(0);
      
      // Clear existing
      if (timerRef.current) clearInterval(timerRef.current);
      
      // Start new
      timerRef.current = window.setInterval(() => {
        setElapsedTime(Date.now() - startTime);
      }, 1000);
    } else {
        if (timerRef.current) clearInterval(timerRef.current);
    }
    
    return () => {
        if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentTurnId, isProcessing]);
  
  // Backup timer effect to keep display updating
  useEffect(() => {
     const interval = setInterval(() => {
         if (!isProcessing) {
            setElapsedTime(Date.now() - startTime);
         }
     }, 1000);
     return () => clearInterval(interval);
  }, [startTime, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    
    const duration = Date.now() - startTime;
    onAnswer(input, duration);
    setInput('');
  };

  const currentTurn = turns.find(t => t.id === currentTurnId);
  const turnsInRound = turns.filter(t => t.round === currentRound);
  const completedInRound = turnsInRound.filter(t => t.answer).length;

  const getRoundIcon = () => {
      switch(currentRound) {
          case 'Aptitude': return <Brain className="text-amber-400" />;
          case 'Technical': return <Code className="text-blue-400" />;
          case 'Behavioral': return <HeartHandshake className="text-pink-400" />;
      }
  };

  const getRoundColor = () => {
    switch(currentRound) {
        case 'Aptitude': return 'bg-amber-500';
        case 'Technical': return 'bg-blue-500';
        case 'Behavioral': return 'bg-pink-500';
    }
  };

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="flex flex-col h-[650px] w-full max-w-4xl mx-auto bg-card rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
      
      {/* Header */}
      <div className="bg-slate-800/50 p-4 border-b border-slate-700 flex justify-between items-center backdrop-blur-sm">
        <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg ${getRoundColor()} bg-opacity-20 flex items-center justify-center border border-white/10`}>
                {getRoundIcon()}
            </div>
            <div>
                <h2 className="text-white font-bold text-lg flex items-center gap-2">
                    {currentRound} Round
                </h2>
                <p className="text-xs text-slate-400">
                    Question {completedInRound + 1} / {config.questionsPerRound}
                </p>
            </div>
        </div>
        
        <div className="text-right">
             <div className="flex items-center gap-2 text-slate-300 font-mono text-sm bg-darker px-3 py-1.5 rounded-full border border-slate-700">
                <Clock size={14} className={elapsedTime > 60000 ? 'text-amber-500' : 'text-slate-400'} />
                {formatTime(elapsedTime)}
            </div>
        </div>
      </div>

      {/* ProgressBar */}
      <div className="w-full h-1 bg-slate-800">
        <div 
            className={`h-full ${getRoundColor()} transition-all duration-500 ease-out`}
            style={{ width: `${(completedInRound / config.questionsPerRound) * 100}%` }}
        />
      </div>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 bg-darker/50"
      >
        {/* Intro Message */}
        <div className="flex gap-4 opacity-70">
          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center shrink-0">
            <Bot size={20} className="text-slate-400" />
          </div>
          <div className="space-y-1">
            <div className="bg-slate-800/50 rounded-2xl rounded-tl-none px-5 py-3 text-slate-400 text-sm border border-slate-700/50 shadow-sm max-w-[85%]">
              <p>System initialized. Starting {currentRound} assessment for {config.jobRole}.</p>
            </div>
          </div>
        </div>

        {turns.map((turn) => (
          <React.Fragment key={turn.id}>
             {/* Round Divider if needed, simpler to just show list */}
            
            {/* AI Question */}
            <div className="flex gap-4 animate-fade-in group">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
                <Bot size={20} className="text-primary" />
              </div>
              <div className="space-y-1 max-w-[85%]">
                <div className="flex items-center gap-2 mb-1">
                     <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">{turn.round}</span>
                </div>
                <div className="bg-slate-800 rounded-2xl rounded-tl-none px-5 py-3.5 text-slate-200 border border-slate-700 shadow-sm">
                  <p className="whitespace-pre-wrap leading-relaxed">{turn.question}</p>
                </div>
              </div>
            </div>

            {/* User Answer */}
            {turn.answer && (
              <div className="flex gap-4 flex-row-reverse animate-fade-in">
                <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center shrink-0 border border-secondary/30">
                  <User size={20} className="text-secondary" />
                </div>
                <div className="space-y-1 max-w-[85%]">
                  <div className="bg-secondary/10 rounded-2xl rounded-tr-none px-5 py-3.5 text-slate-100 border border-secondary/20 shadow-sm">
                    <p className="whitespace-pre-wrap leading-relaxed">{turn.answer}</p>
                  </div>
                  <div className="text-right pr-1">
                      <span className="text-[10px] text-slate-500">Took {formatTime(turn.timeTakenMs)}</span>
                  </div>
                </div>
              </div>
            )}
          </React.Fragment>
        ))}

        {isProcessing && (
           <div className="flex gap-4 animate-fade-in">
             <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
               <Loader2 size={20} className="text-primary animate-spin" />
             </div>
             <div className="flex items-center">
               <span className="text-slate-400 text-sm animate-pulse">Analyzing response...</span>
             </div>
           </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-card border-t border-slate-700">
        <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isProcessing}
            placeholder={isProcessing ? "Processing..." : `Type your answer for ${currentRound} round...`}
            className="w-full bg-darker border border-slate-600 rounded-xl px-4 py-4 pr-12 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none disabled:opacity-50 transition-all shadow-inner font-mono text-sm"
            autoFocus
          />
          <button
            type="submit"
            disabled={!input.trim() || isProcessing}
            className="absolute right-2 p-2 rounded-lg bg-primary text-white hover:bg-primary/90 disabled:bg-slate-700 disabled:text-slate-500 transition-colors"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};
