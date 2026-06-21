import type { City, CompanyRecord, Confidence, Opportunity } from "@/shared/types";

function score(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function confidenceFor(sampleSize: number, cityCount: number): Confidence {
  if (sampleSize >= 2 && cityCount >= 2) return "high";
  if (sampleSize >= 2) return "medium";
  return "low";
}

function gapsForTopic(topic: string): string[] {
  const gaps: Record<string, string[]> = {
    "AI销售/私域工具": ["垂直行业获客模板", "中小商家低成本冷启动", "私域内容自动复盘"],
    "情绪陪伴/社交应用": ["安全可控的破冰脚本", "垂直兴趣人群陪伴", "从聊天到活动转化"],
    "银发健康服务": ["子女侧决策工具", "社区服务履约标准化", "轻量陪诊调度"],
    "跨境经营工具": ["小卖家素材洞察", "广告预算诊断", "低门槛多平台经营看板"],
  };
  return gaps[topic] ?? ["细分人群切入", "渠道差异化", "低成本验证路径"];
}

export function buildOpportunities(companies: CompanyRecord[]): Opportunity[] {
  const groups = new Map<string, CompanyRecord[]>();

  for (const company of companies) {
    const current = groups.get(company.topic) ?? [];
    current.push(company);
    groups.set(company.topic, current);
  }

  return Array.from(groups.entries())
    .map(([topic, records]) => {
      const cities = Array.from(new Set(records.map((record) => record.city))) as City[];
      const keywords = Array.from(new Set(records.flatMap((record) => record.keywords))).slice(0, 8);
      const heatScore = score(42 + records.length * 13 + cities.length * 6);
      const keywordScore = score(35 + keywords.length * 7);
      const whitespaceScore = score(52 + gapsForTopic(topic).length * 8);
      const opportunityScore = score(heatScore * 0.45 + keywordScore * 0.25 + whitespaceScore * 0.3);
      const confidence = confidenceFor(records.length, cities.length);

      return {
        id: `opp-${topic}`,
        title: topic,
        topic,
        cities,
        companyIds: records.map((record) => record.id),
        sampleSize: records.length,
        keywords,
        heatScore,
        keywordScore,
        whitespaceScore,
        opportunityScore,
        confidence,
        reasons: [
          `${records.length} 个样本公司进入该主题`,
          `${cities.join("、")} 出现相关新公司`,
          keywords.length > 0 ? `关键词包括 ${keywords.slice(0, 4).join("、")}` : "关键词不足，需补充来源",
        ],
        gaps: gapsForTopic(topic),
      };
    })
    .sort((a, b) => b.opportunityScore - a.opportunityScore);
}
