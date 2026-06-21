import { answerAdvisorQuestion } from "@/server/advisor";
import { getAnalysisResult } from "@/server/store";
import { advisorRouteRequestSchema } from "@/shared/schemas";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = advisorRouteRequestSchema.parse(await request.json());
    const result = await getAnalysisResult(body.analysisId);
    if (!result) {
      return NextResponse.json({ error: "Analysis result not found" }, { status: 404 });
    }

    const idea = result.ideas.find((item) => item.id === body.ideaId) ?? result.ideas[0];
    const opportunity =
      result.opportunities.find((item) => item.id === (body.opportunityId ?? idea?.opportunityId)) ?? result.opportunities[0];
    if (!idea || !opportunity) {
      return NextResponse.json({ error: "Advisor context not found" }, { status: 400 });
    }

    return NextResponse.json(
      answerAdvisorQuestion(body.question, {
        profile: result.activeProfile,
        idea,
        opportunity,
        companies: result.companies,
      }),
    );
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Advisor failed" }, { status: 400 });
  }
}
