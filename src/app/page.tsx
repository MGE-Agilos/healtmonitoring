'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getEntries, computeHealthScore, computeWeeklyStats, getRecentEntries } from '@/lib/storage';
import { HealthEntry, WeeklyStats } from '@/types/health';
import MetricCard from '@/components/MetricCard';
import ScoreRing from '@/components/ScoreRing';
import {
  SleepEnergyChart,
  StressMoodChart,
  ScoreBarChart,
  HealthRadarChart,
} from '@/components/Charts';

function fmtShort(dateStr: string): string {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default function Dashboard() {
  const [entries, setEntries] = useState<HealthEntry[]>([]);
  const [stats, setStats] = useState<WeeklyStats | null>(null);
  const [todayEntry, setTodayEntry] = useState<HealthEntry | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const all = getEntries();
    setEntries(all);
    const today = new Date().toISOString().split('T')[0];
    setTodayEntry(all.find(e => e.date === today) || null);
    setStats(computeWeeklyStats(getRecentEntries(7)));
  }, []);

  if (!mounted) return null;

  const chartData = [...entries]
    .slice(0, 14)
    .reverse()
    .map(e => ({
      date: fmtShort(e.date),
      sleep: e.sleepHours,
      stress: e.stressLevel,
      energy: e.energyLevel,
      mood: e.mood,
      score: computeHealthScore(e),
    }));

  const radarData = todayEntry
    ? [
        { metric: 'Sleep', value: (todayEntry.sleepHours / 9) * 100 },
        { metric: 'Energy', value: (todayEntry.energyLevel / 10) * 100 },
        { metric: 'Mood', value: (todayEntry.mood / 10) * 100 },
        { metric: 'Hydration', value: Math.min((todayEntry.waterIntake / 8) * 100, 100) },
        { metric: 'Exercise', value: Math.min((todayEntry.exerciseMinutes / 30) * 100, 100) },
        { metric: 'Low Stress', value: ((10 - todayEntry.stressLevel + 1) / 10) * 100 },
      ]
    : [];

  const todayScore = todayEntry ? computeHealthScore(todayEntry) : null;

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6">
        <div className="text-6xl">💚</div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome to HealthMonitor</h1>
        <p className="text-gray-500 max-w-md">
          Start tracking your daily health metrics — sleep, stress, energy, mood and more.
          Your personal wellness dashboard awaits.
        </p>
        <Link
          href="/entry/"
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold transition-colors text-lg"
        >
          Log Today&apos;s Health ✏️
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
        <Link
          href="/entry/"
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-medium transition-colors text-sm"
        >
          {todayEntry ? 'Update Today' : 'Log Today'} ✏️
        </Link>
      </div>

      {todayEntry && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h2 className="font-semibold text-gray-700 mb-4">Today&apos;s Overview</h2>
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <div className="flex flex-col items-center">
              <p className="text-sm text-gray-500 mb-3">Health Score</p>
              {todayScore !== null && <ScoreRing score={todayScore} size={140} />}
            </div>
            <div className="flex-1 h-64 w-full">
              <HealthRadarChart data={radarData} />
            </div>
          </div>
        </div>
      )}

      {stats && (
        <div>
          <h2 className="font-semibold text-gray-700 mb-3">Last 7 Days</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <MetricCard label="Avg Sleep" value={stats.avgSleepHours} unit="h" icon="😴" color="text-blue-600" subtitle={`Quality: ${stats.avgSleepQuality}/5`} />
            <MetricCard label="Avg Stress" value={stats.avgStressLevel} unit="/10" icon="😤" color="text-red-500" subtitle="Lower is better" />
            <MetricCard label="Avg Energy" value={stats.avgEnergyLevel} unit="/10" icon="⚡" color="text-yellow-500" />
            <MetricCard label="Avg Mood" value={stats.avgMood} unit="/10" icon="😊" color="text-purple-500" />
            <MetricCard label="Avg Water" value={stats.avgWaterIntake} unit=" glasses" icon="💧" color="text-cyan-500" />
            <MetricCard label="Exercise" value={stats.totalExerciseMinutes} unit=" min" icon="🏃" color="text-orange-500" subtitle="Total this week" />
            <MetricCard label="Avg Steps" value={stats.avgSteps.toLocaleString()} icon="👟" color="text-green-600" />
            <MetricCard label="Health Score" value={stats.healthScore} unit="/100" icon="💚" color="text-emerald-600" subtitle="Weekly average" />
          </div>
        </div>
      )}

      {chartData.length > 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h3 className="font-semibold text-gray-700 mb-4">Sleep &amp; Energy Trend</h3>
            <SleepEnergyChart data={chartData} />
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h3 className="font-semibold text-gray-700 mb-4">Stress &amp; Mood Trend</h3>
            <StressMoodChart data={chartData} />
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm lg:col-span-2">
            <h3 className="font-semibold text-gray-700 mb-4">Health Score Over Time</h3>
            <ScoreBarChart data={chartData} />
          </div>
        </div>
      )}

      {stats && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h2 className="font-semibold text-gray-700 mb-4">💡 Weekly Insights</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {stats.avgSleepHours < 7 && (
              <div className="p-3 bg-blue-50 rounded-xl text-sm text-blue-800">
                😴 You&apos;re averaging {stats.avgSleepHours}h sleep. Aim for 7–9h for optimal recovery.
              </div>
            )}
            {stats.avgSleepHours >= 7 && (
              <div className="p-3 bg-green-50 rounded-xl text-sm text-green-800">
                ✅ Great sleep average of {stats.avgSleepHours}h this week!
              </div>
            )}
            {stats.avgStressLevel >= 7 && (
              <div className="p-3 bg-red-50 rounded-xl text-sm text-red-800">
                😤 High stress ({stats.avgStressLevel}/10). Consider relaxation techniques or a lighter workload.
              </div>
            )}
            {stats.avgStressLevel <= 4 && (
              <div className="p-3 bg-green-50 rounded-xl text-sm text-green-800">
                🧘 Excellent stress management this week (avg {stats.avgStressLevel}/10).
              </div>
            )}
            {stats.avgWaterIntake < 6 && (
              <div className="p-3 bg-cyan-50 rounded-xl text-sm text-cyan-800">
                💧 Averaging {stats.avgWaterIntake} glasses of water — aim for 8+ per day.
              </div>
            )}
            {stats.totalExerciseMinutes < 150 && (
              <div className="p-3 bg-orange-50 rounded-xl text-sm text-orange-800">
                🏃 {stats.totalExerciseMinutes} min exercise this week. WHO recommends 150 min/week.
              </div>
            )}
            {stats.totalExerciseMinutes >= 150 && (
              <div className="p-3 bg-green-50 rounded-xl text-sm text-green-800">
                🏆 You hit the 150 min/week exercise goal ({stats.totalExerciseMinutes} min)!
              </div>
            )}
            {stats.avgEnergyLevel < 5 && (
              <div className="p-3 bg-yellow-50 rounded-xl text-sm text-yellow-800">
                ⚡ Low energy this week. Focus on sleep quality, nutrition, and hydration.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
