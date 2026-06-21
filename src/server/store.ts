import type { AnalysisResult } from "@/shared/types";

const analysisResults = new Map<string, AnalysisResult>();

export function saveAnalysisResult(result: AnalysisResult): string {
  const id = result.collection.id;
  analysisResults.set(id, result);
  return id;
}

export function getAnalysisResult(id: string): AnalysisResult | null {
  return analysisResults.get(id) ?? null;
}
