import { BookOpen, Code2, Briefcase, GraduationCap } from 'lucide-react';
import type { Dispatch, SetStateAction, ChangeEvent, FormEvent } from 'react';
import { StudentInput, ModelMetadata } from '../types';

interface InputFormProps {
  formData: StudentInput;
  setFormData: Dispatch<SetStateAction<StudentInput>>;
  metadata: ModelMetadata | null;
  onSubmit: (e: FormEvent) => void;
  isLoading: boolean;
}

export function InputForm({ formData, setFormData, metadata, onSubmit, isLoading }: InputFormProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let parsedValue: string | number = value;

    if (type === 'number' || type === 'range') {
      parsedValue = value === '' ? 0 : Number(value);
    }
    setFormData((prev) => ({ ...prev, [name]: parsedValue }));
  };

  const SectionTitle = ({ icon: Icon, title }: { icon: any; title: string }) => (
    <div className="flex items-center gap-2 mb-6 mt-8 w-full border-b border-slate-700/50 pb-2">
      <Icon className="w-5 h-5 text-blue-400" />
      <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-xl w-full">
      
      {/* 1. Academic Details */}
      <SectionTitle icon={GraduationCap} title="Academic Details" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="label-text">Branch</label>
          <select name="branch" value={formData.branch} onChange={handleChange} required className="input-field">
            <option value="" disabled>Select Branch</option>
            {metadata?.branch_classes.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-text">College Tier</label>
          <select name="college_tier" value={formData.college_tier} onChange={handleChange} required className="input-field">
            <option value="" disabled>Select Tier</option>
            {metadata?.tier_classes.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-text">CGPA (0 - 10)</label>
          <input type="number" name="cgpa" value={formData.cgpa || ''} onChange={handleChange} min="0" max="10" step="0.01" required className="input-field" placeholder="e.g. 8.5" />
        </div>
        <div>
          <label className="label-text">Backlogs</label>
          <input type="number" name="backlogs" value={formData.backlogs} onChange={handleChange} min="0" required className="input-field" />
        </div>
      </div>

      {/* 2. Core Skills */}
      <SectionTitle icon={Code2} title="Skill Metrics" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        {[
          { key: 'coding_skills', label: 'Coding Skills' },
          { key: 'dsa_score', label: 'DSA Score' },
          { key: 'aptitude_score', label: 'Aptitude Score' },
          { key: 'communication_skills', label: 'Communication Skills' },
          { key: 'ml_knowledge', label: 'ML Knowledge' },
          { key: 'system_design', label: 'System Design' }
        ].map((skill) => (
          <div key={skill.key} className="space-y-2">
            <div className="flex justify-between">
              <label className="label-text mb-0">{skill.label}</label>
              <span className="text-sm font-medium text-blue-400">{formData[skill.key as keyof StudentInput]} / 100</span>
            </div>
            <input type="range" name={skill.key} value={formData[skill.key as keyof StudentInput]} onChange={handleChange} min="0" max="100" className="w-full" />
          </div>
        ))}
      </div>

      {/* 3. Experience */}
      <SectionTitle icon={Briefcase} title="Experience & Achievements" />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
        {[
          { key: 'internships', label: 'Internships' },
          { key: 'projects_count', label: 'Total Projects' },
          { key: 'certifications', label: 'Certifications' },
          { key: 'hackathons', label: 'Hackathons Won/Participated' },
          { key: 'open_source_contributions', label: 'Open Source PRs' },
          { key: 'extracurriculars', label: 'Extracurricular Roles' }
        ].map((item) => (
          <div key={item.key}>
            <label className="label-text">{item.label}</label>
            <input type="number" name={item.key} value={formData[item.key as keyof StudentInput]} onChange={handleChange} min="0" required className="input-field py-2" />
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-700/50">
        <button type="submit" disabled={isLoading} className="btn-primary w-full md:w-auto px-10 text-lg flex items-center justify-center gap-2">
          {isLoading ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
             <BookOpen className="w-5 h-5" />
          )}
          {isLoading ? 'Predicting...' : 'Predict Placement & Salary'}
        </button>
      </div>
    </form>
  );
}
