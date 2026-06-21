import type { CompanyRecord, Opportunity, StartupIdea } from "@/shared/types";

interface EvidenceDrawerProps {
  opportunity: Opportunity | null;
  idea: StartupIdea | null;
  companies: CompanyRecord[];
}

export default function EvidenceDrawer({ opportunity, idea, companies }: EvidenceDrawerProps) {
  const evidenceIds = new Set(idea?.evidenceCompanyIds ?? opportunity?.companyIds ?? []);
  const evidence = companies.filter((company) => evidenceIds.has(company.id));

  return (
    <section className="panel evidence-drawer">
      <div className="panel-heading">
        <span className="step-pill">Evidence</span>
        <h2>证据链</h2>
      </div>
      {!opportunity && !idea ? <p className="muted">选择行业或创业方向后查看证据。</p> : null}
      {opportunity ? (
        <div className="score-grid">
          <span>热度 {opportunity.heatScore}</span>
          <span>关键词 {opportunity.keywordScore}</span>
          <span>空白 {opportunity.whitespaceScore}</span>
          <span>置信度 {opportunity.confidence}</span>
        </div>
      ) : null}
      <div className="company-grid">
        {evidence.map((company) => (
          <article className="company-card" key={company.id}>
            <strong>{company.companyName}</strong>
            <span>
              {company.city}｜{company.foundedDate}｜{company.sourceName}
            </span>
            <p>{company.businessScope}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
