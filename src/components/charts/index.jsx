// ============================================================================
// NEXUS CRM/ERP - CHART COMPONENTS
// Data visualization library using SVG
// ============================================================================

import React, { useState, useMemo } from 'react';

// ============================================================================
// COLOR PALETTE
// ============================================================================

const CHART_COLORS = [
  '#6366f1', // Primary purple
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#ef4444', // Red
  '#14b8a6', // Teal
  '#f97316', // Orange
  '#84cc16', // Lime
];

const getColor = (index) => CHART_COLORS[index % CHART_COLORS.length];

// ============================================================================
// BAR CHART
// ============================================================================

export const BarChart = ({
  data = [],
  xKey = 'label',
  yKey = 'value',
  height = 300,
  showValues = true,
  showGrid = true,
  horizontal = false,
  stacked = false,
  colors = CHART_COLORS,
  formatValue = (v) => v,
  formatLabel = (l) => l,
  onClick,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const { maxValue, values, labels } = useMemo(() => {
    const values = data.map(d => d[yKey]);
    const labels = data.map(d => d[xKey]);
    const maxValue = Math.max(...values, 1);
    return { maxValue, values, labels };
  }, [data, xKey, yKey]);

  const barWidth = horizontal ? height - 60 : (600 - 80) / data.length - 8;
  const chartHeight = height - 60;

  if (horizontal) {
    return (
      <svg width="100%" height={height} viewBox={`0 0 600 ${height}`}>
        {/* Grid lines */}
        {showGrid && [0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <g key={i}>
            <line
              x1={80 + (500 * ratio)}
              y1={20}
              x2={80 + (500 * ratio)}
              y2={height - 30}
              stroke="var(--border-color)"
              strokeDasharray="4"
            />
            <text
              x={80 + (500 * ratio)}
              y={height - 10}
              textAnchor="middle"
              fontSize="11"
              fill="var(--text-muted)"
            >
              {formatValue(maxValue * ratio)}
            </text>
          </g>
        ))}

        {/* Bars */}
        {data.map((item, i) => {
          const barHeight = (chartHeight - 40) / data.length - 4;
          const y = 20 + i * (barHeight + 4);
          const width = (item[yKey] / maxValue) * 500;

          return (
            <g
              key={i}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => onClick?.(item, i)}
              style={{ cursor: onClick ? 'pointer' : 'default' }}
            >
              {/* Label */}
              <text
                x={75}
                y={y + barHeight / 2 + 4}
                textAnchor="end"
                fontSize="12"
                fill="var(--text-primary)"
              >
                {formatLabel(item[xKey]).slice(0, 12)}
              </text>

              {/* Bar */}
              <rect
                x={80}
                y={y}
                width={width}
                height={barHeight}
                fill={getColor(i)}
                rx={4}
                opacity={hoveredIndex === null || hoveredIndex === i ? 1 : 0.5}
              />

              {/* Value */}
              {showValues && (
                <text
                  x={85 + width}
                  y={y + barHeight / 2 + 4}
                  fontSize="11"
                  fill="var(--text-secondary)"
                >
                  {formatValue(item[yKey])}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  return (
    <svg width="100%" height={height} viewBox={`0 0 600 ${height}`}>
      {/* Y-axis grid lines */}
      {showGrid && [0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
        <g key={i}>
          <line
            x1={50}
            y1={20 + chartHeight * (1 - ratio)}
            x2={580}
            y2={20 + chartHeight * (1 - ratio)}
            stroke="var(--border-color)"
            strokeDasharray="4"
          />
          <text
            x={45}
            y={24 + chartHeight * (1 - ratio)}
            textAnchor="end"
            fontSize="11"
            fill="var(--text-muted)"
          >
            {formatValue(maxValue * ratio)}
          </text>
        </g>
      ))}

      {/* Bars */}
      {data.map((item, i) => {
        const x = 60 + i * (barWidth + 8);
        const barHeight = (item[yKey] / maxValue) * chartHeight;
        const y = 20 + chartHeight - barHeight;

        return (
          <g
            key={i}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            onClick={() => onClick?.(item, i)}
            style={{ cursor: onClick ? 'pointer' : 'default' }}
          >
            {/* Bar */}
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              fill={getColor(i)}
              rx={4}
              opacity={hoveredIndex === null || hoveredIndex === i ? 1 : 0.5}
            />

            {/* Value on top */}
            {showValues && (
              <text
                x={x + barWidth / 2}
                y={y - 5}
                textAnchor="middle"
                fontSize="11"
                fill="var(--text-secondary)"
              >
                {formatValue(item[yKey])}
              </text>
            )}

            {/* X-axis label */}
            <text
              x={x + barWidth / 2}
              y={height - 10}
              textAnchor="middle"
              fontSize="11"
              fill="var(--text-muted)"
              transform={`rotate(-30 ${x + barWidth / 2} ${height - 10})`}
            >
              {formatLabel(item[xKey]).slice(0, 10)}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ============================================================================
// LINE CHART
// ============================================================================

export const LineChart = ({
  data = [],
  series = [{ key: 'value', name: 'Value', color: CHART_COLORS[0] }],
  xKey = 'label',
  height = 300,
  showDots = true,
  showArea = false,
  showGrid = true,
  curved = true,
  formatValue = (v) => v,
  formatLabel = (l) => l,
}) => {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const { maxValue, minValue, points } = useMemo(() => {
    let max = 0;
    let min = Infinity;
    
    series.forEach(s => {
      data.forEach(d => {
        const val = d[s.key] || 0;
        if (val > max) max = val;
        if (val < min) min = val;
      });
    });

    if (min === Infinity) min = 0;
    const range = max - min || 1;
    const padding = range * 0.1;

    return {
      maxValue: max + padding,
      minValue: Math.max(0, min - padding),
      points: data.length,
    };
  }, [data, series]);

  const chartWidth = 540;
  const chartHeight = height - 60;
  const xStep = chartWidth / Math.max(1, data.length - 1);

  const getY = (value) => {
    const range = maxValue - minValue;
    return 20 + chartHeight - ((value - minValue) / range) * chartHeight;
  };

  const getPath = (seriesKey) => {
    const pointsStr = data.map((d, i) => {
      const x = 50 + i * xStep;
      const y = getY(d[seriesKey] || 0);
      return `${i === 0 ? 'M' : curved ? 'L' : 'L'} ${x} ${y}`;
    }).join(' ');

    return pointsStr;
  };

  const getAreaPath = (seriesKey) => {
    const line = getPath(seriesKey);
    const lastX = 50 + (data.length - 1) * xStep;
    return `${line} L ${lastX} ${20 + chartHeight} L 50 ${20 + chartHeight} Z`;
  };

  return (
    <svg width="100%" height={height} viewBox={`0 0 600 ${height}`}>
      {/* Grid */}
      {showGrid && [0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
        const y = 20 + chartHeight * (1 - ratio);
        const value = minValue + (maxValue - minValue) * ratio;
        return (
          <g key={i}>
            <line x1={50} y1={y} x2={590} y2={y} stroke="var(--border-color)" strokeDasharray="4" />
            <text x={45} y={y + 4} textAnchor="end" fontSize="11" fill="var(--text-muted)">
              {formatValue(value)}
            </text>
          </g>
        );
      })}

      {/* X-axis labels */}
      {data.map((d, i) => (
        <text
          key={i}
          x={50 + i * xStep}
          y={height - 10}
          textAnchor="middle"
          fontSize="11"
          fill="var(--text-muted)"
        >
          {formatLabel(d[xKey])}
        </text>
      ))}

      {/* Series */}
      {series.map((s, si) => (
        <g key={si}>
          {/* Area fill */}
          {showArea && (
            <path
              d={getAreaPath(s.key)}
              fill={s.color || getColor(si)}
              opacity={0.1}
            />
          )}

          {/* Line */}
          <path
            d={getPath(s.key)}
            fill="none"
            stroke={s.color || getColor(si)}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Dots */}
          {showDots && data.map((d, i) => (
            <circle
              key={i}
              cx={50 + i * xStep}
              cy={getY(d[s.key] || 0)}
              r={hoveredPoint?.series === si && hoveredPoint?.index === i ? 6 : 4}
              fill={s.color || getColor(si)}
              stroke="var(--bg-primary)"
              strokeWidth={2}
              onMouseEnter={() => setHoveredPoint({ series: si, index: i })}
              onMouseLeave={() => setHoveredPoint(null)}
              style={{ cursor: 'pointer' }}
            />
          ))}
        </g>
      ))}

      {/* Tooltip */}
      {hoveredPoint && (
        <g>
          <rect
            x={45 + hoveredPoint.index * xStep}
            y={getY(data[hoveredPoint.index][series[hoveredPoint.series].key]) - 35}
            width={60}
            height={25}
            fill="var(--gray-800)"
            rx={4}
          />
          <text
            x={75 + hoveredPoint.index * xStep}
            y={getY(data[hoveredPoint.index][series[hoveredPoint.series].key]) - 18}
            textAnchor="middle"
            fontSize="11"
            fill="white"
          >
            {formatValue(data[hoveredPoint.index][series[hoveredPoint.series].key])}
          </text>
        </g>
      )}

      {/* Legend */}
      {series.length > 1 && (
        <g transform={`translate(50, ${height - 5})`}>
          {series.map((s, i) => (
            <g key={i} transform={`translate(${i * 100}, 0)`}>
              <rect x={0} y={-8} width={12} height={12} fill={s.color || getColor(i)} rx={2} />
              <text x={16} y={2} fontSize="11" fill="var(--text-secondary)">{s.name}</text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};

// ============================================================================
// PIE / DONUT CHART
// ============================================================================

export const PieChart = ({
  data = [],
  valueKey = 'value',
  labelKey = 'label',
  height = 300,
  donut = false,
  showLabels = true,
  showLegend = true,
  formatValue = (v) => v,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const { total, slices } = useMemo(() => {
    const total = data.reduce((sum, d) => sum + (d[valueKey] || 0), 0);
    let currentAngle = -90; // Start from top

    const slices = data.map((d, i) => {
      const value = d[valueKey] || 0;
      const percentage = total > 0 ? (value / total) * 100 : 0;
      const angle = (percentage / 100) * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;
      currentAngle = endAngle;

      return {
        ...d,
        value,
        percentage,
        startAngle,
        endAngle,
        color: getColor(i),
      };
    });

    return { total, slices };
  }, [data, valueKey]);

  const cx = 150;
  const cy = height / 2;
  const outerRadius = Math.min(150, height / 2 - 20);
  const innerRadius = donut ? outerRadius * 0.6 : 0;

  const getArcPath = (startAngle, endAngle, innerR, outerR) => {
    const startOuter = polarToCartesian(cx, cy, outerR, startAngle);
    const endOuter = polarToCartesian(cx, cy, outerR, endAngle);
    const startInner = polarToCartesian(cx, cy, innerR, endAngle);
    const endInner = polarToCartesian(cx, cy, innerR, startAngle);

    const largeArc = endAngle - startAngle > 180 ? 1 : 0;

    if (innerR === 0) {
      return `M ${cx} ${cy} L ${startOuter.x} ${startOuter.y} A ${outerR} ${outerR} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y} Z`;
    }

    return `M ${startOuter.x} ${startOuter.y} A ${outerR} ${outerR} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y} L ${startInner.x} ${startInner.y} A ${innerR} ${innerR} 0 ${largeArc} 0 ${endInner.x} ${endInner.y} Z`;
  };

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${showLegend ? 400 : 300} ${height}`}>
      {/* Slices */}
      {slices.map((slice, i) => {
        const isHovered = hoveredIndex === i;
        const midAngle = (slice.startAngle + slice.endAngle) / 2;
        const offset = isHovered ? 8 : 0;
        const offsetX = offset * Math.cos((midAngle * Math.PI) / 180);
        const offsetY = offset * Math.sin((midAngle * Math.PI) / 180);

        return (
          <g
            key={i}
            transform={`translate(${offsetX}, ${offsetY})`}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ cursor: 'pointer' }}
          >
            <path
              d={getArcPath(slice.startAngle, slice.endAngle, innerRadius, outerRadius)}
              fill={slice.color}
              opacity={hoveredIndex === null || isHovered ? 1 : 0.6}
              stroke="var(--bg-primary)"
              strokeWidth={2}
            />

            {/* Label */}
            {showLabels && slice.percentage > 5 && (
              <text
                x={polarToCartesian(cx, cy, (innerRadius + outerRadius) / 2, midAngle).x}
                y={polarToCartesian(cx, cy, (innerRadius + outerRadius) / 2, midAngle).y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="12"
                fontWeight="600"
                fill="white"
              >
                {slice.percentage.toFixed(0)}%
              </text>
            )}
          </g>
        );
      })}

      {/* Center label for donut */}
      {donut && (
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
          <tspan x={cx} dy="-8" fontSize="24" fontWeight="700" fill="var(--text-primary)">
            {formatValue(total)}
          </tspan>
          <tspan x={cx} dy="20" fontSize="12" fill="var(--text-muted)">
            Total
          </tspan>
        </text>
      )}

      {/* Legend */}
      {showLegend && (
        <g transform="translate(320, 30)">
          {slices.map((slice, i) => (
            <g
              key={i}
              transform={`translate(0, ${i * 24})`}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{ cursor: 'pointer' }}
            >
              <rect width={14} height={14} fill={slice.color} rx={3} />
              <text x={20} y={11} fontSize="12" fill="var(--text-primary)">
                {slice[labelKey]}
              </text>
              <text x={20} y={11} fontSize="11" fill="var(--text-muted)" textAnchor="end" transform="translate(80, 0)">
                {formatValue(slice.value)}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};

// ============================================================================
// AREA CHART
// ============================================================================

export const AreaChart = (props) => (
  <LineChart {...props} showArea={true} showDots={false} />
);

// ============================================================================
// GAUGE CHART
// ============================================================================

export const GaugeChart = ({
  value = 0,
  max = 100,
  height = 200,
  thresholds = [
    { value: 33, color: '#ef4444' },
    { value: 66, color: '#f59e0b' },
    { value: 100, color: '#10b981' },
  ],
  label = '',
  formatValue = (v) => v,
}) => {
  const cx = 150;
  const cy = height - 30;
  const radius = Math.min(140, height - 50);
  const startAngle = -180;
  const endAngle = 0;
  const range = endAngle - startAngle;
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const valueAngle = startAngle + (percentage / 100) * range;

  const getColor = () => {
    for (let i = thresholds.length - 1; i >= 0; i--) {
      if (percentage <= thresholds[i].value) {
        return thresholds[i].color;
      }
    }
    return thresholds[thresholds.length - 1].color;
  };

  return (
    <svg width="100%" height={height} viewBox={`0 0 300 ${height}`}>
      {/* Background arc */}
      <path
        d={describeArc(cx, cy, radius, startAngle, endAngle)}
        fill="none"
        stroke="var(--bg-tertiary)"
        strokeWidth={20}
        strokeLinecap="round"
      />

      {/* Value arc */}
      <path
        d={describeArc(cx, cy, radius, startAngle, valueAngle)}
        fill="none"
        stroke={getColor()}
        strokeWidth={20}
        strokeLinecap="round"
      />

      {/* Needle */}
      <line
        x1={cx}
        y1={cy}
        x2={cx + (radius - 30) * Math.cos((valueAngle * Math.PI) / 180)}
        y2={cy + (radius - 30) * Math.sin((valueAngle * Math.PI) / 180)}
        stroke="var(--text-primary)"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={8} fill="var(--text-primary)" />

      {/* Value display */}
      <text x={cx} y={cy - 20} textAnchor="middle" fontSize="32" fontWeight="700" fill="var(--text-primary)">
        {formatValue(value)}
      </text>
      {label && (
        <text x={cx} y={cy + 20} textAnchor="middle" fontSize="14" fill="var(--text-muted)">
          {label}
        </text>
      )}

      {/* Min/Max labels */}
      <text x={cx - radius + 10} y={cy + 20} fontSize="11" fill="var(--text-muted)">0</text>
      <text x={cx + radius - 10} y={cy + 20} fontSize="11" fill="var(--text-muted)" textAnchor="end">{max}</text>
    </svg>
  );
};

// ============================================================================
// FUNNEL CHART
// ============================================================================

export const FunnelChart = ({
  data = [],
  valueKey = 'value',
  labelKey = 'label',
  height = 300,
  showConversion = true,
  formatValue = (v) => v,
}) => {
  const maxValue = Math.max(...data.map(d => d[valueKey] || 0), 1);
  const stepHeight = (height - 40) / data.length;

  return (
    <svg width="100%" height={height} viewBox={`0 0 500 ${height}`}>
      {data.map((item, i) => {
        const value = item[valueKey] || 0;
        const widthRatio = value / maxValue;
        const width = 300 * widthRatio;
        const x = (500 - width) / 2;
        const y = 20 + i * stepHeight;
        const nextValue = data[i + 1]?.[valueKey];
        const conversion = nextValue ? ((nextValue / value) * 100).toFixed(0) : null;

        return (
          <g key={i}>
            {/* Funnel section */}
            <rect
              x={x}
              y={y}
              width={width}
              height={stepHeight - 4}
              fill={getColor(i)}
              rx={4}
            />

            {/* Label */}
            <text
              x={20}
              y={y + stepHeight / 2}
              fontSize="13"
              fontWeight="500"
              fill="var(--text-primary)"
              dominantBaseline="middle"
            >
              {item[labelKey]}
            </text>

            {/* Value */}
            <text
              x={250}
              y={y + stepHeight / 2}
              textAnchor="middle"
              fontSize="14"
              fontWeight="600"
              fill="white"
              dominantBaseline="middle"
            >
              {formatValue(value)}
            </text>

            {/* Conversion rate */}
            {showConversion && conversion && (
              <text
                x={480}
                y={y + stepHeight / 2}
                textAnchor="end"
                fontSize="11"
                fill="var(--text-muted)"
                dominantBaseline="middle"
              >
                ↓ {conversion}%
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ============================================================================
// SPARKLINE
// ============================================================================

export const Sparkline = ({
  data = [],
  width = 100,
  height = 30,
  color = CHART_COLORS[0],
  showArea = true,
}) => {
  if (data.length === 0) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  const points = data.map((value, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  }).join(' ');

  const areaPath = `M 0,${height} L ${points} L ${width},${height} Z`;

  return (
    <svg width={width} height={height}>
      {showArea && (
        <path d={areaPath} fill={color} opacity={0.15} />
      )}
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

// ============================================================================
// MINI STAT WITH SPARKLINE
// ============================================================================

export const MiniChart = ({
  title,
  value,
  change,
  changeType = 'positive',
  data = [],
  formatValue = (v) => v,
}) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
    <div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
        {title}
      </div>
      <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{formatValue(value)}</div>
      {change && (
        <div style={{ 
          fontSize: '0.75rem', 
          color: changeType === 'positive' ? 'var(--success)' : 'var(--danger)'
        }}>
          {changeType === 'positive' ? '↑' : '↓'} {change}
        </div>
      )}
    </div>
    {data.length > 0 && (
      <Sparkline 
        data={data} 
        width={80} 
        height={40} 
        color={changeType === 'positive' ? 'var(--success)' : 'var(--danger)'} 
      />
    )}
  </div>
);

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function polarToCartesian(cx, cy, radius, angleDegrees) {
  const angleRadians = (angleDegrees * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleRadians),
    y: cy + radius * Math.sin(angleRadians),
  };
}

function describeArc(cx, cy, radius, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, radius, startAngle);
  const end = polarToCartesian(cx, cy, radius, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

export default {
  BarChart,
  LineChart,
  PieChart,
  AreaChart,
  GaugeChart,
  FunnelChart,
  Sparkline,
  MiniChart,
  CHART_COLORS,
};
