import React from 'react';
import { Criterion } from '../types/qcc';

interface RadarChartSvgProps {
  criteria: Criterion[];
  primaryValues: Record<string, number>;
  primaryLabel?: string;
  primaryColor?: string;
  benchmarkValues: Record<string, number>;
  compareValues?: Record<string, number> | null;
  compareLabel?: string;
  darkSurface?: boolean;
}

export const RadarChartSvg: React.FC<RadarChartSvgProps> = ({
  criteria,
  primaryValues,
  primaryLabel = 'TEAM SCORE',
  primaryColor = '#da291c',
  benchmarkValues,
  compareValues = null,
  compareLabel = 'COMPARE TEAM',
  darkSurface = false,
}) => {
  const center = 160;
  const radius = 102;
  const count = Math.max(3, criteria.length);

  const getPoint = (idx: number, ratio: number) => {
    const angle = (idx * 2 * Math.PI) / count - Math.PI / 2;
    const clampedRatio = Math.min(1.05, Math.max(0, ratio));
    const r = clampedRatio * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
      angle,
    };
  };

  const primaryPts = criteria.map((c, i) =>
    getPoint(i, c.max > 0 ? (primaryValues[c.id] || 0) / c.max : 0)
  );
  const benchPts = criteria.map((c, i) =>
    getPoint(i, c.max > 0 ? (benchmarkValues[c.id] || 0) / c.max : 0)
  );
  const comparePts = compareValues
    ? criteria.map((c, i) => getPoint(i, c.max > 0 ? (compareValues[c.id] || 0) / c.max : 0))
    : null;

  const toPath = (pts: { x: number; y: number }[]) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') + ' Z';

  const gridStroke = darkSurface ? 'rgba(255,255,255,0.13)' : '#e2e8f0';
  const labelFill = darkSurface ? 'rgba(255,255,255,0.75)' : '#475569';
  const legendFill = darkSurface ? 'rgba(255,255,255,0.85)' : '#1e293b';

  return (
    <svg viewBox="0 0 320 320" className="w-full h-full max-h-[380px] overflow-visible select-none">
      {/* Concentric Grid Rings */}
      {[0.2, 0.4, 0.6, 0.8, 1].map((level) => {
        const ringPoints = criteria
          .map((_, i) => {
            const p = getPoint(i, level);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={level}
            points={ringPoints}
            fill="none"
            stroke={gridStroke}
            strokeWidth="1"
            strokeDasharray="4,2"
          />
        );
      })}

      {/* Axes & Criterion Labels */}
      {criteria.map((c, i) => {
        const end = getPoint(i, 1);
        const labelPt = getPoint(i, 1.32);
        const cos = Math.cos(end.angle);
        const anchor = cos > 0.15 ? 'start' : cos < -0.15 ? 'end' : 'middle';
        return (
          <g key={c.id}>
            <line
              x1={center}
              y1={center}
              x2={end.x}
              y2={end.y}
              stroke={gridStroke}
              strokeWidth="1"
            />
            <text
              x={labelPt.x}
              y={labelPt.y}
              fill={labelFill}
              fontSize="11"
              fontWeight="700"
              textAnchor={anchor}
              dominantBaseline="middle"
              className="font-heading"
            >
              {c.label} ({c.max})
            </text>
          </g>
        );
      })}

      {/* Global Benchmark Polygon */}
      <path
        d={toPath(benchPts)}
        fill="none"
        stroke="#94a3b8"
        strokeWidth="2"
        strokeDasharray="5,3"
        opacity="0.7"
      />

      {/* Optional Compare Team Polygon */}
      {comparePts && (
        <>
          <path
            d={toPath(comparePts)}
            fill="rgba(59, 130, 246, 0.14)"
            stroke="#3b82f6"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {comparePts.map((p, idx) => (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r="3.8"
              fill="#ffffff"
              stroke="#3b82f6"
              strokeWidth="2.5"
            />
          ))}
        </>
      )}

      {/* Primary Team Polygon */}
      <path
        d={toPath(primaryPts)}
        fill={primaryColor === '#da291c' ? 'rgba(218, 41, 28, 0.16)' : 'rgba(245, 158, 11, 0.18)'}
        stroke={primaryColor}
        strokeWidth="4.5"
        strokeLinejoin="round"
        className="radar-polygon"
      />
      {primaryPts.map((p, idx) => (
        <circle
          key={idx}
          cx={p.x}
          cy={p.y}
          r="4.5"
          fill="#ffffff"
          stroke={primaryColor}
          strokeWidth="2.8"
        />
      ))}

      {/* Legend */}
      <g transform="translate(8, 306)">
        <line x1="0" y1="0" x2="14" y2="0" stroke={primaryColor} strokeWidth="3.5" />
        <text x="19" y="3.5" fill={legendFill} fontSize="8.5" fontWeight="700">
          {primaryLabel}
        </text>

        <line
          x1="105"
          y1="0"
          x2="119"
          y2="0"
          stroke="#94a3b8"
          strokeWidth="2"
          strokeDasharray="3,2"
        />
        <text x="124" y="3.5" fill="#94a3b8" fontSize="8.5" fontWeight="700">
          GLOBAL AVG
        </text>

        {comparePts && (
          <>
            <line x1="205" y1="0" x2="219" y2="0" stroke="#3b82f6" strokeWidth="3" />
            <text x="224" y="3.5" fill="#3b82f6" fontSize="8.5" fontWeight="700">
              {compareLabel}
            </text>
          </>
        )}
      </g>
    </svg>
  );
};
