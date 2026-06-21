import type { RadarScores } from "@/shared/types";

const AXES: Array<{ key: keyof RadarScores; label: string; x: number; y: number }> = [
  { key: "opportunityStrength", label: "机会", x: 80, y: 12 },
  { key: "interestFit", label: "兴趣", x: 146, y: 58 },
  { key: "experienceReuse", label: "经验", x: 121, y: 134 },
  { key: "resourceAccess", label: "资源", x: 39, y: 134 },
  { key: "startupEase", label: "难度", x: 14, y: 58 },
];

function point(axis: (typeof AXES)[number], value: number) {
  const center = { x: 80, y: 78 };
  const ratio = value / 100;
  return `${center.x + (axis.x - center.x) * ratio},${center.y + (axis.y - center.y) * ratio}`;
}

export default function RadarChart({ scores }: { scores: RadarScores }) {
  const points = AXES.map((axis) => point(axis, scores[axis.key])).join(" ");

  return (
    <figure className="radar-wrap">
      <svg className="radar" viewBox="0 0 160 150" role="img" aria-label="创业方向适配雷达图">
        <polygon points="80,12 146,58 121,134 39,134 14,58" className="radar-grid" />
        <polygon points="80,38 120,65 105,112 55,112 40,65" className="radar-grid inner" />
        {AXES.map((axis) => (
          <line key={axis.key} x1="80" y1="78" x2={axis.x} y2={axis.y} className="radar-axis" />
        ))}
        <polygon points={points} className="radar-shape" />
        {AXES.map((axis) => (
          <text key={axis.key} x={axis.x} y={axis.y < 20 ? axis.y - 3 : axis.y + 10} className="radar-label">
            {axis.label}
          </text>
        ))}
      </svg>
      <figcaption className="sr-only">机会、兴趣、经验、资源、启动难度五个维度的适配评分。</figcaption>
      <dl className="radar-values">
        {AXES.map((axis) => (
          <div key={axis.key}>
            <dt>{axis.label}</dt>
            <dd>{scores[axis.key]}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
