export interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  skills: string[];
  targetCompanies: string[];
  experienceLevel: "fresher" | "junior" | "mid" | "senior";
  streak: number;
  totalInterviews: number;
  averageScore: number;
  weakAreas: string[];
  isPremium: boolean;
}

export interface Question {
  _id: string;
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  companies: string[];
  tags: string[];
  type: "coding" | "hr" | "system-design";
  starterCode: { javascript: string; python: string; java: string };
  hints: string[];
  timeComplexity: string;
  spaceComplexity: string;
}

export interface Submission {
  question?: string;
  code?: string;
  language?: string;
  answer?: string;
  score: number;
  feedback: string;
  passed?: boolean;
}

export interface Interview {
  _id: string;
  type: "coding" | "hr" | "mixed";
  status: "in-progress" | "completed" | "abandoned";
  questions: Question[];
  company: string;
  overallScore: number;
  submissions: Submission[];
  evaluation?: CodeEvaluation;
  createdAt: string;
  completedAt?: string;
  duration: number;
}

export interface CodeEvaluation {
  score: number;
  correctness: number;
  timeComplexity: string;
  spaceComplexity: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  overallFeedback: string;
}

export interface HREvaluation {
  score: number;
  confidenceScore: number;
  clarityScore: number;
  contentScore: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  improvedAnswer: string;
  feedback: string;
}

export interface DashboardStats {
  totalInterviews: number;
  averageScore: number;
  streak: number;
  recentInterviews: Interview[];
  scoreOverTime: { date: string; score: number; type: string }[];
  weakAreas: { topic: string; avgScore: number; count: number }[];
  heatmapData: { topic: string; score: number; count: number }[];
}

export interface StudyPlan {
  _id: string;
  title: string;
  weakAreas: string[];
  completionPercentage: number;
  days: {
    day: number;
    topic: string;
    description: string;
    problems: Question[];
    resources: { title: string; url: string }[];
    completed: boolean;
    estimatedHours?: number;
  }[];
}
