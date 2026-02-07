import React from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Cell
} from 'recharts';
import { Download, RefreshCw, CheckCircle, Clock, Brain, Code, HeartHandshake } from 'lucide-react';
import { InterviewTurn, InterviewConfig, RoundType } from '../types';

interface ScorecardProps {
  config: InterviewConfig;
  turns: InterviewTurn[];
  onRestart: () => void;
}

export const Scorecard: React.FC<ScorecardProps> = ({ config, turns, onRestart }) => {
  const completedTurns = turns.filter(t => t.evaluation);
  
  // Overall stats
  const totalMetrics = completedTurns.reduce((acc, turn) => {
    const m = turn.evaluation!;
    return {
      clarity: acc.clarity + m.clarity,
      accuracy: acc.accuracy + m.accuracy,
      completeness: acc.completeness + m.completeness,
      confidence: acc.confidence + m.confidence,
    };
  }, { clarity: 0, accuracy: 0, completeness: 0, confidence: 0 });

  const count = completedTurns.length || 1;
  const averages = {
    clarity: Math.round(totalMetrics.clarity / count),
    accuracy: Math.round(totalMetrics.accuracy / count),
    completeness: Math.round(totalMetrics.completeness / count),
    confidence: Math.round(totalMetrics.confidence / count),
  };

  const overallScore = Math.round(
    (averages.clarity + averages.accuracy + averages.completeness + averages.confidence) / 4
  );

  const radarData = [
    { subject: 'Clarity', A: averages.clarity, fullMark: 100 },
    { subject: 'Accuracy', A: averages.accuracy, fullMark: 100 },
    { subject: 'Completeness', A: averages.completeness, fullMark: 100 },
    { subject: 'Confidence', A: averages.confidence, fullMark: 100 },
  ];

  // Round specific stats
  const getRoundAverage = (round: RoundType) => {
      const roundTurns = completedTurns.filter(t => t.round === round);
      if (roundTurns.length === 0) return 0;
      const sum = roundTurns.reduce((acc, t) => {
          const m = t.evaluation!;
          return acc + ((m.clarity + m.accuracy + m.completeness + m.confidence) / 4);
      }, 0);
      return Math.round(sum / roundTurns.length);
  };
  
  const roundScores = [
      { name: 'Aptitude', score: getRoundAverage('Aptitude'), color: '#f59e0b', icon: Brain },
      { name: 'Technical', score: getRoundAverage('Technical'), color: '#3b82f6', icon: Code },
      { name: 'Behavioral', score: getRoundAverage('Behavioral'), color: '#ec4899', icon: HeartHandshake },
  ];

  const getGradeColor = (score: number) => {
    if (score >= 90) return 'text-emerald-400';
    if (score >= 70) return 'text-primary';
    if (score >= 50) return 'text-yellow-400';
    return 'text-rose-400';
  };

  const formatTime = (ms: number) => {
    const s = Math.round(ms/1000);
    return `${Math.floor(s/60)}m ${s%60}s`;
  };

  const handlePrint = () => window.print();

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-fade-in-up pb-12">
      
      {/* Header */}
      <div className="flex justify-between items-center no-print">
        <div>
            <h2 className="text-3xl font-bold text-white">Candidate Report</h2>
            <p className="text-slate-400">Assessment for {config.jobRole}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onRestart} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white">
            <RefreshCw size={18} /> Restart
          </button>
          <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
            <Download size={18} /> Save Report
          </button>
        </div>
      </div>

      {/* Top Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Main Score */}
          <div className="bg-card border border-slate-700 rounded-2xl p-6 shadow-xl flex flex-col justify-center items-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent"></div>
              <span className="text-slate-400 text-sm uppercase font-bold tracking-widest mb-2">Overall Score</span>
              <span className={`text-6xl font-bold ${getGradeColor(overallScore)}`}>{overallScore}</span>
              <span className="text-sm text-slate-500 mt-2">out of 100</span>
          </div>

          {/* Round Cards */}
          {roundScores.map((r) => (
              <div key={r.name} className="bg-card border border-slate-700 rounded-2xl p-6 shadow-lg flex flex-col justify-between group hover:border-slate-600 transition-all">
                  <div className="flex justify-between items-start mb-4">
                      <div className={`p-3 rounded-xl bg-opacity-10`} style={{ backgroundColor: r.color }}>
                          <r.icon size={24} style={{ color: r.color }} />
                      </div>
                      <span className={`text-2xl font-bold`} style={{ color: r.color }}>{r.score}%</span>
                  </div>
                  <div>
                      <h4 className="font-bold text-slate-200">{r.name}</h4>
                      <div className="w-full bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                          <div className="h-full rounded-full transition-all" style={{ width: `${r.score}%`, backgroundColor: r.color }}></div>
                      </div>
                  </div>
              </div>
          ))}
      </div>

      {/* Deep Dive & Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 bg-card border border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center">
               <h3 className="text-slate-300 font-semibold mb-4 w-full text-center">Skill Dimensions</h3>
               <div className="w-full h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                        <PolarGrid stroke="#334155" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar name="Candidate" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.5} />
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }} itemStyle={{ color: '#fff' }} />
                    </RadarChart>
                </ResponsiveContainer>
               </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
              <h3 className="text-xl font-bold text-white mb-2">Round Analysis</h3>
              {roundScores.map(round => {
                  const roundTurns = completedTurns.filter(t => t.round === round.name);
                  if (roundTurns.length === 0) return null;

                  return (
                      <div key={round.name} className="bg-darker/50 rounded-xl p-4 border border-slate-700/50">
                          <h4 className="font-semibold text-slate-200 mb-3 flex items-center gap-2">
                             <round.icon size={16} style={{ color: round.color }}/> 
                             {round.name} Round Insights
                          </h4>
                          <div className="space-y-3">
                              {roundTurns.map((turn, idx) => (
                                  <div key={turn.id} className="text-sm border-l-2 pl-3 py-1" style={{ borderColor: round.color }}>
                                      <div className="flex justify-between text-slate-400 mb-1">
                                          <span>Q{idx+1}</span>
                                          <span className="flex items-center gap-1"><Clock size={10} /> {formatTime(turn.timeTakenMs)}</span>
                                      </div>
                                      <p className="text-slate-300 mb-1 line-clamp-1 italic">"{turn.question}"</p>
                                      <p className="text-indigo-300/80">{turn.evaluation?.feedback}</p>
                                  </div>
                              ))}
                          </div>
                      </div>
                  )
              })}
          </div>
      </div>
    </div>
  );
};
