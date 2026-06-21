import { z } from "zod";
import { CITIES } from "./types";

export const citySchema = z.enum(CITIES);
export const sourceKindSchema = z.enum(["gov", "third-party"]);

export const analysisRunRequestSchema = z.object({
  profileId: z.string().min(1),
  cities: z.array(citySchema).min(1),
  anchorDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  rangeDays: z.union([z.literal(7), z.literal(30), z.literal(90)]),
  sourceKinds: z.array(sourceKindSchema).min(1),
});

export const advisorRequestSchema = z.object({
  question: z.string().trim().min(1),
  opportunityId: z.string().optional(),
  ideaId: z.string().optional(),
});

export const advisorRouteRequestSchema = advisorRequestSchema.extend({
  analysisId: z.string().min(1),
});

export type AnalysisRunRequest = z.infer<typeof analysisRunRequestSchema>;
export type AdvisorRequest = z.infer<typeof advisorRequestSchema>;
export type AdvisorRouteRequest = z.infer<typeof advisorRouteRequestSchema>;
