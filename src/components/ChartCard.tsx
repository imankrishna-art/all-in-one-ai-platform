import { useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import type { ChartSpec } from '../types';

interface ChartCardProps {
  spec: ChartSpec;
}

export function ChartCard({ spec }: ChartCardProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const items = Array.isArray(spec.data) ? spec.data.filter((d) => typeof d.value === 'number') : [];
  if (items.length === 0) return null;

  const maxVal = Math.max(...items.map((d) => d.value), 1);
  const unit = spec.unit ? ` ${spec.unit}` : '';
  const isLine = spec.type === 'line';

  // Responsive viewBox coordinates
  const width = 560;
  const height = 210;
  const padL = 36;
  const padR = 20;
  const padT = 24;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  const barColors = ['#111111', '#3f3f46', '#52525b', '#27272a', '#71717a', '#18181b'];

  const linePoints = items.map((d, i) => {
    const x =
      items.length === 1
        ? padL + plotW / 2
        : padL + (i / (items.length - 1)) * plotW;
    const y = padT + plotH - (d.value / maxVal) * plotH;
    return { x, y, ...d };
  });

  const linePath = linePoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    linePoints.length > 1
      ? `${linePath} L ${linePoints[linePoints.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${linePoints[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  return (
    <div className="my-4 rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-[#FAFAFA] dark:bg-zinc-900/75 p-4 shadow-sm overflow-hidden">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-black text-white dark:bg-white dark:text-black">
              {isLine ? <TrendingUp className="w-3.5 h-3.5" /> : <BarChart3 className="w-3.5 h-3.5" />}
            </span>
            <h4 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 !m-0">
              {spec.title}
            </h4>
          </div>
          {spec.subtitle && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 !mb-0">{spec.subtitle}</p>
          )}
        </div>
        {activeIndex !== null && items[activeIndex] && (
          <div className="shrink-0 rounded-full bg-black text-white dark:bg-white dark:text-black px-2.5 py-0.5 text-xs font-mono-code">
            {items[activeIndex].label}: {items[activeIndex].value}
            {unit}
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto custom-scroll">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[290px] block select-none"
          role="img"
          aria-label={spec.title}
        >
          {/* Horizontal gridlines */}
          {gridLines.map((ratio) => {
            const y = padT + plotH - ratio * plotH;
            const tickVal = Math.round(maxVal * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  className="stroke-black/[0.07] dark:stroke-white/[0.08]"
                  strokeDasharray={ratio === 0 ? undefined : '4 4'}
                />
                <text
                  x={padL - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-zinc-400 dark:fill-zinc-500 text-[10px] font-mono-code"
                >
                  {tickVal}
                </text>
              </g>
            );
          })}

          {isLine ? (
            <>
              {areaPath && (
                <path
                  d={areaPath}
                  className="fill-zinc-900/[0.07] dark:fill-white/[0.1]"
                />
              )}
              <path
                d={linePath}
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-zinc-900 dark:stroke-zinc-100"
              />
              {linePoints.map((p, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <g
                    key={p.label + idx}
                    className="cursor-pointer"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseLeave={() => setActiveIndex(null)}
                    onClick={() => setActiveIndex(isActive ? null : idx)}
                  >
                    <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? 5.5 : 4}
                      className="fill-white dark:fill-zinc-950 stroke-zinc-900 dark:stroke-zinc-100 transition-all"
                      strokeWidth="2.2"
                    />
                    <text
                      x={p.x}
                      y={p.y - 11}
                      textAnchor="middle"
                      className="fill-zinc-700 dark:fill-zinc-300 text-[10px] font-mono-code font-medium"
                    >
                      {p.value}
                    </text>
                    <text
                      x={p.x}
                      y={height - 10}
                      textAnchor="middle"
                      className="fill-zinc-500 dark:fill-zinc-400 text-[10.5px]"
                    >
                      {p.label}
                    </text>
                  </g>
                );
              })}
            </>
          ) : (
            items.map((d, idx) => {
              const slotW = plotW / items.length;
              const barW = Math.min(54, slotW * 0.56);
              const barH = Math.max(4, (d.value / maxVal) * plotH);
              const x = padL + idx * slotW + (slotW - barW) / 2;
              const y = padT + plotH - barH;
              const isActive = activeIndex === idx;
              return (
                <g
                  key={d.label + idx}
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onClick={() => setActiveIndex(isActive ? null : idx)}
                >
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="7"
                    style={{
                      fill: d.color || undefined,
                      opacity: activeIndex === null || isActive ? 1 : 0.45,
                      transition: 'opacity 180ms ease, transform 180ms ease',
                    }}
                    className={
                      d.color
                        ? undefined
                        : isActive
                          ? 'fill-indigo-600 dark:fill-indigo-400'
                          : idx % 2 === 0
                            ? 'fill-zinc-900 dark:fill-zinc-100'
                            : 'fill-zinc-600 dark:fill-zinc-400'
                    }
                    data-color={barColors[idx % barColors.length]}
                  />
                  <text
                    x={x + barW / 2}
                    y={y - 6}
                    textAnchor="middle"
                    className="fill-zinc-700 dark:fill-zinc-300 text-[10px] font-mono-code font-medium"
                  >
                    {d.value}
                    {spec.unit === '%' ? '%' : ''}
                  </text>
                  <text
                    x={x + barW / 2}
                    y={height - 10}
                    textAnchor="middle"
                    className="fill-zinc-500 dark:fill-zinc-400 text-[10.5px]"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })
          )}
        </svg>
      </div>
    </div>
  );
}
