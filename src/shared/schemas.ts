import { z } from "zod";
import { CITIES } from "./types";

export const citySchema = z.enum(CITIES);
export const sourceKindSchema = z.enum(["gov", "third-party"]);

export const rawCompanyRecordSchema = z.object({
  id: z.string().min(1),
  sourceKind: sourceKindSchema,
  sourceName: z.string().min(1),
  sourceUrl: z.string().url(),
  rawText: z.string(),
  companyName: z.string().min(1),
  foundedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  city: citySchema,
  district: z.string(),
  address: z.string(),
  businessScope: z.string(),
  registeredCapital: z.string(),
  status: z.string(),
  creditCode: z.string(),
  tags: z.array(z.string()),
  topicHint: z.string(),
});

export const companyFeedSchema = z.union([
  z.array(rawCompanyRecordSchema),
  z.object({
    records: z.array(rawCompanyRecordSchema),
  }),
]);

export const analysisRunRequestSchema = z.object({
  profileId: z.string().min(1),
  cities: z.array(citySchema).min(1),
  anchorDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  rangeDays: z.union([z.literal(7), z.literal(30), z.literal(90)]),
  sourceKinds: z.array(sourceKindSchema).min(1),
  records: z.array(rawCompanyRecordSchema).optional(),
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
