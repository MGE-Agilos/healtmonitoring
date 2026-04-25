'use client';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  icon: string;
  color: string;
  onChange: (v: number) => void;
  marks?: { value: number; label: string }[];
}

export default function SliderInput({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  icon,
  color,
  onChange,
  marks,
}: Props) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <span>{icon}</span> {label}
        </label>
        <span className={`text-lg font-bold ${color}`}>
          {value}
          {unit && <span className="text-sm font-normal text-gray-400 ml-0.5">{unit}</span>}
        </span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="w-full h-2 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #10b981 ${pct}%, #e5e7eb ${pct}%)`,
          }}
        />
      </div>
      {marks && (
        <div className="flex justify-between text-xs text-gray-400 px-0.5">
          {marks.map(m => (
            <span key={m.value}>{m.label}</span>
          ))}
        </div>
      )}
    </div>
  );
}
