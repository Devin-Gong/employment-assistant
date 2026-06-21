import type { AnalysisRunRequest } from "@/shared/schemas";
import type { CollectionRun } from "@/shared/types";
import { SEED_RAW_COMPANIES } from "./seedData";

function daysBetween(anchorDate: string, foundedDate: string): number {
  const anchor = new Date(`${anchorDate}T00:00:00`);
  const founded = new Date(`${foundedDate}T00:00:00`);
  return Math.round((anchor.getTime() - founded.getTime()) / 86_400_000);
}

export async function collectCompanies(input: AnalysisRunRequest): Promise<CollectionRun> {
  const records = SEED_RAW_COMPANIES.filter((record) => {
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
    id: `collection-${input.anchorDate}`,
    cities: input.cities,
    anchorDate: input.anchorDate,
    rangeDays: input.rangeDays,
    sourceKinds: input.sourceKinds,
    records,
    failures: [],
    coverageRate: input.cities.length === 0 ? 0 : coveredCities.size / input.cities.length,
  };
}
