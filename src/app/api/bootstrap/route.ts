import { DEFAULT_CITIES, DEFAULT_PROFILE } from "@/server/seedData";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    profile: DEFAULT_PROFILE,
    cities: DEFAULT_CITIES,
    sourceKinds: ["gov", "third-party"],
  });
}
