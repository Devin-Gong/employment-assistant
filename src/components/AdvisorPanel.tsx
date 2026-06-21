import type { AdvisorAnswer, Opportunity, StartupIdea } from "@/shared/types";
import { MessageSquareText } from "lucide-react";
import { useState } from "react";

interface AdvisorPanelProps {
  analysisId: string | null;
  idea: StartupIdea | null;
  opportunity: Opportunity | null;
}

export default function AdvisorPanel({ analysisId, idea, opportunity }: AdvisorPanelProps) {
  const [question, setQuestion] = useState("为什么这个方向适合我？");
  const [answer, setAnswer] = useState<AdvisorAnswer | null>(null);
  const [loading, setLoading] = useState(false);

  async function ask() {
    if (!analysisId || !idea || !opportunity) return;
    setLoading(true);
    const response = await fetch("/api/advisor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ analysisId, question, ideaId: idea.id, opportunityId: opportunity.id }),
    });
    setAnswer((await response.json()) as AdvisorAnswer);
    setLoading(false);
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <MessageSquareText size={18} aria-hidden="true" />
        <h2>研究顾问</h2>
      </div>
      <label className="field-label" htmlFor="advisor-question">
        追问问题
      </label>
      <textarea id="advisor-question" value={question} onChange={(event) => setQuestion(event.target.value)} />
      <button className="primary-button" type="button" onClick={ask} disabled={!analysisId || loading}>
        {loading ? "检索证据中" : "追问证据"}
      </button>
      {answer ? (
        <div className={answer.unsupported ? "answer unsupported" : "answer"}>
          <p>{answer.answer}</p>
          {answer.citations.length > 0 ? <small>证据：{answer.citations.join("｜")}</small> : null}
        </div>
      ) : null}
    </section>
  );
}
