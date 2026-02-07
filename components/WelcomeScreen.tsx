import React from 'react';
import { Bot, FileText, CheckCircle } from 'lucide-react';
import Button from './Button';

interface WelcomeScreenProps {
  onStart: () => void;
  isStarting: boolean;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart, isStarting }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col items-center justify-center min-h-[80vh] text-center">
      <div className="bg-white p-4 rounded-full shadow-lg mb-8">
        <Bot className="w-16 h-16 text-indigo-600" />
      </div>
      
      <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
        AI Technical Interviewer
      </h1>
      
      <p className="text-xl text-gray-600 max-w-2xl mb-10">
        Practice your software engineering interview skills with our intelligent agent. 
        Receive real-time evaluations, comprehensive feedback, and a detailed performance scorecard.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-3xl mb-12">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
          <div className="bg-indigo-50 p-3 rounded-lg mb-4">
            <Bot className="w-6 h-6 text-indigo-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">AI Interviewer</h3>
          <p className="text-sm text-gray-500">Adaptive questions tailored to software development roles.</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
          <div className="bg-green-50 p-3 rounded-lg mb-4">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Instant Grading</h3>
          <p className="text-sm text-gray-500">Immediate analysis of clarity, accuracy, and confidence.</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
          <div className="bg-blue-50 p-3 rounded-lg mb-4">
            <FileText className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Final Scorecard</h3>
          <p className="text-sm text-gray-500">Detailed report with strengths and areas for improvement.</p>
        </div>
      </div>

      <Button onClick={onStart} isLoading={isStarting} className="w-full sm:w-auto text-lg px-10 py-4 shadow-xl shadow-indigo-200">
        Start Interview Session
      </Button>
      
      <p className="mt-4 text-sm text-gray-400">Powered by Google Gemini 2.0 Flash</p>
    </div>
  );
};

export default WelcomeScreen;
