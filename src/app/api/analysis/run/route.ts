import { runAnalysis } from "@/server/analysisService";
import { saveAnalysisResult } from "@/server/store";
import { analysisRunRequestSchema } from "@/shared/schemas";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const input = analysisRunRequestSchema.parse(await request.json());
    const result = await runAnalysis(input);
    await saveAnalysisResult(result);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Analysis failed" }, { status: 400 });
  }
}
