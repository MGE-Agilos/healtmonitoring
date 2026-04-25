'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { saveEntry, getEntryByDate, computeHealthScore } from '@/lib/storage';
import { HealthEntry } from '@/types/health';
import SliderInput from '@/components/SliderInput';

const defaultForm = {
  sleepHours: 7,
  sleepQuality: 3,
  stressLevel: 5,
  energyLevel: 5,
  mood: 5,
  waterIntake: 6,
  exerciseMinutes: 0,
  steps: 5000,
  notes: '',
};

function fmtDate(dateStr: string): string {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function EntryForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [date, setDate] = useState('');
  const [form, setForm] = useState(defaultForm);
  const [saved, setSaved] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const paramDate = searchParams?.get('date');
    const initialDate = paramDate || new Date().toISOString().split('T')[0];
    setDate(initialDate);
    const existing = getEntryByDate(initialDate);
    if (existing) {
      setForm({
        sleepHours: existing.sleepHours,
        sleepQuality: existing.sleepQuality,
        stressLevel: existing.stressLevel,
        energyLevel: existing.energyLevel,
        mood: existing.mood,
        waterIntake: existing.waterIntake,
        exerciseMinutes: existing.exerciseMinutes,
        steps: existing.steps,
        notes: existing.notes,
      });
      setIsEdit(true);
    }
  }, [searchParams]);

  function handleDateChange(d: string) {
    setDate(d);
    const existing = getEntryByDate(d);
    if (existing) {
      setForm({
        sleepHours: existing.sleepHours,
        sleepQuality: existing.sleepQuality,
        stressLevel: existing.stressLevel,
        energyLevel: existing.energyLevel,
        mood: existing.mood,
        waterIntake: existing.waterIntake,
        exerciseMinutes: existing.exerciseMinutes,
        steps: existing.steps,
        notes: existing.notes,
      });
      setIsEdit(true);
    } else {
      setForm(defaultForm);
      setIsEdit(false);
    }
  }

  function handleSave() {
    const entry: HealthEntry = {
      id: `${date}-${Date.now()}`,
      date,
      ...form,
      createdAt: new Date().toISOString(),
    };
    saveEntry(entry);
    setSaved(true);
    setTimeout(() => router.push('/'), 1200);
  }

  const previewScore = computeHealthScore({ ...form, id: '', date, createdAt: '' });

  if (!mounted) return null;

  const scoreColor =
    previewScore >= 75 ? 'text-emerald-600' : previewScore >= 50 ? 'text-yellow-500' : 'text-red-500';

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? 'Update Health Entry' : 'Log Daily Health'}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {isEdit ? 'Editing entry for ' : 'Logging metrics for '}
          <strong>{date ? fmtDate(date) : ''}</strong>
        </p>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
        <label className="block text-sm font-medium text-gray-700 mb-2">📅 Date</label>
        <input
          type="date"
          value={date}
          max={new Date().toISOString().split('T')[0]}
          onChange={e => handleDateChange(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-6">
        <h2 className="font-semibold text-gray-800">😴 Sleep</h2>
        <SliderInput
          label="Sleep Duration" value={form.sleepHours} min={0} max={12} step={0.5}
          unit="h" icon="🕐" color="text-blue-600"
          onChange={v => setForm(f => ({ ...f, sleepHours: v }))}
          marks={[{ value: 0, label: '0h' }, { value: 6, label: '6h' }, { value: 9, label: '9h' }, { value: 12, label: '12h' }]}
        />
        <SliderInput
          label="Sleep Quality" value={form.sleepQuality} min={1} max={5}
          icon="⭐" color="text-blue-600"
          onChange={v => setForm(f => ({ ...f, sleepQuality: v }))}
          marks={[{ value: 1, label: 'Poor' }, { value: 3, label: 'OK' }, { value: 5, label: 'Great' }]}
        />
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-6">
        <h2 className="font-semibold text-gray-800">🧠 Mental Wellbeing</h2>
        <SliderInput
          label="Stress Level" value={form.stressLevel} min={1} max={10}
          icon="😤" color="text-red-500"
          onChange={v => setForm(f => ({ ...f, stressLevel: v }))}
          marks={[{ value: 1, label: 'Very low' }, { value: 5, label: 'Moderate' }, { value: 10, label: 'Very high' }]}
        />
        <SliderInput
          label="Energy Level" value={form.energyLevel} min={1} max={10}
          icon="⚡" color="text-yellow-500"
          onChange={v => setForm(f => ({ ...f, energyLevel: v }))}
          marks={[{ value: 1, label: 'Exhausted' }, { value: 5, label: 'Moderate' }, { value: 10, label: 'Full energy' }]}
        />
        <SliderInput
          label="Mood" value={form.mood} min={1} max={10}
          icon="😊" color="text-purple-500"
          onChange={v => setForm(f => ({ ...f, mood: v }))}
          marks={[{ value: 1, label: 'Very low' }, { value: 5, label: 'Neutral' }, { value: 10, label: 'Excellent' }]}
        />
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-6">
        <h2 className="font-semibold text-gray-800">💪 Physical Activity</h2>
        <SliderInput
          label="Exercise" value={form.exerciseMinutes} min={0} max={180} step={5}
          unit=" min" icon="🏃" color="text-orange-500"
          onChange={v => setForm(f => ({ ...f, exerciseMinutes: v }))}
          marks={[{ value: 0, label: '0' }, { value: 30, label: '30m' }, { value: 60, label: '1h' }, { value: 180, label: '3h' }]}
        />
        <SliderInput
          label="Steps" value={form.steps} min={0} max={20000} step={500}
          icon="👟" color="text-green-600"
          onChange={v => setForm(f => ({ ...f, steps: v }))}
          marks={[{ value: 0, label: '0' }, { value: 5000, label: '5k' }, { value: 10000, label: '10k' }, { value: 20000, label: '20k' }]}
        />
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h2 className="font-semibold text-gray-800 mb-6">💧 Hydration</h2>
        <SliderInput
          label="Water Intake" value={form.waterIntake} min={0} max={15}
          unit=" glasses" icon="💧" color="text-cyan-500"
          onChange={v => setForm(f => ({ ...f, waterIntake: v }))}
          marks={[{ value: 0, label: '0' }, { value: 4, label: '4' }, { value: 8, label: '8 (ideal)' }, { value: 15, label: '15' }]}
        />
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h2 className="font-semibold text-gray-800 mb-3">📝 Notes</h2>
        <textarea
          value={form.notes}
          onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
          placeholder="Any observations, symptoms, how you felt today..."
          rows={3}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-400 placeholder-gray-400"
        />
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <p className="text-sm text-gray-500">Preview Health Score</p>
          <p className={`text-4xl font-bold ${scoreColor}`}>
            {previewScore}
            <span className="text-base text-gray-400">/100</span>
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saved}
          className={`px-8 py-3 rounded-xl font-semibold text-white transition-all text-lg ${
            saved
              ? 'bg-emerald-400 cursor-default'
              : 'bg-emerald-500 hover:bg-emerald-600 active:scale-95'
          }`}
        >
          {saved ? '✅ Saved!' : isEdit ? 'Update Entry' : 'Save Entry'}
        </button>
      </div>
    </div>
  );
}

export default function EntryPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-gray-400">Loading...</div>}>
      <EntryForm />
    </Suspense>
  );
}
