import { answerAdvisorQuestion } from "./advisor";
import { runAnalysis } from "./analysisService";

describe("advisor", () => {
  it("answers from selected idea evidence", async () => {
    const result = await runAnalysis({
      profileId: "profile-soul-strategy",
      cities: ["北京", "上海", "深圳", "杭州", "成都"],
      anchorDate: "2026-06-21",
      rangeDays: 30,
      sourceKinds: ["gov", "third-party"],
    });
    const idea = result.ideas[0];
    const opportunity = result.opportunities.find((item) => item.id === idea.opportunityId)!;

    const answer = answerAdvisorQuestion("为什么这个方向适合我？", {
      profile: result.activeProfile,
      idea,
      opportunity,
      companies: result.companies,
    });

    expect(answer.unsupported).toBe(false);
    expect(answer.answer).toContain("适合");
    expect(answer.citations.length).toBeGreaterThan(1);
  });
});
