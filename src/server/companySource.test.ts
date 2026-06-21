import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FileCompanySource } from "./companySource";
import type { RawCompanyRecord } from "@/shared/types";

const baseRecord: RawCompanyRecord = {
  id: "real-001",
  sourceKind: "gov",
  sourceName: "测试企业数据源",
  sourceUrl: "https://example.com/real-001",
  rawText: "北京真实样本科技有限公司，经营范围包含智能客服和私域运营。",
  companyName: "北京真实样本科技有限公司",
  foundedDate: "2026-06-21",
  city: "北京",
  district: "海淀区",
  address: "北京市海淀区",
  businessScope: "智能客服；私域运营；软件开发。",
  registeredCapital: "100万元",
  status: "存续",
  creditCode: "91110100REAL001",
  tags: ["智能客服", "私域"],
  topicHint: "AI销售/私域工具",
};

describe("company sources", () => {
  it("loads real company records from a JSON feed file", async () => {
    const dir = await mkdtemp(join(tmpdir(), "startup-source-"));
    const filePath = join(dir, "companies.json");
    await writeFile(filePath, JSON.stringify({ records: [baseRecord] }), "utf8");

    const source = new FileCompanySource(filePath);
    const records = await source.fetchCompanies();

    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      id: "real-001",
      companyName: "北京真实样本科技有限公司",
      city: "北京",
    });
  });
});
