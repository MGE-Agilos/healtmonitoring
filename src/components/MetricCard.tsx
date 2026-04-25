'use client';

interface Props {
  label: string;
  value: string | number;
  unit?: string;
  icon: string;
  color: string;
  subtitle?: string;
}

export default function MetricCard({ label, value, unit, icon, color, subtitle }: Props) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className={`text-2xl font-bold ${color}`}>{value}</span>
            {unit && <span className="text-sm text-gray-400">{unit}</span>}
          </div>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        <span className="text-2xl">{icon}</span>
      </div>
    </div>
  );
}
