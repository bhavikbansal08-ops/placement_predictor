import { Trophy, Frown, TrendingUp, AlertCircle } from 'lucide-react';
import { PredictionResult as ResultType } from '../types';

export function PredictionResult({ result }: { result: ResultType }) {
  const isPlaced = result.placement_status === 1;

  // Confidence color map
  const confidenceColors = {
    high: 'bg-green-500',
    medium: 'bg-yellow-500',
    low: 'bg-red-500',
  };

  return (
    <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700 p-8 pt-10 rounded-2xl shadow-2xl relative overflow-hidden transition-all duration-500 ease-in-out transform w-full max-w-lg mx-auto transform translate-y-0 opacity-100 mt-10">
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
      
      <div className="flex items-center gap-4 mb-8">
        <div className={`p-4 rounded-xl shadow-inner ${isPlaced ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
          {isPlaced ? <Trophy className="w-8 h-8" /> : <Frown className="w-8 h-8" />}
        </div>
        <div>
          <h2 className="text-3xl font-bold font-outfit tracking-tight text-white mb-1">
            {isPlaced ? 'Placement Likely!' : 'Placement Unlikely'}
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">{result.message}</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Placement Probability Bar */}
        <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-700/50">
          <div className="flex justify-between items-end mb-3">
            <span className="text-sm font-medium text-slate-300">Placement Probability</span>
            <span className="text-2xl font-bold text-white font-outfit">{result.placement_probability}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-700/60 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ease-out ${confidenceColors[result.confidence]}`}
              style={{ width: `${result.placement_probability}%` }}
            />
          </div>
          <div className="flex justify-between items-center mt-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" /> Model Confidence: <span className="capitalize font-medium text-slate-300">{result.confidence}</span></span>
          </div>
        </div>

        {/* Expected Salary Card (if placed) */}
        {isPlaced && result.predicted_salary && (
          <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 p-6 rounded-xl border border-blue-500/20 shadow-[inset_0_0_20px_rgba(59,130,246,0.1)]">
            <div className="flex justify-between items-start mb-4">
              <span className="text-sm font-medium text-blue-200 uppercase tracking-wider">Estimated Salary Package</span>
              <TrendingUp className="w-5 h-5 text-blue-400" />
            </div>
            
            <div className="mb-1">
              <span className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-300 font-outfit">
                ₹{result.predicted_salary}
              </span>
              <span className="text-blue-200/80 ml-2 font-medium">LPA</span>
            </div>
            
            {(result.salary_range_low && result.salary_range_high) && (
              <p className="text-blue-200/60 mt-3 text-sm flex items-center bg-blue-900/30 w-max px-3 py-1.5 rounded-md border border-blue-500/20">
                Range: ₹{result.salary_range_low} – ₹{result.salary_range_high} LPA
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
