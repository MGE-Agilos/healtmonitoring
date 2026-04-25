'use client';

interface ChartDataPoint {
  date: string;
  sleep?: number;
  stress?: number;
  energy?: number;
  mood?: number;
  score?: number;
}

interface RadarPoint {
  metric: string;
  value: number;
}

const VW = 460;
const PAD = { t: 12, r: 20, b: 38, l: 36 };

function iW() { return VW - PAD.l - PAD.r; }
function iH(h: number) { return h - PAD.t - PAD.b; }

type DataKey = 'sleep' | 'stress' | 'energy' | 'mood' | 'score';

function xIndices(n: number): number[] {
  if (n <= 7) return Array.from({ length: n }, (_, i) => i);
  const step = Math.floor(n / 6);
  const idxs: number[] = [];
  for (let i = 0; i < n; i += step) idxs.push(i);
  if (idxs[idxs.length - 1] !== n - 1) idxs.push(n - 1);
  return [...new Set(idxs)];
}

interface LineSeries {
  key: DataKey;
  color: string;
  label: string;
}

function LineChart({
  data,
  series,
  yMin,
  yMax,
  h,
}: {
  data: ChartDataPoint[];
  series: LineSeries[];
  yMin?: number;
  yMax?: number;
  h: number;
}) {
  const n = data.length;
  const innerW = iW();
  const innerH = iH(h);

  const allVals = series.flatMap(s =>
    data.map(d => d[s.key]).filter((v): v is number => v != null)
  );
  const min = yMin ?? Math.max(0, Math.floor(Math.min(...allVals) - 0.5));
  const max = yMax ?? Math.ceil(Math.max(...allVals) + 0.5);
  const range = max - min || 1;

  const sx = (i: number) => PAD.l + (n > 1 ? (i / (n - 1)) * innerW : innerW / 2);
  const sy = (v: number) => PAD.t + innerH * (1 - (v - min) / range);

  const yTicks = Array.from({ length: 5 }, (_, i) => min + (i * (max - min)) / 4);
  const xIdx = xIndices(n);

  const buildPath = (key: DataKey) =>
    data
      .map((d, i) => {
        const v = d[key];
        if (v == null) return '';
        return `${i === 0 ? 'M' : 'L'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`;
      })
      .filter(Boolean)
      .join(' ');

  return (
    <svg viewBox={`0 0 ${VW} ${h}`} width="100%" height={h} className="overflow-visible">
      {yTicks.map((t, i) => (
        <g key={i}>
          <line x1={PAD.l} y1={sy(t)} x2={VW - PAD.r} y2={sy(t)} stroke="#f3f4f6" strokeWidth="1" />
          <text x={PAD.l - 4} y={sy(t) + 4} textAnchor="end" fontSize="10" fill="#9ca3af">
            {t % 1 === 0 ? t : t.toFixed(1)}
          </text>
        </g>
      ))}
      {xIdx.map(i => (
        <text key={i} x={sx(i)} y={h - PAD.b + 14} textAnchor="middle" fontSize="10" fill="#9ca3af">
          {data[i].date}
        </text>
      ))}
      {series.map(s => (
        <path
          key={s.key}
          d={buildPath(s.key)}
          fill="none"
          stroke={s.color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {series.map((s, i) => (
        <g key={s.key} transform={`translate(${PAD.l + i * 130}, ${h - 4})`}>
          <rect x="0" y="-4" width="14" height="3" fill={s.color} rx="1.5" />
          <text x="18" y="0" fontSize="10" fill="#6b7280">{s.label}</text>
        </g>
      ))}
    </svg>
  );
}

export function SleepEnergyChart({ data }: { data: ChartDataPoint[] }) {
  return (
    <LineChart
      data={data}
      series={[
        { key: 'sleep', color: '#3b82f6', label: 'Sleep (h)' },
        { key: 'energy', color: '#f59e0b', label: 'Energy /10' },
      ]}
      yMin={0}
      yMax={12}
      h={220}
    />
  );
}

export function StressMoodChart({ data }: { data: ChartDataPoint[] }) {
  return (
    <LineChart
      data={data}
      series={[
        { key: 'stress', color: '#ef4444', label: 'Stress /10' },
        { key: 'mood', color: '#8b5cf6', label: 'Mood /10' },
      ]}
      yMin={0}
      yMax={10}
      h={220}
    />
  );
}

export function ScoreBarChart({ data }: { data: ChartDataPoint[] }) {
  const h = 200;
  const innerW = iW();
  const innerH = iH(h);
  const n = data.length;
  const barW = Math.max(4, innerW / n - 3);
  const sx = (i: number) => PAD.l + (i / n) * innerW + 1.5;
  const sy = (v: number) => PAD.t + innerH * (1 - v / 100);
  const xIdx = xIndices(n);

  return (
    <svg viewBox={`0 0 ${VW} ${h}`} width="100%" height={h} className="overflow-visible">
      {[0, 25, 50, 75, 100].map((t, i) => (
        <g key={i}>
          <line x1={PAD.l} y1={sy(t)} x2={VW - PAD.r} y2={sy(t)} stroke="#f3f4f6" strokeWidth="1" />
          <text x={PAD.l - 4} y={sy(t) + 4} textAnchor="end" fontSize="10" fill="#9ca3af">{t}</text>
        </g>
      ))}
      {xIdx.map(i => (
        <text
          key={i}
          x={sx(i) + barW / 2}
          y={h - PAD.b + 14}
          textAnchor="middle"
          fontSize="10"
          fill="#9ca3af"
        >
          {data[i].date}
        </text>
      ))}
      {data.map((d, i) => {
        const score = d.score ?? 0;
        const x = sx(i);
        const y = sy(score);
        const bH = Math.max(0, PAD.t + innerH - y);
        const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
        return <rect key={i} x={x} y={y} width={barW} height={bH} fill={color} rx="2" opacity="0.85" />;
      })}
    </svg>
  );
}

export function HealthRadarChart({ data }: { data: RadarPoint[] }) {
  if (data.length === 0) return null;
  const W = 300, H = 240;
  const cx = W / 2, cy = H / 2 + 5;
  const R = 88;
  const n = data.length;
  const angle = (i: number) => (2 * Math.PI * i) / n - Math.PI / 2;
  const px = (i: number, r: number) => cx + Math.cos(angle(i)) * r;
  const py = (i: number, r: number) => cy + Math.sin(angle(i)) * r;

  const gridPoly = (frac: number) =>
    Array.from(
      { length: n },
      (_, i) => `${px(i, R * frac).toFixed(1)},${py(i, R * frac).toFixed(1)}`
    ).join(' ');

  const dataPoly = data
    .map((d, i) => {
      const r = R * Math.max(0.02, Math.min(1, d.value / 100));
      return `${px(i, r).toFixed(1)},${py(i, r).toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" className="overflow-visible">
      {[0.25, 0.5, 0.75, 1].map((f, i) => (
        <polygon key={i} points={gridPoly(f)} fill="none" stroke="#e5e7eb" strokeWidth="1" />
      ))}
      {Array.from({ length: n }, (_, i) => (
        <line key={i} x1={cx} y1={cy} x2={px(i, R)} y2={py(i, R)} stroke="#e5e7eb" strokeWidth="1" />
      ))}
      <polygon points={dataPoly} fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeWidth="2" />
      {data.map((d, i) => {
        const r = R * Math.max(0.02, Math.min(1, d.value / 100));
        return <circle key={i} cx={px(i, r).toFixed(1)} cy={py(i, r).toFixed(1)} r="4" fill="#10b981" />;
      })}
      {data.map((d, i) => (
        <text
          key={i}
          x={px(i, R + 18).toFixed(1)}
          y={(py(i, R + 18) + 4).toFixed(1)}
          textAnchor="middle"
          fontSize="11"
          fill="#6b7280"
          fontWeight="500"
        >
          {d.metric}
        </text>
      ))}
    </svg>
  );
}
