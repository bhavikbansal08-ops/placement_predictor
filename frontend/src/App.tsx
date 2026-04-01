import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Target } from 'lucide-react';

import { InputForm } from './components/InputForm';
import { PredictionResult as PredictionResultComponent } from './components/PredictionResult';
import { StudentInput, PredictionResult, ModelMetadata } from './types';

function App() {
  const [metadata, setMetadata] = useState<ModelMetadata | null>(null);
  const [formData, setFormData] = useState<StudentInput>({
    branch: '',
    college_tier: '',
    cgpa: 0,
    backlogs: 0,
    coding_skills: 50,
    dsa_score: 50,
    aptitude_score: 50,
    communication_skills: 50,
    ml_knowledge: 50,
    system_design: 50,
    internships: 0,
    projects_count: 0,
    certifications: 0,
    hackathons: 0,
    open_source_contributions: 0,
    extracurriculars: 0,
  });
  
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch metadata on mount
    axios.get('/api/metadata')
      .then((res) => setMetadata(res.data))
      .catch((err) => {
        console.error('Failed to load metadata', err);
        setError('Server is offline. Unable to load model data.');
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await axios.post('/api/predict', formData);
      // add artificial delay to show off loading state/animation gracefully
      setTimeout(() => {
        setResult(res.data);
        setIsLoading(false);
      }, 800);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'An error occurred during prediction');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative bg-slate-950 text-slate-100 font-inter overflow-x-hidden p-6 md:p-12 lg:p-24 selection:bg-blue-500/30">
      
      {/* Background Ornaments */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_450px] gap-12 lg:gap-20 items-stretch">
        
        {/* Left Column: Form Section */}
        <div className="flex flex-col h-full w-full">
          <header className="mb-10 w-full animate-[fade-in_0.5s_ease-out]">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/80 border border-slate-700 backdrop-blur-md mb-6 shadow-inner text-sm font-medium text-slate-300">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              Machine Learning Powered
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-get-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-300 to-pink-400 font-outfit leading-tight mb-4">
              Predict Your Placement & Salary
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
              Feed your academic and technical profile into our dual Gradient Boosting models. We evaluate your resume strength and calculate your likelihood of securing a placement and the expected LPA package.
            </p>
          </header>

          {error && (
            <div className="mb-8 p-4 bg-red-900/30 border border-red-500/50 rounded-xl text-red-200">
              <span className="font-semibold px-2 py-0.5 bg-red-800/80 rounded block max-w-max mb-1 text-xs uppercase tracking-wide">Error</span>
              {error}
            </div>
          )}

          <div className="flex-1 w-full bg-[#111827] rounded-3xl z-10">
              <InputForm 
              formData={formData} 
              setFormData={setFormData}
              metadata={metadata}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />
          </div>
        </div>

        {/* Right Column: Dynamic Output */}
        <div className="w-full flex flex-col justify-start lg:pt-16 items-center lg:items-end z-10">
          <div className="w-full max-w-md lg:sticky lg:top-24">
            {!result ? (
              <div className={`p-8 rounded-2xl border border-slate-700/50 bg-slate-800/30 backdrop-blur-md text-center flex flex-col items-center justify-center min-h-[400px] transition-all duration-300 shadow-xl ${isLoading ? 'opacity-50 blur-sm scale-95' : 'opacity-100 scale-100'}`}>
                <div className="p-4 bg-slate-800 rounded-full mb-6 border border-slate-700 shadow-lg">
                  <Target className="w-8 h-8 text-slate-500" />
                </div>
                <h3 className="text-xl font-semibold text-slate-300 mb-2 font-outfit">Awaiting Inputs</h3>
                <p className="text-slate-500 max-w-[250px] text-sm">Fill out your profile and hit predict to see your expected salary package and placement odds.</p>
              </div>
            ) : (
                <PredictionResultComponent result={result} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
