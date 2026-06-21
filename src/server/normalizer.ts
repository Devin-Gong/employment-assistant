import type { CompanyRecord, Confidence, RawCompanyRecord } from "@/shared/types";

const KEYWORDS = [
  "AI",
  "Agent",
  "智能客服",
  "私域",
  "获客",
  "SaaS",
  "情绪陪伴",
  "兴趣社区",
  "社交",
  "银发",
  "陪诊",
  "康养",
  "跨境",
  "广告优化",
  "短视频",
  "CRM",
];

const TOPIC_RULES: Array<{ topic: string; keywords: string[] }> = [
  { topic: "AI销售/私域工具", keywords: ["智能客服", "私域", "获客", "外呼", "CRM"] },
  { topic: "情绪陪伴/社交应用", keywords: ["情绪陪伴", "兴趣社区", "社交", "破冰", "虚拟互动"] },
  { topic: "银发健康服务", keywords: ["银发", "陪诊", "康养", "健康管理", "上门陪护"] },
  { topic: "跨境经营工具", keywords: ["跨境", "广告投放", "短视频", "电商"] },
];

function normalizeName(name: string): string {
  return name.replace(/[（）()]/g, "").trim();
}

function extractKeywords(record: RawCompanyRecord): string[] {
  const haystack = `${record.companyName} ${record.businessScope} ${record.rawText} ${record.tags.join(" ")}`;
  return KEYWORDS.filter((keyword) => haystack.includes(keyword));
}

function inferTopic(record: RawCompanyRecord, keywords: string[]): string {
  const haystack = `${record.businessScope} ${record.rawText} ${record.tags.join(" ")} ${keywords.join(" ")}`;
  const matched = TOPIC_RULES.find((rule) => rule.keywords.some((keyword) => haystack.includes(keyword)));
  return matched?.topic ?? record.topicHint;
}

function inferConfidence(record: RawCompanyRecord, keywords: string[]): Confidence {
  if (!record.businessScope || keywords.length === 0) return "low";
  if (record.sourceKind === "gov" && keywords.length >= 2) return "high";
  return "medium";
}

export function normalizeCompanies(rawRecords: RawCompanyRecord[]): CompanyRecord[] {
  const byKey = new Map<string, CompanyRecord>();

  for (const record of rawRecords) {
    const key = record.creditCode || `${record.companyName}-${record.city}`;
    const keywords = extractKeywords(record);
    const next: CompanyRecord = {
      ...record,
      normalizedName: normalizeName(record.companyName),
      keywords,
      topic: inferTopic(record, keywords),
      confidence: inferConfidence(record, keywords),
      sourceIds: [record.id],
    };

    const existing = byKey.get(key);
    if (existing) {
      existing.sourceIds.push(record.id);
      existing.keywords = Array.from(new Set([...existing.keywords, ...next.keywords]));
      existing.confidence = existing.confidence === "high" || next.confidence === "high" ? "high" : "medium";
    } else {
      byKey.set(key, next);
    }
  }

  return Array.from(byKey.values());
}
