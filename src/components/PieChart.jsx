import { useState } from "react";

const RADIUS = 60;
const STROKE = 28;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const MAX_SLICES = 8;

function buildSlices(data) {
  const sorted = [...data].sort((a, b) => b.total - a.total);
  const top = sorted.slice(0, MAX_SLICES);
  const rest = sorted.slice(MAX_SLICES);
  const restTotal = rest.reduce((sum, c) => sum + c.total, 0);

  const named = top.map((c, i) => ({
    categoryName: c.categoryName,
    total: c.total,
    color: `var(--series-${i + 1})`,
  }));

  if (restTotal > 0) {
    named.push({ categoryName: "기타", total: restTotal, color: "var(--series-other)" });
  }

  const total = named.reduce((sum, s) => sum + s.total, 0);

  // 각 조각의 dash 길이/시작 오프셋을 렌더 전에 한 번에 계산 (렌더 중 변수 재할당 방지)
  const slices = named.reduce((acc, s) => {
    const fraction = total > 0 ? s.total / total : 0;
    const dash = fraction * CIRCUMFERENCE;
    const offset = -acc.cumulative;
    acc.result.push({ ...s, dash, offset });
    acc.cumulative += dash;
    return acc;
  }, { result: [], cumulative: 0 }).result;

  return { slices, total };
}

function PieChart({ data }) {
  const [hovered, setHovered] = useState(null);

  const { slices, total } = buildSlices(data);

  const centerName = hovered !== null ? slices[hovered].categoryName : "총 지출";
  const centerValue = hovered !== null ? slices[hovered].total : total;

  return (
    <div className="pie-chart-wrap">
      <div className="pie-chart-svg-wrap">
        <svg viewBox="0 0 160 160" width="140" height="140" role="img" aria-label="카테고리별 지출 비중">
          <g transform="rotate(-90 80 80)">
            <circle cx="80" cy="80" r={RADIUS} fill="none" stroke="var(--color-surface)" strokeWidth={STROKE} />
            {slices.map((s, i) => (
              <circle
                key={s.categoryName}
                cx="80"
                cy="80"
                r={RADIUS}
                fill="none"
                stroke={s.color}
                strokeWidth={STROKE}
                strokeDasharray={`${s.dash} ${CIRCUMFERENCE - s.dash}`}
                strokeDashoffset={s.offset}
                className={`pie-slice${hovered === i ? " active" : ""}`}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              />
            ))}
          </g>
        </svg>
        <div className="pie-center">
          <div className="pie-center-name">{centerName}</div>
          <div className="pie-center-value">{centerValue.toLocaleString()}</div>
        </div>
      </div>

      <ul className="pie-legend">
        {slices.map((s, i) => (
          <li
            key={s.categoryName}
            className={`pie-legend-item${hovered === i ? " active" : ""}`}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <span className="pie-legend-swatch" style={{ background: s.color }} />
            <span className="pie-legend-name">{s.categoryName}</span>
            <span className="pie-legend-value">
              {s.total.toLocaleString()} ({total > 0 ? Math.round((s.total / total) * 100) : 0}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PieChart;
