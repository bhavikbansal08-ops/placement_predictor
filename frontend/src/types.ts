export interface StudentInput {
  branch: string;
  college_tier: string;
  cgpa: number;
  backlogs: number;
  coding_skills: number;
  dsa_score: number;
  aptitude_score: number;
  communication_skills: number;
  ml_knowledge: number;
  system_design: number;
  internships: number;
  projects_count: number;
  certifications: number;
  hackathons: number;
  open_source_contributions: number;
  extracurriculars: number;
}

export interface PredictionResult {
  placement_status: number;
  placement_probability: number;
  predicted_salary: number | null;
  salary_range_low: number | null;
  salary_range_high: number | null;
  confidence: 'high' | 'medium' | 'low';
  message: string;
}

export interface ModelMetadata {
  branch_classes: string[];
  tier_classes: string[];
  feature_order: string[];
}
