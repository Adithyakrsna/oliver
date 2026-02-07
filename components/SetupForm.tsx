import React, { useState } from 'react';
import { InterviewConfig } from '../types';
import { Briefcase, Layers, MessageSquare, Play, ListOrdered } from 'lucide-react';

interface SetupFormProps {
  onStart: (config: InterviewConfig) => void;
  isLoading: boolean;
}

export const SetupForm: React.FC<SetupFormProps> = ({ onStart, isLoading }) => {
  const [role, setRole] = useState('Frontend Engineer');
  const [level, setLevel] = useState<'Junior' | 'Mid' | 'Senior' | 'Lead'>('Senior');
  const [topic, setTopic] = useState('React, System Design');
  const [questionsPerRound, setQuestionsPerRound] = useState(2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({
      jobRole: role,
      experienceLevel: level,
      topic: topic,
      questionsPerRound: questionsPerRound,
    });
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-card p-8 rounded-2xl shadow-xl border border-slate-700 animate-fade-in-up">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Setup Interview</h1>
        <p className="text-slate-400">Configure your 3-Round AI Interview.</p>
        <div className="flex justify-center gap-2 mt-4 text-xs font-mono text-slate-500">
            <span className="px-2 py-1 bg-slate-800 rounded">1. Aptitude</span>
            <span>→</span>
            <span className="px-2 py-1 bg-slate-800 rounded">2. Technical</span>
            <span>→</span>
            <span className="px-2 py-1 bg-slate-800 rounded">3. Behavioral</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Role */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-2">
            <Briefcase size={16} className="text-primary" />
            Target Role
          </label>
          <input
            type="text"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full bg-darker border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder-slate-600"
            placeholder="e.g. Backend Developer"
          />
        </div>

        {/* Level */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-2">
            <Layers size={16} className="text-secondary" />
            Experience Level
          </label>
          <div className="grid grid-cols-4 gap-2">
            {(['Junior', 'Mid', 'Senior', 'Lead'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLevel(l)}
                className={`px-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  level === l
                    ? 'bg-secondary text-white shadow-lg shadow-secondary/20'
                    : 'bg-darker text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Topics */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-2">
            <MessageSquare size={16} className="text-emerald-400" />
            Technical Focus Topics
          </label>
          <textarea
            required
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            rows={2}
            className="w-full bg-darker border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all placeholder-slate-600 resize-none"
            placeholder="e.g. Algorithms, REST APIs, Database Design"
          />
        </div>

        {/* Question Count */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-2">
             <ListOrdered size={16} className="text-blue-400" />
            Questions Per Round: <span className="text-primary font-bold">{questionsPerRound}</span>
          </label>
          <input
            type="range"
            min="1"
            max="5"
            value={questionsPerRound}
            onChange={(e) => setQuestionsPerRound(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary"
          />
          <div className="text-xs text-slate-500 mt-1 text-center">
            Total Questions: {questionsPerRound * 3}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-4 rounded-xl font-bold text-lg text-white shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2
            ${isLoading ? 'bg-slate-700 cursor-not-allowed opacity-70' : 'bg-gradient-to-r from-primary to-secondary hover:shadow-primary/25'}
          `}
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Preparing Round 1...
            </>
          ) : (
            <>
              Start Interview <Play size={20} fill="currentColor" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
