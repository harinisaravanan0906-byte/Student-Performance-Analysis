import { useState } from 'react';

interface BarDatum {
  label: string;
  value: number;
  sublabel?: string;
}

interface BarChartProps {
  data: BarDatum[];
  color?: string;
  suffix?: string;
  max?: number;
}

export function BarChart({ data, color = '#0284c7', suffix = '', max }: BarChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const maxValue = max ?? Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="flex h-56 items-end gap-2 sm:gap-3">
      {data.map((d, i) => {
        const pct = (d.value / maxValue) * 100;
        return (
          <div
            key={d.label}
            className="group relative flex h-full flex-1 flex-col justify-end"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            {hover === i && (
              <div className="absolute -top-2 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg">
                {d.value.toFixed(1)}
                {suffix}
                {d.sublabel && <span className="ml-1 text-slate-300">· {d.sublabel}</span>}
              </div>
            )}
            <div
              className="w-full rounded-t-md transition-all duration-300 ease-out"
              style={{
                height: `${Math.max(pct, 1.5)}%`,
                backgroundColor: color,
                opacity: hover === null || hover === i ? 1 : 0.45,
              }}
            />
            <div className="mt-2 truncate text-center text-[11px] font-medium text-slate-500">
              {d.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface ScatterProps {
  points: { x: number; y: number; name: string }[];
  xLabel: string;
  yLabel: string;
  color?: string;
  xMax: number;
  xSuffix?: string;
}

export function ScatterPlot({ points, xLabel, yLabel, color = '#0f766e', xMax, xSuffix = '' }: ScatterProps) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 460;
  const H = 260;
  const PAD = { l: 38, r: 12, t: 12, b: 34 };
  const yMax = 100;
  const px = (x: number) => PAD.l + (x / xMax) * (W - PAD.l - PAD.r);
  const py = (y: number) => H - PAD.b - (y / yMax) * (H - PAD.t - PAD.b);

  const xTicks = 5;
  const yTicks = [0, 25, 50, 75, 100];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={py(t)} y2={py(t)} stroke="#e2e8f0" strokeWidth={1} />
            <text x={PAD.l - 6} y={py(t) + 4} textAnchor="end" fontSize={10} fill="#94a3b8">
              {t}
            </text>
          </g>
        ))}
        {Array.from({ length: xTicks + 1 }, (_, i) => (i * xMax) / xTicks).map((t) => (
          <text key={t} x={px(t)} y={H - PAD.b + 16} textAnchor="middle" fontSize={10} fill="#94a3b8">
            {Math.round(t)}
            {xSuffix}
          </text>
        ))}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={px(p.x)}
            cy={py(p.y)}
            r={hover === i ? 6 : 4}
            fill={color}
            fillOpacity={hover === null || hover === i ? 0.7 : 0.25}
            stroke="none"
            className="cursor-pointer transition-all duration-150"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
        <text x={(PAD.l + W - PAD.r) / 2} y={H - 4} textAnchor="middle" fontSize={11} fill="#64748b" fontWeight={500}>
          {xLabel}
        </text>
        <text x={12} y={(H - PAD.b + PAD.t) / 2} textAnchor="middle" fontSize={11} fill="#64748b" fontWeight={500} transform={`rotate(-90 12 ${(H - PAD.b + PAD.t) / 2})`}>
          {yLabel}
        </text>
      </svg>
      {hover !== null && points[hover] && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg"
          style={{
            left: `${(px(points[hover].x) / W) * 100}%`,
            top: `${(py(points[hover].y) / H) * 100}%`,
          }}
        >
          {points[hover].name}: {points[hover].y.toFixed(1)}
        </div>
      )}
    </div>
  );
}

interface LineProps {
  data: { label: string; value: number }[];
  color?: string;
  suffix?: string;
}

export function LineChart({ data, color = '#b45309', suffix = '' }: LineProps) {
  const W = 460;
  const H = 240;
  const PAD = { l: 38, r: 12, t: 16, b: 30 };
  const max = Math.max(...data.map((d) => d.value), 1);
  const px = (i: number) => PAD.l + (i / Math.max(data.length - 1, 1)) * (W - PAD.l - PAD.r);
  const py = (v: number) => H - PAD.b - (v / max) * (H - PAD.t - PAD.b);
  const path = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${px(i)},${py(d.value)}`).join(' ');
  const area = `${path} L${px(data.length - 1)},${H - PAD.b} L${px(0)},${H - PAD.b} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <defs>
        <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line x1={PAD.l} x2={W - PAD.r} y1={py(max * f)} y2={py(max * f)} stroke="#e2e8f0" strokeWidth={1} />
          <text x={PAD.l - 6} y={py(max * f) + 4} textAnchor="end" fontSize={10} fill="#94a3b8">
            {(max * f).toFixed(0)}
          </text>
        </g>
      ))}
      <path d={area} fill="url(#lineFill)" />
      <path d={path} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      {data.map((d, i) => (
        <g key={d.label}>
          <circle cx={px(i)} cy={py(d.value)} r={3.5} fill="#fff" stroke={color} strokeWidth={2} />
          <text x={px(i)} y={H - PAD.b + 16} textAnchor="middle" fontSize={10} fill="#94a3b8">
            {d.label}
          </text>
          <text x={px(i)} y={py(d.value) - 9} textAnchor="middle" fontSize={10} fontWeight={600} fill={color}>
            {d.value.toFixed(1)}
            {suffix}
          </text>
        </g>
      ))}
    </svg>
  );
}
