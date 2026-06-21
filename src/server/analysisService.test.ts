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
});
