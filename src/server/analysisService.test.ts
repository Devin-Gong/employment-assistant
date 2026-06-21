import { runAnalysis } from "./analysisService";

describe("analysis service", () => {
  it("runs collection, normalization, opportunity scoring, and fit scoring on the server", async () => {
    const result = await runAnalysis({
      profileId: "profile-soul-strategy",
      cities: ["北京", "上海", "深圳", "杭州", "成都"],
      anchorDate: "2026-06-21",
      rangeDays: 30,
      sourceKinds: ["gov", "third-party"],
    });

    expect(result.collection.records.length).toBeGreaterThanOrEqual(8);
    expect(result.opportunities.length).toBeGreaterThanOrEqual(3);
    expect(result.ideas.length).toBeGreaterThanOrEqual(3);
    expect(result.ideas[0].radar.resourceAccess).toBeGreaterThan(0);
  });

  it("blocks personal fit output when profile is missing", async () => {
    await expect(
      runAnalysis({
        profileId: "missing-profile",
        cities: ["北京"],
        anchorDate: "2026-06-21",
        rangeDays: 30,
        sourceKinds: ["gov"],
      }),
    ).rejects.toThrow("Profile not found");
  });

  it("analyzes request-provided company records instead of falling back to seed data", async () => {
    const result = await runAnalysis({
      profileId: "profile-soul-strategy",
      cities: ["北京"],
      anchorDate: "2026-06-21",
      rangeDays: 30,
      sourceKinds: ["gov"],
      records: [
        {
          id: "live-001",
          sourceKind: "gov",
          sourceName: "实时企业采集任务",
          sourceUrl: "https://example.com/live-001",
          rawText: "北京实时增长科技有限公司，经营范围包括智能客服和私域获客。",
          companyName: "北京实时增长科技有限公司",
          foundedDate: "2026-06-21",
          city: "北京",
          district: "海淀区",
          address: "北京市海淀区",
          businessScope: "智能客服；私域获客；软件开发。",
          registeredCapital: "100万元",
          status: "存续",
          creditCode: "91110100LIVE001",
          tags: ["智能客服", "私域"],
          topicHint: "AI销售/私域工具",
        },
      ],
    });

    expect(result.collection.records.map((record) => record.id)).toEqual(["live-001"]);
    expect(result.companies[0].companyName).toBe("北京实时增长科技有限公司");
  });
});
