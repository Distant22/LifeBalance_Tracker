export enum Tab {
  DASHBOARD = 'DASHBOARD',
  TRACK = 'TRACK',
  STATS = 'STATS',
  MEMO = 'MEMO',
  GOALS = 'GOALS',
}

export enum ExpenseCategory {
  TRANSPORT = '交通',
  DAILY = '生活用品',
  FOOD = '食物',
  EXTRA = '額外支出',
  OTHER = '其他',
}

export enum ExerciseType {
  GYM = '健身房',
  RUNNING = '跑步',
}

export interface FoodLog {
  id: string;
  date: string; // ISO Date String
  timestamp: number;
  name: string;
  calories: number;
  protein: number;
  fat: number;
  imageUrl?: string;
  isAiGenerated: boolean;
}

export interface ExerciseLog {
  id: string;
  date: string;
  timestamp: number;
  type: ExerciseType;
  durationMinutes: number;
}

export interface ExpenseLog {
  id: string;
  date: string;
  timestamp: number;
  category: ExpenseCategory;
  amount: number;
  note?: string;
}

export interface MemoItem {
  id: string;
  text: string;
  completed: boolean;
  timestamp: number;
}

export interface UserGoals {
  monthlyBudget: number;
  weeklyBudget: number;
  monthlyExerciseMinutes: number;
  weeklyExerciseMinutes: number;
  dailyCalories: number;
  dailyProtein: number;
  dailyFat: number;
}

export interface UserProfile {
  name: string;
  avatarUrl?: string; // Base64 or URL
  bannerUrl?: string; // Base64 or URL
}

export interface FoodAnalysisResult {
  foodName: string;
  calories: number;
  protein: number;
  fat: number;
}
