import type { StartupIdea } from "@/shared/types";
import RadarChart from "./RadarChart";

interface IdeaListProps {
  ideas: StartupIdea[];
  selectedId: string | null;
  onSelect: (idea: StartupIdea) => void;
}

export default function IdeaList({ ideas, selectedId, onSelect }: IdeaListProps) {
  return (
    <section className="panel list-panel">
      <div className="panel-heading">
        <span className="step-pill">Step 4</span>
        <h2>适合我的创业方向</h2>
      </div>
      {ideas.length === 0 ? <p className="muted">完成画像和采集后展示个人匹配方向。</p> : null}
      <div className="card-stack">
        {ideas.map((idea) => (
          <button
            key={idea.id}
            className={selectedId === idea.id ? "idea-card selected" : "idea-card"}
            type="button"
            aria-pressed={selectedId === idea.id}
            onClick={() => onSelect(idea)}
          >
            <span className="idea-copy">
              <strong>{idea.title}</strong>
              <span>
                机会分 {idea.opportunityScore}｜适配分 {idea.fitScore}｜{idea.confidence}
              </span>
              <small>{idea.firstValidationStep}</small>
            </span>
            <RadarChart scores={idea.radar} />
          </button>
        ))}
      </div>
    </section>
  );
}
