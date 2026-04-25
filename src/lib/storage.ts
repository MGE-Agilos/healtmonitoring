import { HealthEntry, WeeklyStats } from '@/types/health';

const STORAGE_KEY = 'healthmonitoring_entries';

export function getEntries(): HealthEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveEntry(entry: HealthEntry): void {
  const entries = getEntries();
  const existingIndex = entries.findIndex(e => e.date === entry.date);
  if (existingIndex >= 0) {
    entries[existingIndex] = entry;
  } else {
    entries.push(entry);
  }
  entries.sort((a, b) => b.date.localeCompare(a.date));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function deleteEntry(id: string): void {
  const entries = getEntries().filter(e => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function getEntryByDate(date: string): HealthEntry | null {
  return getEntries().find(e => e.date === date) || null;
}

export function getRecentEntries(days: number): HealthEntry[] {
  const entries = getEntries();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return entries.filter(e => new Date(e.date) >= cutoff);
}

export function computeHealthScore(entry: HealthEntry): number {
  let score = 0;
  const sleepScore =
    entry.sleepHours >= 7 && entry.sleepHours <= 9
      ? 100
      : entry.sleepHours >= 6 && entry.sleepHours <= 10
      ? 75
      : 40;
  score += sleepScore * 0.2;
  score += (entry.sleepQuality / 5) * 100 * 0.15;
  score += ((10 - entry.stressLevel + 1) / 10) * 100 * 0.2;
  score += (entry.energyLevel / 10) * 100 * 0.15;
  score += (entry.mood / 10) * 100 * 0.1;
  score += Math.min(entry.waterIntake / 8, 1) * 100 * 0.1;
  score += Math.min(entry.exerciseMinutes / 30, 1) * 100 * 0.1;
  return Math.round(score);
}

export function computeWeeklyStats(entries: HealthEntry[]): WeeklyStats | null {
  if (entries.length === 0) return null;
  const n = entries.length;
  const avg = (key: keyof HealthEntry) =>
    entries.reduce((sum, e) => sum + (e[key] as number), 0) / n;

  return {
    avgSleepHours: Math.round(avg('sleepHours') * 10) / 10,
    avgSleepQuality: Math.round(avg('sleepQuality') * 10) / 10,
    avgStressLevel: Math.round(avg('stressLevel') * 10) / 10,
    avgEnergyLevel: Math.round(avg('energyLevel') * 10) / 10,
    avgMood: Math.round(avg('mood') * 10) / 10,
    avgWaterIntake: Math.round(avg('waterIntake') * 10) / 10,
    totalExerciseMinutes: entries.reduce((sum, e) => sum + e.exerciseMinutes, 0),
    avgSteps: Math.round(avg('steps')),
    healthScore: Math.round(
      entries.reduce((sum, e) => sum + computeHealthScore(e), 0) / n
    ),
  };
}
