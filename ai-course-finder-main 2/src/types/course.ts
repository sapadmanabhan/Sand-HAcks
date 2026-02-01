export interface Course {
  id: string;
  name: string;
  provider: string;
  cost: number;
  totalHours: number;
  format: 'Live Online' | 'Self-paced' | 'One-on-One' | 'Mixed';
  improvementPromise: string;
  duration: string;
  classSize: string;
  guarantee: 'Full' | 'Partial' | 'None';
  credibility: 'Low' | 'Medium' | 'High';
  successRate: number;
  costPerHour: number;
  features: string[];
  providerInfo: string;
  guaranteeConditions: string;
  link: string;
}

export interface UserPreferences {
  exam: 'SAT' | 'MCAT' | 'LSAT';
  maxBudget: number | null;
  targetImprovement: number | null;
  hoursPerWeek: number | null;
  weeksUntilExam: number | null;
  preferredFormat: string;
  // Advanced
  providerPreference?: string;
  guaranteeRequired?: 'Yes' | 'No' | "Doesn't matter";
  maxClassSize?: number | null;
  courseDuration?: string;
  filterSelfPaced?: boolean;
  onlyMoneyBack?: boolean;
}
