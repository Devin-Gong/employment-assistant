import { readFile } from "node:fs/promises";
import type { AnalysisRunRequest } from "@/shared/schemas";
import { companyFeedSchema, rawCompanyRecordSchema } from "@/shared/schemas";
import type { RawCompanyRecord } from "@/shared/types";
import { SEED_RAW_COMPANIES } from "./seedData";

export interface CompanySource {
  name: string;
  fetchCompanies(input?: AnalysisRunRequest): Promise<RawCompanyRecord[]>;
}

function recordsFromPayload(payload: unknown): RawCompanyRecord[] {
  const parsed = companyFeedSchema.parse(payload);
  return Array.isArray(parsed) ? parsed : parsed.records;
}

function parseCompanyFeed(text: string): RawCompanyRecord[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return recordsFromPayload(JSON.parse(trimmed));
  }

  return trimmed
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => rawCompanyRecordSchema.parse(JSON.parse(line)));
}

export class SeedCompanySource implements CompanySource {
  name = "seed";

  async fetchCompanies(): Promise<RawCompanyRecord[]> {
    return SEED_RAW_COMPANIES;
  }
}

export class RequestCompanySource implements CompanySource {
  name = "request-records";

  constructor(private readonly records: RawCompanyRecord[]) {}

  async fetchCompanies(): Promise<RawCompanyRecord[]> {
    return this.records;
  }
}

export class FileCompanySource implements CompanySource {
  name: string;

  constructor(private readonly filePath: string) {
    this.name = `file:${filePath}`;
  }

  async fetchCompanies(): Promise<RawCompanyRecord[]> {
    const text = await readFile(this.filePath, "utf8");
    return parseCompanyFeed(text);
  }
}

export class HttpCompanySource implements CompanySource {
  name: string;

  constructor(
    private readonly endpoint: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {
    this.name = `http:${endpoint}`;
  }

  async fetchCompanies(input?: AnalysisRunRequest): Promise<RawCompanyRecord[]> {
    const url = new URL(this.endpoint);
    if (input) {
      url.searchParams.set("anchorDate", input.anchorDate);
      url.searchParams.set("rangeDays", String(input.rangeDays));
      url.searchParams.set("cities", input.cities.join(","));
      url.searchParams.set("sourceKinds", input.sourceKinds.join(","));
    }

    const response = await this.fetchImpl(url);
    if (!response.ok) {
      throw new Error(`company source returned ${response.status}`);
    }

    return recordsFromPayload(await response.json());
  }
}

export function resolveCompanySources(env: NodeJS.ProcessEnv = process.env): CompanySource[] {
  const sources: CompanySource[] = [];

  const filePaths = env.STARTUP_COMPANY_DATA_PATH?.split(",").map((item) => item.trim()).filter(Boolean) ?? [];
  for (const filePath of filePaths) {
    sources.push(new FileCompanySource(filePath));
  }

  if (env.STARTUP_COMPANY_SOURCE_URL) {
    sources.push(new HttpCompanySource(env.STARTUP_COMPANY_SOURCE_URL));
  }

  if (sources.length === 0 || env.STARTUP_COMPANY_INCLUDE_SEED_FALLBACK === "1") {
    sources.push(new SeedCompanySource());
  }

  return sources;
}
