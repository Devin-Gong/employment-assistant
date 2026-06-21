import type { AdvisorAnswer, CompanyRecord, Opportunity, StartupIdea, UserProfile } from "@/shared/types";

interface AdvisorContext {
  profile: UserProfile;
  opportunity: Opportunity;
  idea: StartupIdea;
  companies: CompanyRecord[];
}

export function answerAdvisorQuestion(question: string, context: AdvisorContext): AdvisorAnswer {
  const evidenceIds = new Set(context.idea.evidenceCompanyIds);
  const evidence = context.companies.filter((company) => evidenceIds.has(company.id)).slice(0, 3);

  if (evidence.length === 0) {
    return {
      unsupported: true,
      answer: "当前证据不足，无法支持这个判断。请先补充样本公司或重新运行分析。",
      citations: [],
    };
  }

  if (question.includes("资源") || question.includes("短板")) {
    return {
      unsupported: false,
      answer: `主要短板是：${context.idea.weaknesses[0] ?? "资源验证还不充分"}。建议先补充目标用户触达渠道，再推进验证。`,
      citations: [`画像：${context.profile.versionName}`, `方向：${context.idea.title}`, ...evidence.map((company) => company.companyName)],
    };
  }

  return {
    unsupported: false,
    answer: `这个方向适合你的原因是：${context.idea.fitReasons.join("；")}。机会分 ${context.idea.opportunityScore}，适配分 ${context.idea.fitScore}。`,
    citations: [
      `画像：${context.profile.versionName}`,
      `机会：${context.opportunity.title}`,
      ...evidence.map((company) => `${company.companyName}：${company.businessScope}`),
    ],
  };
}
