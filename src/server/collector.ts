import type { AnalysisRunRequest } from "@/shared/schemas";
import type { CollectionFailure, CollectionRun, RawCompanyRecord } from "@/shared/types";
import { createHash } from "node:crypto";
import { RequestCompanySource, resolveCompanySources, type CompanySource } from "./companySource";

export type { CompanySource } from "./companySource";

interface CollectCompaniesOptions {
  sources?: CompanySource[];
}

function daysBetween(anchorDate: string, foundedDate: string): number {
  const anchor = new Date(`${anchorDate}T00:00:00`);
  const founded = new Date(`${foundedDate}T00:00:00`);
  return Math.round((anchor.getTime() - founded.getTime()) / 86_400_000);
}

export async function collectCompanies(input: AnalysisRunRequest, options: CollectCompaniesOptions = {}): Promise<CollectionRun> {
  const sources = options.sources ?? (input.records?.length ? [new RequestCompanySource(input.records)] : resolveCompanySources());
  const collected: RawCompanyRecord[] = [];
  const failures: CollectionFailure[] = [];

  for (const source of sources) {
    try {
      collected.push(...(await source.fetchCompanies(input)));
    } catch (error) {
      const reason = `${source.name}: ${error instanceof Error ? error.message : "unknown collection failure"}`;
      for (const city of input.cities) {
        for (const sourceKind of input.sourceKinds) {
          failures.push({ city, sourceKind, reason });
        }
      }
    }
  }

  const records = dedupeRecords(collected).filter((record) => {
    const age = daysBetween(input.anchorDate, record.foundedDate);
    return (
      input.cities.includes(record.city) &&
      input.sourceKinds.includes(record.sourceKind) &&
      age >= 0 &&
      age <= input.rangeDays
    );
  });
  const coveredCities = new Set(records.map((record) => record.city));

  return {
    id: collectionId(input, records),
    cities: input.cities,
    anchorDate: input.anchorDate,
    rangeDays: input.rangeDays,
    sourceKinds: input.sourceKinds,
    records,
    failures,
    coverageRate: input.cities.length === 0 ? 0 : coveredCities.size / input.cities.length,
  };
}

function dedupeRecords(records: RawCompanyRecord[]): RawCompanyRecord[] {
  const byKey = new Map<string, RawCompanyRecord>();
  for (const record of records) {
    const key = record.creditCode || record.id || `${record.companyName}-${record.city}-${record.foundedDate}`;
    if (!byKey.has(key)) {
      byKey.set(key, record);
    }
  }
  return Array.from(byKey.values());
}

function collectionId(input: AnalysisRunRequest, records: RawCompanyRecord[]): string {
  const digest = createHash("sha1")
    .update(
      JSON.stringify({
        anchorDate: input.anchorDate,
        cities: input.cities,
        rangeDays: input.rangeDays,
        sourceKinds: input.sourceKinds,
        records: records.map((record) => record.id).sort(),
      }),
    )
    .digest("hex")
    .slice(0, 10);
  return `collection-${input.anchorDate}-${digest}`;
}
