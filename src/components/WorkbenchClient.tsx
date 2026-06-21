"use client";

import type { AnalysisResult, City, Opportunity, StartupIdea, UserProfile } from "@/shared/types";
import { useMemo, useState } from "react";
import AdvisorPanel from "./AdvisorPanel";
import CollectionPanel from "./CollectionPanel";
import EvidenceDrawer from "./EvidenceDrawer";
import IdeaList from "./IdeaList";
import OpportunityList from "./OpportunityList";
import ProfilePanel from "./ProfilePanel";

export default function WorkbenchClient({ profile, cities }: { profile: UserProfile; cities: City[] }) {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [selectedIdea, setSelectedIdea] = useState<StartupIdea | null>(null);

  async function runAnalysis() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/analysis/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: profile.id,
          cities,
          anchorDate: "2026-06-21",
          rangeDays: 30,
          sourceKinds: ["gov", "third-party"],
        }),
      });
      if (!response.ok) throw new Error("分析失败，请稍后重试。");
      const next = (await response.json()) as AnalysisResult;
      setAnalysis(next);
      setSelectedOpportunity(next.opportunities[0] ?? null);
      setSelectedIdea(next.ideas[0] ?? null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "分析失败，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }

  const activeOpportunity = useMemo(
    () => selectedOpportunity ?? analysis?.opportunities[0] ?? null,
    [analysis, selectedOpportunity],
  );
  const activeIdea = useMemo(() => selectedIdea ?? analysis?.ideas[0] ?? null, [analysis, selectedIdea]);

  return (
    <main className="app-shell">
      <header className="hero-band">
        <p className="eyebrow">创业机会研究工作台</p>
        <h1 className="hero-title">从新成立公司里发现行业机会，再匹配适合你的创业路径</h1>
        <p className="hero-copy">
          紫色标记代表重点机会，青色代表城市信号，珊瑚色代表风险与短板。所有判断都可以回到样本和证据。
        </p>
      </header>

      <section className="top-grid" aria-label="分析前置设置">
        <ProfilePanel profile={profile} />
        <CollectionPanel cities={cities} loading={loading} error={error} result={analysis?.collection ?? null} onRun={runAnalysis} />
      </section>

      {loading ? <div className="loading-strip" aria-live="polite">正在采集公司样本并计算机会信号...</div> : null}

      <section className="workbench-grid" aria-label="分析结果工作台">
        <OpportunityList opportunities={analysis?.opportunities ?? []} selectedId={activeOpportunity?.id ?? null} onSelect={setSelectedOpportunity} />
        <IdeaList ideas={analysis?.ideas ?? []} selectedId={activeIdea?.id ?? null} onSelect={setSelectedIdea} />
        <AdvisorPanel analysisId={analysis?.collection.id ?? null} idea={activeIdea} opportunity={activeOpportunity} />
      </section>

      <EvidenceDrawer opportunity={activeOpportunity} idea={activeIdea} companies={analysis?.companies ?? []} />
    </main>
  );
}
