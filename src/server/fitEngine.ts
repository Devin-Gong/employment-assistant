import type { Opportunity, RadarScores, StartupIdea, UserProfile } from "@/shared/types";

function clamp(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function textMatches(words: string[], text: string): number {
  const normalized = text.toLowerCase();
  return words.filter((word) => normalized.includes(word.toLowerCase())).length;
}

function titleForOpportunity(topic: string): string {
  const titles: Record<string, string> = {
    "AI销售/私域工具": "面向中小商家的私域运营助手",
    "情绪陪伴/社交应用": "垂直兴趣社区的破冰工具",
    "银发健康服务": "面向子女决策的轻量陪诊协调工具",
    "跨境经营工具": "小卖家的跨境投放素材诊断工具",
  };
  return titles[topic] ?? `${topic} 的轻量创业切入点`;
}

function firstValidationStep(topic: string, days: number): string {
  const steps: Record<string, string> = {
    "AI销售/私域工具": `${days} 天内访谈 20 个中小商家，验证他们是否愿意试用获客文案和私域复盘工具。`,
    "情绪陪伴/社交应用": `${days} 天内搭建一个破冰脚本原型，邀请 30 名目标用户测试开场成功率。`,
    "银发健康服务": `${days} 天内访谈 10 个有陪诊需求的家庭，确认决策人、预算和履约顾虑。`,
    "跨境经营工具": `${days} 天内找 15 个小卖家试用素材诊断表，验证是否能提升投放判断效率。`,
  };
  return steps[topic] ?? `${days} 天内完成 15 次目标用户访谈，验证问题强度和付费意愿。`;
}

function buildRadar(profile: UserProfile, opportunity: Opportunity): RadarScores {
  const text = `${opportunity.title} ${opportunity.keywords.join(" ")} ${opportunity.gaps.join(" ")}`;
  const interestFit = clamp(45 + textMatches(profile.interests, text) * 18);
  const experienceReuse = clamp(45 + textMatches(profile.experiences, text) * 12 + profile.skills.length * 4);
  const resourceAccess = clamp(40 + opportunity.cities.filter((city) => profile.resources.cityAccess.includes(city)).length * 15);
  const hasExcluded = profile.exclusions.some((item) => text.includes(item));
  const startupEase = clamp(78 - (hasExcluded ? 40 : 0) - (profile.commitment === "副业" ? 8 : 0));

  return {
    opportunityStrength: opportunity.opportunityScore,
    interestFit,
    experienceReuse,
    resourceAccess,
    startupEase,
  };
}

function averageRadar(radar: RadarScores): number {
  return (
    radar.opportunityStrength * 0.28 +
    radar.interestFit * 0.18 +
    radar.experienceReuse * 0.22 +
    radar.resourceAccess * 0.17 +
    radar.startupEase * 0.15
  );
}

export function buildIdeasForProfile(profile: UserProfile, opportunities: Opportunity[]): StartupIdea[] {
  return opportunities
    .map((opportunity) => {
      const radar = buildRadar(profile, opportunity);
      const text = `${opportunity.title} ${opportunity.keywords.join(" ")} ${opportunity.gaps.join(" ")}`;
      const exclusionHit = profile.exclusions.find((item) => text.includes(item));
      const fitScore = clamp(averageRadar(radar) - (exclusionHit ? 25 : 0));
      const weaknesses = [
        radar.resourceAccess < 65 ? "资源可达偏低，需要补充目标用户触达渠道" : "",
        radar.startupEase < 65 ? "启动难度偏高，需要缩小第一版履约范围" : "",
        exclusionHit ? `命中排除项：${exclusionHit}` : "",
      ].filter(Boolean);

      return {
        id: `idea-${opportunity.id}`,
        title: titleForOpportunity(opportunity.topic),
        opportunityId: opportunity.id,
        opportunityScore: opportunity.opportunityScore,
        fitScore,
        radar,
        fitReasons: [
          `关联机会主题：${opportunity.title}`,
          `可复用能力：${profile.skills.slice(0, 3).join("、")}`,
          `可触达城市：${profile.resources.cityAccess.join("、")}`,
        ],
        weaknesses,
        firstValidationStep: firstValidationStep(opportunity.topic, profile.validationWindowDays),
        evidenceCompanyIds: opportunity.companyIds,
        confidence: opportunity.confidence,
      };
    })
    .sort((a, b) => b.fitScore - a.fitScore)
    .slice(0, 5);
}
