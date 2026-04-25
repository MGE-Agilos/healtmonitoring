export interface HealthEntry {
  id: string;
  date: string;
  sleepHours: number;
  sleepQuality: number;
  stressLevel: number;
  energyLevel: number;
  mood: number;
  waterIntake: number;
  exerciseMinutes: number;
  steps: number;
  notes: string;
  createdAt: string;
}

export interface WeeklyStats {
  avgSleepHours: number;
  avgSleepQuality: number;
  avgStressLevel: number;
  avgEnergyLevel: number;
  avgMood: number;
  avgWaterIntake: number;
  totalExerciseMinutes: number;
  avgSteps: number;
  healthScore: number;
}

export type MetricKey = keyof Omit<HealthEntry, 'id' | 'date' | 'notes' | 'createdAt'>;
