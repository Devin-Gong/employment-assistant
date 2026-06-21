import { DEFAULT_CITIES, DEFAULT_PROFILE } from "@/server/seedData";
import type { AnalysisResult } from "@/shared/types";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import WorkbenchClient from "./WorkbenchClient";

const mockResult: AnalysisResult = {
  activeProfile: DEFAULT_PROFILE,
  collection: {
    id: "collection-2026-06-21",
    cities: DEFAULT_CITIES,
    anchorDate: "2026-06-21",
    rangeDays: 30,
    sourceKinds: ["gov", "third-party"],
    records: [],
    failures: [],
    coverageRate: 1,
  },
  companies: [],
  opportunities: [
    {
      id: "opp-1",
      title: "AI销售/私域工具",
      topic: "AI销售/私域工具",
      cities: ["深圳", "杭州"],
      companyIds: ["raw-001"],
      sampleSize: 2,
      keywords: ["私域", "获客"],
      heatScore: 82,
      keywordScore: 76,
      whitespaceScore: 70,
      opportunityScore: 78,
      confidence: "high",
      reasons: ["2 个样本公司进入该主题"],
      gaps: ["中小商家低成本冷启动"],
    },
  ],
  ideas: [
    {
      id: "idea-1",
      title: "面向中小商家的私域运营助手",
      opportunityId: "opp-1",
      opportunityScore: 78,
      fitScore: 86,
      radar: { opportunityStrength: 78, interestFit: 90, experienceReuse: 88, resourceAccess: 72, startupEase: 82 },
      fitReasons: ["可复用产品策略能力"],
      weaknesses: ["需要补充商家触达渠道"],
      firstValidationStep: "7 天内访谈 20 个中小商家。",
      evidenceCompanyIds: ["raw-001"],
      confidence: "high",
    },
  ],
};

describe("WorkbenchClient", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("/api/analysis/run")) {
          return new Response(JSON.stringify(mockResult), { status: 200 });
        }
        return new Response(
          JSON.stringify({
            answer: "这个方向适合你的原因是：可复用产品策略能力。",
            citations: ["画像：产品策略人创业版"],
            unsupported: false,
          }),
          { status: 200 },
        );
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("runs analysis and presents dual lists without chatbot-first UI copy", async () => {
    const user = userEvent.setup();
    render(<WorkbenchClient profile={DEFAULT_PROFILE} cities={DEFAULT_CITIES} />);

    await user.click(screen.getByRole("button", { name: "采集并分析" }));

    expect(await screen.findByText("今日行业机会榜")).toBeInTheDocument();
    expect(screen.getByText("适合我的创业方向")).toBeInTheDocument();
    expect(screen.getByText("面向中小商家的私域运营助手")).toBeInTheDocument();
    expect(screen.queryByText(/AI助手|聊天机器人/)).not.toBeInTheDocument();
  });
});
