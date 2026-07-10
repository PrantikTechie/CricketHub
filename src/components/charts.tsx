'use client';

import React from 'react';

// ==========================================
// 1. RADAR CHART
// ==========================================
interface RadarChartProps {
  val1: number; // 0 to 100
  val2: number;
  val3: number;
  val4: number;
  label1: string;
  label2: string;
  label3: string;
  label4: string;
  color?: string; // hex or tailwind class name
  fillColor?: string;
}

export const RadarChart: React.FC<RadarChartProps> = ({
  val1,
  val2,
  val3,
  val4,
  label1,
  label2,
  label3,
  label4,
  color = '#4be277',
  fillColor = 'rgba(75, 226, 119, 0.2)',
}) => {
  // Center is (50, 50), max radius is 35
  const topY = 50 - 35 * (val1 / 100);
  const rightX = 50 + 35 * (val2 / 100);
  const bottomY = 50 + 35 * (val3 / 100);
  const leftX = 50 - 35 * (val4 / 100);

  const pointsStr = `50,${topY} ${rightX},50 50,${bottomY} ${leftX},50`;

  return (
    <div className="flex flex-col items-center justify-center py-md relative w-full h-48 select-none">
      <svg className="w-44 h-44" viewBox="0 0 100 100">
        {/* Outer diamond grid */}
        <polygon className="stroke-white/10 stroke-[1px] fill-none" points="50,15 85,50 50,85 15,50" />
        {/* Middle grids */}
        <circle cx="50" cy="50" r="35" className="stroke-white/5 stroke-[1px] fill-none" />
        <circle cx="50" cy="50" r="20" className="stroke-white/5 stroke-[1px] fill-none" />
        {/* Axis Lines */}
        <line x1="50" y1="15" x2="50" y2="85" className="stroke-white/5 stroke-[1px]" />
        <line x1="15" y1="50" x2="85" y2="50" className="stroke-white/5 stroke-[1px]" />
        
        {/* Data Area */}
        <polygon
          points={pointsStr}
          style={{ fill: fillColor, stroke: color, strokeWidth: 2 }}
          className="transition-all duration-700 ease-out hover:drop-shadow-[0_0_8px_rgba(75,226,119,0.5)]"
        />
      </svg>
      {/* Labels */}
      <span className="absolute top-0 font-label-sm text-[10px] text-on-surface-variant font-bold tracking-wider">{label1}</span>
      <span className="absolute bottom-0 font-label-sm text-[10px] text-on-surface-variant font-bold tracking-wider">{label3}</span>
      <span className="absolute right-2 top-1/2 -translate-y-1/2 rotate-90 origin-center font-label-sm text-[10px] text-on-surface-variant font-bold translate-x-2 tracking-wider">
        {label2}
      </span>
      <span className="absolute left-2 top-1/2 -translate-y-1/2 -rotate-90 origin-center font-label-sm text-[10px] text-on-surface-variant font-bold -translate-x-2 tracking-wider">
        {label4}
      </span>
    </div>
  );
};


// ==========================================
// 2. LINE CHART (Multi-purpose: RR, Win Prob)
// ==========================================
interface LineChartPoint {
  x: number; // e.g. over number
  y1: number; // team 1 cumulative runs or live probability
  y2?: number; // team 2 cumulative runs or historical average probability
}

interface LineChartProps {
  data: LineChartPoint[];
  color1?: string;
  color2?: string;
  label1?: string;
  label2?: string;
  isDashed2?: boolean;
  minY?: number;
  maxY?: number;
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  color1 = '#4be277',
  color2 = '#adc6ff',
  label1 = 'IND',
  label2 = 'AUS',
  isDashed2 = false,
  minY,
  maxY,
}) => {
  if (!data || data.length === 0) return <div className="h-64 flex items-center justify-center text-xs text-on-surface-variant">No data available</div>;

  // Calculate scales
  const xValues = data.map(d => d.x);
  const minX = Math.min(...xValues);
  const maxX = Math.max(...xValues);

  const y1Values = data.map(d => d.y1);
  const y2Values = data.map(d => d.y2 ?? d.y1);
  const calculatedMinY = minY !== undefined ? minY : Math.min(...y1Values, ...y2Values, 0);
  const calculatedMaxY = maxY !== undefined ? maxY : Math.max(...y1Values, ...y2Values, 10) * 1.1; // Add 10% padding

  const xSpan = maxX - minX || 1;
  const ySpan = calculatedMaxY - calculatedMinY || 1;

  // Map values to percentage coordinates (0 to 100)
  const mapX = (x: number) => ((x - minX) / xSpan) * 90 + 5; // Margins: 5% left, 5% right
  const mapY = (y: number) => 90 - ((y - calculatedMinY) / ySpan) * 80; // Margins: 10% top, 10% bottom

  // Generate SVG path descriptions
  let path1 = '';
  let path2 = '';

  data.forEach((p, idx) => {
    const xCoord = mapX(p.x);
    const y1Coord = mapY(p.y1);
    
    if (idx === 0) {
      path1 = `M ${xCoord} ${y1Coord}`;
    } else {
      path1 += ` L ${xCoord} ${y1Coord}`;
    }

    if (p.y2 !== undefined) {
      const y2Coord = mapY(p.y2);
      if (idx === 0) {
        path2 = `M ${xCoord} ${y2Coord}`;
      } else {
        path2 += ` L ${xCoord} ${y2Coord}`;
      }
    }
  });

  // SVG Area paths for gradients
  let area1 = '';
  if (data.length > 0) {
    const startX = mapX(data[0].x);
    const endX = mapX(data[data.length - 1].x);
    const bottomY = mapY(calculatedMinY);
    area1 = `${path1} L ${endX} ${bottomY} L ${startX} ${bottomY} Z`;
  }

  return (
    <div className="h-64 w-full relative select-none">
      {/* Grid Lines */}
      <div className="absolute inset-0 grid grid-rows-4 grid-cols-10 border-l border-b border-white/10 pointer-events-none">
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="border-t border-r border-white/5" />
        ))}
      </div>

      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        {/* Gradients */}
        <defs>
          <linearGradient id="areaGrad1" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color1} stopOpacity="0.15" />
            <stop offset="100%" stopColor={color1} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Fill area below Line 1 */}
        {area1 && <path d={area1} fill="url(#areaGrad1)" />}

        {/* Line 1 */}
        {path1 && (
          <path
            d={path1}
            fill="none"
            stroke={color1}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="drop-shadow-[0_2px_4px_rgba(75,226,119,0.3)]"
          />
        )}

        {/* Line 2 */}
        {path2 && (
          <path
            d={path2}
            fill="none"
            stroke={color2}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={isDashed2 ? '3,3' : undefined}
            className="drop-shadow-[0_2px_4px_rgba(173,198,255,0.3)]"
          />
        )}
      </svg>

      {/* Axis Labels */}
      <div className="absolute -bottom-6 left-0 right-0 flex justify-between font-label-sm text-[10px] text-on-surface-variant/60">
        <span>Over {minX}</span>
        <span>Over {Math.round((minX + maxX) / 2)}</span>
        <span>Over {maxX}</span>
      </div>
    </div>
  );
};


// ==========================================
// 3. DONUT CHART (Run Distribution)
// ==========================================
interface DonutChartProps {
  boundariesPercent: number;
  singlesPercent: number;
  extrasPercent: number;
  totalRuns: number;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  boundariesPercent,
  singlesPercent,
  extrasPercent,
  totalRuns,
}) => {
  // Donut chart using SVG stroke-dasharray
  // Radius = 15.9155 gives a circumference of exactly 100
  const r = 15.9155;
  const cx = 20;
  const cy = 20;

  const strokeDasharray = (percent: number) => `${percent} ${100 - percent}`;

  // Calculate offsets for stacking segments
  const boundOffset = 0;
  const singlesOffset = 100 - boundariesPercent;
  const extrasOffset = 100 - boundariesPercent - singlesPercent;

  return (
    <div className="flex items-center justify-between gap-md w-full">
      <div className="relative w-32 h-32 flex-shrink-0">
        <svg viewBox="0 0 40 40" className="w-full h-full rotate-[-90deg]">
          {/* Base empty ring */}
          <circle cx={cx} cy={cy} r={r} fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
          
          {/* Extras segment */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="transparent"
            stroke="#ffba61" // Tertiary
            strokeWidth="4"
            strokeDasharray={strokeDasharray(extrasPercent)}
            strokeDashoffset={extrasOffset}
          />

          {/* Singles segment */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="transparent"
            stroke="#adc6ff" // Secondary
            strokeWidth="4"
            strokeDasharray={strokeDasharray(singlesPercent)}
            strokeDashoffset={singlesOffset}
          />

          {/* Boundaries segment */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="transparent"
            stroke="#4be277" // Primary
            strokeWidth="4"
            strokeDasharray={strokeDasharray(boundariesPercent)}
            strokeDashoffset={boundOffset}
          />
        </svg>
        {/* Centered Total */}
        <div className="absolute inset-0 flex flex-col items-center justify-center select-none">
          <div className="font-data-lg text-lg text-on-surface leading-none">{totalRuns}</div>
          <div className="text-[10px] uppercase text-on-surface-variant font-bold mt-1">Total</div>
        </div>
      </div>

      <div className="flex flex-col gap-xs flex-grow">
        <div className="flex items-center justify-between text-xs font-label-sm">
          <div className="flex items-center gap-sm">
            <div className="w-2.5 h-2.5 rounded-sm bg-primary" />
            <span className="text-on-surface-variant">Boundaries</span>
          </div>
          <span className="text-white font-bold">{boundariesPercent}%</span>
        </div>
        <div className="flex items-center justify-between text-xs font-label-sm">
          <div className="flex items-center gap-sm">
            <div className="w-2.5 h-2.5 rounded-sm bg-secondary" />
            <span className="text-on-surface-variant">Singles/Others</span>
          </div>
          <span className="text-white font-bold">{singlesPercent}%</span>
        </div>
        <div className="flex items-center justify-between text-xs font-label-sm">
          <div className="flex items-center gap-sm">
            <div className="w-2.5 h-2.5 rounded-sm bg-tertiary" />
            <span className="text-on-surface-variant">Extras</span>
          </div>
          <span className="text-white font-bold">{extrasPercent}%</span>
        </div>
      </div>
    </div>
  );
};


// ==========================================
// 4. PARTNERSHIP BAR CHART
// ==========================================
interface PartnershipBarChartProps {
  partnerships: {
    players: string;
    runs: number;
    balls: number;
    team: string;
  }[];
}

export const PartnershipBarChart: React.FC<PartnershipBarChartProps> = ({ partnerships }) => {
  if (!partnerships || partnerships.length === 0) return <div className="text-xs text-on-surface-variant">No partnerships data</div>;

  const maxRuns = Math.max(...partnerships.map(p => p.runs), 1);

  return (
    <div className="flex flex-col gap-md w-full">
      {partnerships.map((p, idx) => {
        const percentage = Math.round((p.runs / maxRuns) * 100);
        return (
          <div key={idx} className="space-y-sm">
            <div className="flex justify-between text-xs font-label-sm">
              <span className="text-on-surface font-semibold">{p.players} ({p.team})</span>
              <span className="text-primary font-bold">{p.runs} Runs <span className="text-[10px] text-on-surface-variant font-normal">({p.balls}b)</span></span>
            </div>
            <div className="h-2 bg-surface-container-highest rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};


// ==========================================
// 5. OVER-BY-OVER BAR CHART (Scoring Momentum)
// ==========================================
interface ScoringMomentumProps {
  momentum: number[];
}

export const ScoringMomentum: React.FC<ScoringMomentumProps> = ({ momentum }) => {
  if (!momentum || momentum.length === 0) return <div className="text-xs text-on-surface-variant">No momentum data</div>;

  const maxVal = Math.max(...momentum, 1);

  return (
    <div className="flex flex-col w-full">
      <div className="flex items-end gap-sm h-32 w-full pt-4 px-2 border-b border-white/10">
        {momentum.map((val, idx) => {
          const heightPercent = Math.max((val / maxVal) * 100, 5); // Minimum 5% height to show something
          return (
            <div key={idx} className="flex-1 bg-primary/20 rounded-t-sm h-full relative group">
              {/* Animated Inner Bar */}
              <div
                className="absolute bottom-0 left-0 right-0 bg-primary rounded-t-sm transition-all duration-500 group-hover:bg-primary-fixed"
                style={{ height: `${heightPercent}%` }}
              />
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-surface-container-high border border-white/10 px-2 py-0.5 rounded text-[8px] font-label-sm text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none">
                {val} runs
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-sm flex justify-between font-label-sm text-[9px] text-on-surface-variant/60 px-1">
        <span>Start</span>
        <span>Mid</span>
        <span>End</span>
      </div>
    </div>
  );
};
