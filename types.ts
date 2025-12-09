
export interface Exercise {
  id: string;
  date: string; // ISO Date string YYYY-MM-DD
  name: string;
  sets: number;
  reps: number;
  weight: number;
  quality: number; // 1-5
  notes?: string;
}

export interface ProteinLog {
  date: string; // ISO Date string YYYY-MM-DD
  amount: number; // grams
}

export interface WeightLog {
  date: string; // ISO Date string YYYY-MM-DD
  weight: number; // kg
  bodyFatPercentage?: number;
  muscleMass?: number; // lbs
}

export interface UserSettings {
  dailyProteinGoal: number;
  userName: string;
  currentWeight?: number; // kg
  currentBodyFat?: number;
  currentMuscleMass?: number; // lbs
}

export type AppView = 'dashboard' | 'workouts' | 'nutrition' | 'coach';

export interface DailyStat {
  date: string;
  dayName: string;
  protein: number;
  workoutVolume: number;
  avgQuality: number;
}
