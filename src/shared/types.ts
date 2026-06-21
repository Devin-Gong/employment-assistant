export const CITIES = ["北京", "上海", "深圳", "杭州", "成都"] as const;
export type City = (typeof CITIES)[number];

export type SourceKind = "gov" | "third-party";
export type Confidence = "high" | "medium" | "low";
export type Commitment = "副业" | "全职" | "小团队";

export interface ProfileResources {
  cityAccess: City[];
  network: string[];
  channels: string[];
  capitalLevel: "低" | "中" | "高";
  weeklyHours: number;
}

export interface UserProfile {
  id: string;
  versionName: string;
  role: string;
  experiences: string[];
  projects: string[];
  skills: string[];
  interests: string[];
  exclusions: string[];
  resources: ProfileResources;
  commitment: Commitment;
  validationWindowDays: 7 | 30 | 90;
}

export interface RawCompanyRecord {
  id: string;
  sourceKind: SourceKind;
  sourceName: string;
  sourceUrl: string;
  rawText: string;
  companyName: string;
  foundedDate: string;
  city: City;
  district: string;
  address: string;
  businessScope: string;
  registeredCapital: string;
  status: string;
  creditCode: string;
  tags: string[];
  topicHint: string;
}

export interface CompanyRecord extends RawCompanyRecord {
  normalizedName: string;
  keywords: string[];
  topic: string;
  confidence: Confidence;
  sourceIds: string[];
}

export interface CollectionFailure {
  city: City;
  sourceKind: SourceKind;
  reason: string;
}

export interface CollectionRun {
  id: string;
  cities: City[];
  anchorDate: string;
  rangeDays: number;
  sourceKinds: SourceKind[];
  records: RawCompanyRecord[];
  failures: CollectionFailure[];
  coverageRate: number;
}

export interface Opportunity {
  id: string;
  title: string;
  topic: string;
  cities: City[];
  companyIds: string[];
  sampleSize: number;
  keywords: string[];
  heatScore: number;
  keywordScore: number;
  whitespaceScore: number;
  opportunityScore: number;
  confidence: Confidence;
  reasons: string[];
  gaps: string[];
}

export interface RadarScores {
  opportunityStrength: number;
  interestFit: number;
  experienceReuse: number;
  resourceAccess: number;
  startupEase: number;
}

export interface StartupIdea {
  id: string;
  title: string;
  opportunityId: string;
  opportunityScore: number;
  fitScore: number;
  radar: RadarScores;
  fitReasons: string[];
  weaknesses: string[];
  firstValidationStep: string;
  evidenceCompanyIds: string[];
  confidence: Confidence;
}

export interface AnalysisResult {
  collection: CollectionRun;
  companies: CompanyRecord[];
  opportunities: Opportunity[];
  ideas: StartupIdea[];
  activeProfile: UserProfile;
}

export interface AdvisorAnswer {
  answer: string;
  citations: string[];
  unsupported: boolean;
}
