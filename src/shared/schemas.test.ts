import { analysisRunRequestSchema, advisorRequestSchema } from "./schemas";

describe("shared schemas", () => {
  it("accepts valid analysis run requests", () => {
    expect(
      analysisRunRequestSchema.parse({
        profileId: "profile-soul-strategy",
        cities: ["北京", "上海", "深圳", "杭州", "成都"],
        anchorDate: "2026-06-21",
        rangeDays: 30,
        sourceKinds: ["gov", "third-party"],
      }),
    ).toMatchObject({ rangeDays: 30 });
  });

  it("rejects advisor requests without a question", () => {
    expect(() => advisorRequestSchema.parse({ question: "", ideaId: "idea-1" })).toThrow();
  });
});
