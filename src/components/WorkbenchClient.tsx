"use client";

import type { AnalysisResult, City, Opportunity, StartupIdea, UserProfile } from "@/shared/types";
import { useMemo, useState } from "react";
import AdvisorPanel from "./AdvisorPanel";
import CollectionPanel from "./CollectionPanel";
import EvidenceDrawer from "./EvidenceDrawer";
import IdeaList from "./IdeaList";
import OpportunityList from "./OpportunityList";
import ProfilePanel from "./ProfilePanel";

type WorkflowStep = "profile" | "collection" | "opportunities" | "ideas";

const WORKFLOW_STEPS: Array<{ id: WorkflowStep; step: string; title: string; helper: string }> = [
  { id: "profile", step: "Step 1", title: "个人画像", helper: "确认你用于匹配创业方向的约束和优势。" },
  { id: "collection", step: "Step 2", title: "采集设置", helper: "选择城市样本并启动机会信号计算。" },
  { id: "opportunities", step: "Step 3", title: "今日行业机会榜", helper: "先判断哪些行业信号值得进入验证。" },
  { id: "ideas", step: "Step 4", title: "适合我的创业方向", helper: "基于机会和画像继续追问证据。" },
];

export default function WorkbenchClient({ profile, cities }: { profile: UserProfile; cities: City[] }) {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [activeStep, setActiveStep] = useState<WorkflowStep>("profile");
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
      setActiveStep("opportunities");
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
  const activeStepMeta = WORKFLOW_STEPS.find((step) => step.id === activeStep) ?? WORKFLOW_STEPS[0];

  function selectOpportunity(opportunity: Opportunity) {
    setSelectedOpportunity(opportunity);
  }

  function selectIdea(idea: StartupIdea) {
    setSelectedIdea(idea);
  }

  function renderActivePanel() {
    switch (activeStep) {
      case "profile":
        return <ProfilePanel profile={profile} />;
      case "collection":
        return (
          <CollectionPanel
            cities={cities}
            loading={loading}
            error={error}
            result={analysis?.collection ?? null}
            onRun={runAnalysis}
          />
        );
      case "opportunities":
        return (
          <OpportunityList
            opportunities={analysis?.opportunities ?? []}
            selectedId={activeOpportunity?.id ?? null}
            onSelect={selectOpportunity}
          />
        );
      case "ideas":
        return (
          <div className="step-composite">
            <IdeaList ideas={analysis?.ideas ?? []} selectedId={activeIdea?.id ?? null} onSelect={selectIdea} />
            <AdvisorPanel analysisId={analysis?.collection.id ?? null} idea={activeIdea} opportunity={activeOpportunity} />
            <EvidenceDrawer opportunity={activeOpportunity} idea={activeIdea} companies={analysis?.companies ?? []} />
          </div>
        );
    }
  }

  return (
    <main className="app-shell">
      <header className="hero-band app-header">
        <div>
          <p className="eyebrow">创业机会研究工作台</p>
          <h1 className="hero-title">从新成立公司里发现行业机会，再匹配适合你的创业路径</h1>
          <p className="hero-copy">当前聚焦：{activeStepMeta.helper}</p>
        </div>
        <div className="header-summary" aria-label="当前分析状态">
          <span>{analysis ? `已采集 ${analysis.collection.records.length} 条样本` : "待采集样本"}</span>
          <span>{activeOpportunity ? `当前机会：${activeOpportunity.title}` : "未选择机会"}</span>
        </div>
      </header>

      <nav className="workflow-tabs" aria-label="创业机会工作流" role="tablist">
        {WORKFLOW_STEPS.map((step) => {
          const selected = step.id === activeStep;
          return (
            <button
              key={step.id}
              id={`workflow-tab-${step.id}`}
              className={selected ? "workflow-tab selected" : "workflow-tab"}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`workflow-panel-${step.id}`}
              onClick={() => setActiveStep(step.id)}
            >
              <span>{step.step}</span>
              <strong>{step.title}</strong>
            </button>
          );
        })}
      </nav>

      {loading ? <div className="loading-strip" aria-live="polite">正在采集公司样本并计算机会信号...</div> : null}

      <section
        id={`workflow-panel-${activeStep}`}
        className="workflow-panel"
        role="tabpanel"
        aria-labelledby={`workflow-tab-${activeStep}`}
      >
        {renderActivePanel()}
      </section>
    </main>
  );
}
