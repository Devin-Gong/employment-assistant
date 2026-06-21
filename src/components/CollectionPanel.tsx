import type { City, CollectionRun } from "@/shared/types";
import { RefreshCw } from "lucide-react";

interface CollectionPanelProps {
  cities: City[];
  loading: boolean;
  error: string | null;
  result: CollectionRun | null;
  onRun: () => void;
}

export default function CollectionPanel({ cities, loading, error, result, onRun }: CollectionPanelProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <span className="step-pill">Step 2</span>
        <h2>采集设置</h2>
      </div>
      <p className="muted">城市：{cities.join("、")}｜窗口：今日 + 30 天</p>
      <button className="primary-button" type="button" onClick={onRun} disabled={loading} aria-busy={loading}>
        <RefreshCw size={16} aria-hidden="true" />
        {loading ? "分析中" : "采集并分析"}
      </button>
      {error ? <p className="status danger">{error}</p> : null}
      {result ? (
        <p className="status good">
          采集完成：{result.records.length} 条记录｜覆盖率 {Math.round(result.coverageRate * 100)}%
        </p>
      ) : null}
    </section>
  );
}
