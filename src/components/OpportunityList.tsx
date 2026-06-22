import type { Opportunity } from "@/shared/types";

interface OpportunityListProps {
  opportunities: Opportunity[];
  selectedId: string | null;
  onSelect: (opportunity: Opportunity) => void;
}

export default function OpportunityList({ opportunities, selectedId, onSelect }: OpportunityListProps) {
  return (
    <section className="panel list-panel">
      <div className="panel-heading">
        <span className="step-pill">Step 3</span>
        <h2>今日行业机会榜</h2>
      </div>
      {opportunities.length === 0 ? <p className="muted">运行分析后展示城市与行业升温信号。</p> : null}
      <div className="card-stack">
        {opportunities.map((opportunity) => (
          <button
            key={opportunity.id}
            className={selectedId === opportunity.id ? "rank-card selected" : "rank-card"}
            type="button"
            aria-pressed={selectedId === opportunity.id}
            onClick={() => onSelect(opportunity)}
          >
            <strong>{opportunity.title}</strong>
            <span>
              机会分 {opportunity.opportunityScore}｜样本 {opportunity.sampleSize}｜{opportunity.confidence}
            </span>
            <small>
              {opportunity.cities.join("、")}｜{opportunity.keywords.slice(0, 4).join("、")}
            </small>
          </button>
        ))}
      </div>
    </section>
  );
}
