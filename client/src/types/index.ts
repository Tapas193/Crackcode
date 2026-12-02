export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  category: string;
  totalQuestions: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  solvedCount?: number;
  completionRate?: number;
  periodCounts?: {
    'thirty-days': number;
    'three-months': number;
    'six-months': number;
    'more-than-six-months': number;
    all: number;
  };
  userStats?: {
    solvedCount: number;
    attemptedCount: number;
    completionRate: number;
  };
}

export interface CodeforcesMapping {
  id?: string;
  url: string;
  name?: string;
  status?: string;
}

export interface Question {
  id: string;
  externalId: string;
  title: string;
  slug: string;
  url: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  acceptanceRate: number;
  frequency?: number;
  timePeriod?: string;
  status: 'UNSOLVED' | 'ATTEMPTED' | 'SOLVED';
  isBookmarked: boolean;
  needsRevision: boolean;
  notes?: string | null;
  solvedAt?: string | null;
  companyCount?: number;
  codeforcesMappings?: CodeforcesMapping[];
  companyAppearances?: {
    company: { id: string; name: string; slug: string; category: string };
    timePeriod: string;
    frequency: number;
  }[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PlanTask {
  id: string;
  taskType: 'PRACTICE' | 'REVISION' | 'MOCK_INTERVIEW' | 'ASSESSMENT';
  status: 'PENDING' | 'COMPLETED' | 'SKIPPED' | 'RESCHEDULED';
  title: string;
  description?: string;
  rescheduledCount: number;
  question?: {
    id: string;
    externalId: string;
    title: string;
    slug: string;
    url: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    acceptanceRate: number;
    isSolved: boolean;
    codeforcesMappings?: CodeforcesMapping[];
  } | null;
}

export interface PlanDay {
  dayNumber: number;
  scheduledDate: string;
  tasks: PlanTask[];
}

export interface PreparationPlan {
  id: string;
  company: { id: string; name: string; slug: string; totalQuestions: number };
  duration: 'THIRTY_DAYS' | 'THREE_MONTHS' | 'SIX_MONTHS';
  dailyHours: number;
  questionsPerDay: number;
  skillLevel: string;
  startDate: string;
  endDate: string;
  status: 'ACTIVE' | 'COMPLETED' | 'PAUSED';
  createdAt: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  days?: PlanDay[];
}

export interface ProgressSummary {
  totalQuestions: number;
  totalCompanies: number;
  totalSolved: number;
  solvedEasy: number;
  solvedMedium: number;
  solvedHard: number;
  attemptedCount: number;
  revisionCount: number;
  bookmarkedCount: number;
  streak: number;
  overallCompletionRate: string;
}

export interface ActivityDay {
  date: string;
  day: string;
  count: number;
}

export interface CompanyProgress {
  id: string;
  name: string;
  slug: string;
  category: string;
  total: number;
  solved: number;
  percentage: number;
}

