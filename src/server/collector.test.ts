import { collectCompanies, type CompanySource } from "./collector";
import type { RawCompanyRecord } from "@/shared/types";

const matchingRecord: RawCompanyRecord = {
  id: "real-001",
  sourceKind: "gov",
  sourceName: "真实企业源",
  sourceUrl: "https://example.com/real-001",
  rawText: "北京真实样本科技有限公司，智能客服。",
  companyName: "北京真实样本科技有限公司",
  foundedDate: "2026-06-21",
  city: "北京",
  district: "海淀区",
  address: "北京市海淀区",
  businessScope: "智能客服；私域运营。",
  registeredCapital: "100万元",
  status: "存续",
  creditCode: "91110100REAL001",
  tags: ["智能客服"],
  topicHint: "AI销售/私域工具",
};

const oldRecord: RawCompanyRecord = {
  ...matchingRecord,
  id: "old-001",
  companyName: "北京过期样本科技有限公司",
  foundedDate: "2026-04-01",
  creditCode: "91110100OLD001",
};

describe("collector", () => {
  it("collects from injected server sources and applies request filters", async () => {
    const source: CompanySource = {
      name: "injected-source",
      async fetchCompanies() {
        return [matchingRecord, oldRecord];
      },
    };

    const collection = await collectCompanies(
      {
        profileId: "profile-soul-strategy",
        cities: ["北京"],
        anchorDate: "2026-06-21",
        rangeDays: 30,
        sourceKinds: ["gov"],
      },
      { sources: [source] },
    );

    expect(collection.records.map((record) => record.id)).toEqual(["real-001"]);
    expect(collection.coverageRate).toBe(1);
  });
});
