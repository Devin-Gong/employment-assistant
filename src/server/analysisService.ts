import { analysisRunRequestSchema, type AnalysisRunRequest } from "@/shared/schemas";
import type { AnalysisResult } from "@/shared/types";
import { collectCompanies } from "./collector";
import { buildIdeasForProfile } from "./fitEngine";
import { normalizeCompanies } from "./normalizer";
import { buildOpportunities } from "./opportunityEngine";
import { getProfile, isProfileComplete } from "./profileService";

export async function runAnalysis(rawInput: AnalysisRunRequest): Promise<AnalysisResult> {
  const input = analysisRunRequestSchema.parse(rawInput);
  const activeProfile = getProfile(input.profileId);
  if (!activeProfile) {
    throw new Error("Profile not found");
  }

  const collection = await collectCompanies(input);
  const companies = normalizeCompanies(collection.records);
  const opportunities = buildOpportunities(companies);
  const ideas = isProfileComplete(activeProfile) ? buildIdeasForProfile(activeProfile, opportunities) : [];

  return {
    collection,
    companies,
    opportunities,
    ideas,
    activeProfile,
  };
}
