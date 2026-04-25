'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getEntries, deleteEntry, computeHealthScore } from '@/lib/storage';
import { HealthEntry } from '@/types/health';
import ScoreRing from '@/components/ScoreRing';

function fmtDate(dateStr: string): string {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function fmtShort(dateStr: string): string {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

interface MetricBadgeProps {
  icon: string;
  label: string;
  value: string;
  color: string;
}

function MetricBadge({ icon, label, value, color }: MetricBadgeProps) {
  return (
    <div className="flex flex-col items-center bg-gray-50 rounded-xl p-2 min-w-[60px]">
      <span className="text-base">{icon}</span>
      <span className={`text-sm font-bold ${color}`}>{value}</span>
      <span className="text-xs text-gray-400">{label}</span>
    </div>
  );
}

export default function HistoryPage() {
  const [entries, setEntries] = useState<HealthEntry[]>([]);
  const [mounted, setMounted] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    setEntries(getEntries());
  }, []);

  function handleDelete(id: string) {
    deleteEntry(id);
    setEntries(getEntries());
    setConfirmDelete(null);
  }

  if (!mounted) return null;

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-6 text-center">
        <span className="text-6xl">📅</span>
        <h1 className="text-2xl font-bold text-gray-900">No entries yet</h1>
        <p className="text-gray-500 max-w-sm">
          Start logging your daily health metrics to see your history here.
        </p>
        <Link
          href="/entry/"
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold transition-colors"
        >
          Log First Entry ✏️
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Health History</h1>
          <p className="text-gray-500 text-sm mt-1">{entries.length} {entries.length === 1 ? 'entry' : 'entries'} recorded</p>
        </div>
        <Link
          href="/entry/"
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-medium transition-colors text-sm"
        >
          + Log Today
        </Link>
      </div>

      <div className="space-y-4">
        {entries.map(entry => {
          const score = computeHealthScore(entry);
          return (
            <div key={entry.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-start gap-4 p-5">
                <div className="shrink-0">
                  <ScoreRing score={score} size={80} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm sm:text-base">
                        {fmtDate(entry.date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/entry/?date=${entry.date}`}
                        className="text-xs text-emerald-600 hover:text-emerald-700 font-medium px-2 py-1 rounded-lg hover:bg-emerald-50 transition-colors"
                      >
                        Edit
                      </Link>
                      {confirmDelete === entry.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(entry.id)}
                            className="text-xs text-red-600 font-medium px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 transition-colors"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDelete(null)}
                            className="text-xs text-gray-500 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDelete(entry.id)}
                          className="text-xs text-gray-400 hover:text-red-500 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <MetricBadge icon="😴" label="Sleep" value={`${entry.sleepHours}h`} color="text-blue-600" />
                    <MetricBadge icon="😤" label="Stress" value={`${entry.stressLevel}/10`} color="text-red-500" />
                    <MetricBadge icon="⚡" label="Energy" value={`${entry.energyLevel}/10`} color="text-yellow-500" />
                    <MetricBadge icon="😊" label="Mood" value={`${entry.mood}/10`} color="text-purple-500" />
                    <MetricBadge icon="💧" label="Water" value={`${entry.waterIntake}gl`} color="text-cyan-500" />
                    <MetricBadge icon="🏃" label="Exercise" value={`${entry.exerciseMinutes}m`} color="text-orange-500" />
                    <MetricBadge icon="👟" label="Steps" value={entry.steps >= 1000 ? `${(entry.steps / 1000).toFixed(1)}k` : String(entry.steps)} color="text-green-600" />
                  </div>

                  {entry.notes && (
                    <p className="mt-3 text-sm text-gray-500 italic border-l-2 border-gray-200 pl-3">
                      {entry.notes}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {entries.length >= 5 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-semibold text-gray-700 mb-3">All-time Summary</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-emerald-600">
                {Math.round(entries.reduce((s, e) => s + computeHealthScore(e), 0) / entries.length)}
              </p>
              <p className="text-xs text-gray-500">Avg Score</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {(entries.reduce((s, e) => s + e.sleepHours, 0) / entries.length).toFixed(1)}h
              </p>
              <p className="text-xs text-gray-500">Avg Sleep</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-500">
                {entries.reduce((s, e) => s + e.exerciseMinutes, 0)} min
              </p>
              <p className="text-xs text-gray-500">Total Exercise</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-500">
                {(entries.reduce((s, e) => s + e.mood, 0) / entries.length).toFixed(1)}/10
              </p>
              <p className="text-xs text-gray-500">Avg Mood</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
