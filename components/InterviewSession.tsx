import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, User, Bot } from 'lucide-react';
import Button from './Button';
import { MAX_QUESTIONS } from '../types';

interface InterviewSessionProps {
  questionNumber: number;
  question: string;
  isProcessing: boolean;
  onSubmitAnswer: (answer: string) => void;
}

const InterviewSession: React.FC<InterviewSessionProps> = ({ 
  questionNumber, 
  question, 
  isProcessing, 
  onSubmitAnswer 
}) => {
  const [answer, setAnswer] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-focus textarea when question changes
  useEffect(() => {
    if (!isProcessing && textareaRef.current) {
      textareaRef.current.focus();
    }
    setAnswer('');
  }, [question, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim() && !isProcessing) {
      onSubmitAnswer(answer);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.metaKey) {
      if (answer.trim() && !isProcessing) {
        onSubmitAnswer(answer);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-4 py-8 flex flex-col h-[calc(100vh-100px)]">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-500">Question {questionNumber} of {MAX_QUESTIONS}</span>
          <span className="text-sm font-medium text-indigo-600">{Math.round((questionNumber / MAX_QUESTIONS) * 100)}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div 
            className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500 ease-in-out" 
            style={{ width: `${(questionNumber / MAX_QUESTIONS) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto space-y-6 mb-6 pr-2">
        {/* AI Question Bubble */}
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
            <Bot className="w-6 h-6 text-indigo-600" />
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none p-6 shadow-sm max-w-[90%]">
            <h3 className="font-semibold text-gray-900 mb-1">Interviewer</h3>
            <p className="text-lg text-gray-800 leading-relaxed whitespace-pre-wrap">{question}</p>
          </div>
        </div>

        {/* User Answer Placeholder (Visual only, actual input is below) */}
        {isProcessing && (
           <div className="flex items-start gap-4 flex-row-reverse animate-pulse">
             <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-200"></div>
             <div className="bg-gray-100 rounded-2xl rounded-tr-none p-4 w-1/2 h-24"></div>
           </div>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-4">
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-center mb-2 gap-2 text-sm text-gray-500">
             <User className="w-4 h-4" />
             <span>Your Answer</span>
          </div>
          <textarea
            ref={textareaRef}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isProcessing}
            placeholder="Type your answer here... (Cmd+Enter to submit)"
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none h-40 text-gray-800 placeholder-gray-400 transition-all disabled:opacity-50"
          />
          <div className="absolute bottom-4 right-4 flex gap-2">
            <Button 
              type="submit" 
              disabled={!answer.trim() || isProcessing}
              isLoading={isProcessing}
              className="px-6 py-2 text-sm"
            >
              Submit Answer <Send className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </form>
        <p className="text-xs text-gray-400 mt-2 text-center">
          The AI will evaluate your clarity, accuracy, completeness, and confidence.
        </p>
      </div>
    </div>
  );
};

export default InterviewSession;
