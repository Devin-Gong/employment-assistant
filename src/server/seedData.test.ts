import { DEFAULT_CITIES, DEFAULT_PROFILE, SEED_RAW_COMPANIES } from "./seedData";

describe("server seed data", () => {
  it("covers five cities and multiple opportunity topics", () => {
    expect(DEFAULT_CITIES).toEqual(["北京", "上海", "深圳", "杭州", "成都"]);
    expect(new Set(SEED_RAW_COMPANIES.map((company) => company.city)).size).toBe(5);
    expect(new Set(SEED_RAW_COMPANIES.map((company) => company.topicHint)).size).toBeGreaterThanOrEqual(3);
  });

  it("has a complete default strategy-product profile", () => {
    expect(DEFAULT_PROFILE.role).toContain("推荐广场");
    expect(DEFAULT_PROFILE.skills).toContain("产品策略");
    expect(DEFAULT_PROFILE.resources.cityAccess).toContain("上海");
  });
});
