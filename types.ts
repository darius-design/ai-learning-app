
export enum Level {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced'
}

export type Difficulty = 'easy' | 'medium' | 'hard';
export type FontSizePreference = 'text-sm' | 'text-base' | 'text-lg' | 'text-xl';

export interface UserPreferences {
  subject: string;
  level: Level;
  goal: string;
  timePerDay: string;
}

export interface UserProfile {
  preferredSubjects: string[];
  mainGoal: string;
  fontSize: FontSizePreference;
  searchHistory: string[];
  favoriteExercises: string[];
}

export interface SavedPlan {
  id: string;
  subject: string;
  date: string;
  plan: LearningPlan;
  prefs: UserPreferences;
}

export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
  estimatedDuration: string;
}

export interface DailySession {
  day: number;
  topic: string;
  activities: string[];
  goals: string[];
}

export interface Exercise {
  id: string;
  question: string;
  type: 'multiple-choice' | 'short-answer';
  options?: string[];
  answer: string;
  explanation: string;
  difficulty: Difficulty;
}

export interface Checkpoint {
  id: string;
  title: string;
  description: string;
  tasks: string[];
}

export interface ReviewTest {
  id: string;
  title: string;
  questions: Exercise[];
}

export interface ProgressMetric {
  category: string;
  value: number;
}

export interface LearningPlan {
  roadmap: RoadmapStep[];
  dailyPlan: DailySession[];
  exercises: Exercise[];
  checkpoints: Checkpoint[];
  reviewTests: ReviewTest[];
  progressTracking: {
    metrics: ProgressMetric[];
    milestones: string[];
  };
}
