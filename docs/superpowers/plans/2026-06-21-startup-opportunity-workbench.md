# Startup Opportunity Workbench Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-stack Next.js MVP for the startup opportunity research workbench: profile-first analysis, server-side collection/normalization/scoring, dual opportunity/idea lists, purple energetic UI, radar fit chart, evidence drawer, and evidence-bound research advisor.

**Architecture:** Use one Next.js App Router application for frontend and backend. Browser UI calls Next.js route handlers; route handlers call Node.js server modules under `src/server`; shared contracts live under `src/shared`; the MVP uses a file-backed Node.js store plus deterministic seed collection so the backend boundary is real before live public-source adapters are added.

**Tech Stack:** Next.js, React, TypeScript, Node.js route handlers, Vitest, Testing Library, zod, lucide-react, CSS modules/global CSS, custom SVG charts.

---

## UI/UX Pro Max Design Direction

The UI must follow `ui-ux-pro-max` guidance for dashboard products:

- Product pattern: data-dense research dashboard with drill-down detail, not a landing page and not an AI chat product.
- Theme: purple primary with energetic secondary accents. Use purple as the brand anchor, balanced by coral, cyan, green, and neutral surfaces so the interface does not become one-note.
- Keywords: 有活力, 创新性, 清晰, 研究感, 产品化.
- Avoid: generic AI gradients, chatbot-first layout, floating orb backgrounds, neon cyber styling, emoji icons, placeholder-only forms, color-only chart meaning.
- Typography: use `Noto Sans SC` for Chinese readability; optional numeric labels use tabular figures.
- Layout: desktop uses profile/collection top band, three-column workbench, and bottom evidence drawer; mobile stacks sections in workflow order.
- Accessibility: visible labels, keyboard focus, 44px minimum targets, chart text fallback, reduced-motion support, no hover-only interactions.

Design tokens to implement in `src/app/globals.css`:

```css
:root {
  --color-primary: #7c3aed;
  --color-primary-strong: #6d28d9;
  --color-primary-soft: #ede9fe;
  --color-accent-coral: #f43f5e;
  --color-accent-cyan: #06b6d4;
  --color-accent-green: #059669;
  --color-background: #f8f7ff;
  --color-surface: #ffffff;
  --color-surface-raised: #fbfaff;
  --color-foreground: #1f1b2e;
  --color-muted: #6b647a;
  --color-border: #ded8f5;
  --color-warning: #b45309;
  --color-danger: #dc2626;
  --shadow-raised: 0 14px 36px rgba(70, 52, 130, 0.12);
  --radius-card: 8px;
  --font-sans: "Noto Sans SC", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
```

Product chrome should not use generic “AI assistant” language. Use “研究顾问”, “机会解释”, “模型分析”, or “证据链” instead. Evidence and industry labels may still contain real source terms such as “AI销售” when they come from company records or opportunity topics.

## Scope Split

This plan implements a working vertical slice across frontend and backend. Live scraping of政务/信用公示网页 and third-party enterprise pages remains out of scope for this first implementation; it is represented by a server-side Collector interface and seed adapter. That keeps API keys, future crawler logic, snapshots, and model calls on the Node.js side instead of in the browser.

## File Structure

- Create `package.json`, `next.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `vitest.setup.ts`.
- Create `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`.
- Create API routes: `src/app/api/bootstrap/route.ts`, `src/app/api/analysis/run/route.ts`, `src/app/api/advisor/route.ts`.
- Create shared contracts: `src/shared/types.ts`, `src/shared/schemas.ts`.
- Create server modules: `src/server/seedData.ts`, `src/server/store.ts`, `src/server/profileService.ts`, `src/server/collector.ts`, `src/server/normalizer.ts`, `src/server/opportunityEngine.ts`, `src/server/fitEngine.ts`, `src/server/advisor.ts`, `src/server/analysisService.ts`.
- Create client UI: `src/components/WorkbenchClient.tsx`, `src/components/ProfilePanel.tsx`, `src/components/CollectionPanel.tsx`, `src/components/OpportunityList.tsx`, `src/components/IdeaList.tsx`, `src/components/RadarChart.tsx`, `src/components/AdvisorPanel.tsx`, `src/components/EvidenceDrawer.tsx`.
- Create tests: `src/server/*.test.ts`, `src/shared/*.test.ts`, `src/components/*.test.tsx`.

---

### Task 1: Scaffold Next.js Full-Stack App And Design Tokens

**Files:**
- Create: `package.json`
- Create: `next.config.mjs`
- Create: `tsconfig.json`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`
- Test: `src/app/page.test.tsx`

- [ ] **Step 1: Create project configuration**

Create `package.json`:

```json
{
  "name": "startup-opportunity-workbench",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit",
    "lint": "next lint"
  },
  "dependencies": {
    "lucide-react": "latest",
    "next": "latest",
    "react": "latest",
    "react-dom": "latest",
    "zod": "latest"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@testing-library/user-event": "latest",
    "@types/node": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "jsdom": "latest",
    "typescript": "latest",
    "vitest": "latest"
  }
}
```

Create `next.config.mjs`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./vitest.setup.ts",
  },
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname,
    },
  },
});
```

Create `vitest.setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 2: Install dependencies**

Run:

```bash
npm install
```

Expected: `package-lock.json` is created and the command exits with status `0`.

- [ ] **Step 3: Add app shell and purple design tokens**

Create `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "创业机会研究工作台",
  description: "基于新成立公司信号生成行业机会和个人创业方向。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
```

Create `src/app/page.tsx`:

```tsx
export default function HomePage() {
  return (
    <main className="app-shell">
      <header className="hero-band">
        <p className="eyebrow">创业机会研究工作台</p>
        <h1>从新成立公司里发现行业机会，再匹配适合你的创业路径</h1>
        <p className="hero-copy">先建立个人画像，再运行城市与行业信号分析，所有结论都能回到样本公司和证据链。</p>
      </header>
    </main>
  );
}
```

Create `src/app/globals.css`:

```css
:root {
  --color-primary: #7c3aed;
  --color-primary-strong: #6d28d9;
  --color-primary-soft: #ede9fe;
  --color-accent-coral: #f43f5e;
  --color-accent-cyan: #06b6d4;
  --color-accent-green: #059669;
  --color-background: #f8f7ff;
  --color-surface: #ffffff;
  --color-surface-raised: #fbfaff;
  --color-foreground: #1f1b2e;
  --color-muted: #6b647a;
  --color-border: #ded8f5;
  --color-warning: #b45309;
  --color-danger: #dc2626;
  --shadow-raised: 0 14px 36px rgba(70, 52, 130, 0.12);
  --radius-card: 8px;
  --font-sans: "Noto Sans SC", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100dvh;
  color: var(--color-foreground);
  background: var(--color-background);
  font-family: var(--font-sans);
}

button,
input,
textarea,
select {
  font: inherit;
}

button {
  cursor: pointer;
}

:focus-visible {
  outline: 3px solid rgba(124, 58, 237, 0.45);
  outline-offset: 2px;
}

.app-shell {
  min-height: 100dvh;
  padding: 24px;
}

.hero-band {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: linear-gradient(135deg, #ffffff 0%, #f4f0ff 58%, #eefbfd 100%);
  box-shadow: var(--shadow-raised);
  padding: 28px;
}

.eyebrow {
  margin: 0 0 8px;
  color: var(--color-primary-strong);
  font-size: 13px;
  font-weight: 800;
}

h1 {
  max-width: 920px;
  margin: 0;
  font-size: clamp(28px, 4vw, 44px);
  line-height: 1.18;
  letter-spacing: 0;
}

.hero-copy {
  max-width: 760px;
  margin: 14px 0 0;
  color: var(--color-muted);
  font-size: 16px;
  line-height: 1.7;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
```

- [ ] **Step 4: Add smoke test**

Create `src/app/page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders product-led startup workbench copy without AI framing", () => {
    render(<HomePage />);

    expect(screen.getByText("创业机会研究工作台")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /发现行业机会/ })).toBeInTheDocument();
    expect(screen.queryByText(/AI助手|AI 顾问|聊天机器人/)).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 5: Verify**

Run:

```bash
npm test -- src/app/page.test.tsx
npm run typecheck
npm run build
```

Expected: all commands exit with status `0`.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json next.config.mjs tsconfig.json vitest.config.ts vitest.setup.ts src/app
git commit -m "chore: scaffold nextjs opportunity workbench"
```

---

### Task 2: Shared Contracts And Server Seed Data

**Files:**
- Create: `src/shared/types.ts`
- Create: `src/shared/schemas.ts`
- Create: `src/server/seedData.ts`
- Test: `src/shared/schemas.test.ts`
- Test: `src/server/seedData.test.ts`

- [ ] **Step 1: Add failing tests**

Create `src/shared/schemas.test.ts`:

```ts
import { analysisRunRequestSchema, advisorRequestSchema } from "./schemas";

describe("shared schemas", () => {
  it("accepts valid analysis run requests", () => {
    expect(
      analysisRunRequestSchema.parse({
        profileId: "profile-soul-strategy",
        cities: ["北京", "上海", "深圳", "杭州", "成都"],
        anchorDate: "2026-06-21",
        rangeDays: 30,
        sourceKinds: ["gov", "third-party"],
      }),
    ).toMatchObject({ rangeDays: 30 });
  });

  it("rejects advisor requests without a question", () => {
    expect(() => advisorRequestSchema.parse({ question: "", ideaId: "idea-1" })).toThrow();
  });
});
```

Create `src/server/seedData.test.ts`:

```ts
import { DEFAULT_CITIES, DEFAULT_PROFILE, SEED_RAW_COMPANIES } from "./seedData";

describe("server seed data", () => {
  it("covers five cities and multiple opportunity topics", () => {
    expect(DEFAULT_CITIES).toEqual(["北京", "上海", "深圳", "杭州", "成都"]);
    expect(new Set(SEED_RAW_COMPANIES.map((company) => company.city)).size).toBe(5);
    expect(new Set(SEED_RAW_COMPANIES.map((company) => company.topicHint)).size).toBeGreaterThanOrEqual(3);
  });

  it("has a complete default strategy-product profile", () => {
    expect(DEFAULT_PROFILE.role).toContain("推荐广场");
    expect(DEFAULT_PROFILE.skills).toContain("产品策略");
    expect(DEFAULT_PROFILE.resources.cityAccess).toContain("上海");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run:

```bash
npm test -- src/shared/schemas.test.ts src/server/seedData.test.ts
```

Expected: FAIL because shared contracts and seed data do not exist.

- [ ] **Step 3: Add shared contracts**

Create `src/shared/types.ts`:

```ts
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

export interface CollectionFailure {
  city: City;
  sourceKind: SourceKind;
  reason: string;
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
```

Create `src/shared/schemas.ts`:

```ts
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
```

- [ ] **Step 4: Add seed data**

Create `src/server/seedData.ts`:

```ts
import type { City, RawCompanyRecord, UserProfile } from "@/shared/types";

export const DEFAULT_CITIES: City[] = ["北京", "上海", "深圳", "杭州", "成都"];

export const DEFAULT_PROFILE: UserProfile = {
  id: "profile-soul-strategy",
  versionName: "产品策略人创业版",
  role: "推荐广场策略产品经理",
  experiences: ["推荐策略", "社交产品", "双向私聊转化", "用户分层", "数据分析"],
  projects: ["推荐广场供给策略", "标签体系优化", "曝光到双向私聊率分析"],
  skills: ["产品策略", "数据分析", "推荐系统理解", "用户洞察", "增长实验"],
  interests: ["AI", "社交", "工具", "本地生活", "内容社区"],
  exclusions: ["重供应链", "线下门店", "强地推"],
  resources: {
    cityAccess: ["上海", "北京", "杭州"],
    network: ["产品经理", "运营", "数据分析师", "内容创业者"],
    channels: ["线上社群", "行业访谈", "产品原型测试"],
    capitalLevel: "中",
    weeklyHours: 15,
  },
  commitment: "副业",
  validationWindowDays: 7,
};

export const SEED_RAW_COMPANIES: RawCompanyRecord[] = [
  {
    id: "raw-001",
    sourceKind: "gov",
    sourceName: "信用公示公开页",
    sourceUrl: "https://example.gov.cn/company/raw-001",
    rawText: "深圳星流智能科技有限公司，经营范围包括人工智能应用软件开发、智能客服、私域获客工具。",
    companyName: "深圳星流智能科技有限公司",
    foundedDate: "2026-06-21",
    city: "深圳",
    district: "南山区",
    address: "深圳市南山区科技园",
    businessScope: "人工智能应用软件开发；智能客服；私域获客工具；企业管理咨询。",
    registeredCapital: "100万元",
    status: "存续",
    creditCode: "91440300SEED001",
    tags: ["AI", "SaaS", "私域"],
    topicHint: "AI销售/私域工具",
  },
  {
    id: "raw-002",
    sourceKind: "third-party",
    sourceName: "第三方企业公开页",
    sourceUrl: "https://example.com/company/raw-002",
    rawText: "杭州云客增长科技有限公司，标签为智能外呼、获客自动化、CRM 插件。",
    companyName: "杭州云客增长科技有限公司",
    foundedDate: "2026-06-20",
    city: "杭州",
    district: "余杭区",
    address: "杭州市余杭区未来科技城",
    businessScope: "软件开发；人工智能行业应用系统集成服务；智能外呼；客户关系管理。",
    registeredCapital: "120万元",
    status: "存续",
    creditCode: "91330100SEED002",
    tags: ["智能外呼", "获客", "CRM"],
    topicHint: "AI销售/私域工具",
  },
  {
    id: "raw-003",
    sourceKind: "gov",
    sourceName: "信用公示公开页",
    sourceUrl: "https://example.gov.cn/company/raw-003",
    rawText: "北京心屿互动科技有限公司，经营范围包括 AI 陪伴、兴趣社区、虚拟互动内容。",
    companyName: "北京心屿互动科技有限公司",
    foundedDate: "2026-06-19",
    city: "北京",
    district: "朝阳区",
    address: "北京市朝阳区望京",
    businessScope: "人工智能基础软件开发；互联网社区服务；虚拟互动内容制作。",
    registeredCapital: "50万元",
    status: "存续",
    creditCode: "91110100SEED003",
    tags: ["AI陪伴", "兴趣社区", "社交"],
    topicHint: "情绪陪伴/社交应用",
  },
  {
    id: "raw-004",
    sourceKind: "third-party",
    sourceName: "第三方企业公开页",
    sourceUrl: "https://example.com/company/raw-004",
    rawText: "杭州伴聊智能科技有限公司，面向青年情绪陪伴和兴趣破冰。",
    companyName: "杭州伴聊智能科技有限公司",
    foundedDate: "2026-06-18",
    city: "杭州",
    district: "滨江区",
    address: "杭州市滨江区长河街道",
    businessScope: "人工智能公共服务平台；社交应用软件开发；内容社区运营。",
    registeredCapital: "80万元",
    status: "存续",
    creditCode: "91330100SEED004",
    tags: ["情绪陪伴", "破冰", "社交"],
    topicHint: "情绪陪伴/社交应用",
  },
  {
    id: "raw-005",
    sourceKind: "gov",
    sourceName: "信用公示公开页",
    sourceUrl: "https://example.gov.cn/company/raw-005",
    rawText: "上海银龄康护服务有限公司，经营范围包含陪诊服务、社区康养、健康咨询。",
    companyName: "上海银龄康护服务有限公司",
    foundedDate: "2026-06-20",
    city: "上海",
    district: "徐汇区",
    address: "上海市徐汇区漕河泾",
    businessScope: "健康咨询服务；陪诊服务；社区康养服务；互联网销售。",
    registeredCapital: "60万元",
    status: "存续",
    creditCode: "91310000SEED005",
    tags: ["银发", "陪诊", "康养"],
    topicHint: "银发健康服务",
  },
  {
    id: "raw-006",
    sourceKind: "third-party",
    sourceName: "第三方企业公开页",
    sourceUrl: "https://example.com/company/raw-006",
    rawText: "成都邻里康养科技有限公司，提供社区老人健康管理和上门服务调度。",
    companyName: "成都邻里康养科技有限公司",
    foundedDate: "2026-06-18",
    city: "成都",
    district: "高新区",
    address: "成都市高新区天府软件园",
    businessScope: "健康管理；居民日常生活服务；软件开发；上门陪护调度。",
    registeredCapital: "100万元",
    status: "存续",
    creditCode: "91510100SEED006",
    tags: ["社区", "康养", "调度"],
    topicHint: "银发健康服务",
  },
  {
    id: "raw-007",
    sourceKind: "gov",
    sourceName: "信用公示公开页",
    sourceUrl: "https://example.gov.cn/company/raw-007",
    rawText: "北京跨境云帆科技有限公司，从事跨境电商工具、店铺经营分析、广告投放优化。",
    companyName: "北京跨境云帆科技有限公司",
    foundedDate: "2026-06-17",
    city: "北京",
    district: "海淀区",
    address: "北京市海淀区中关村",
    businessScope: "跨境电商服务；广告投放优化；数据分析软件开发。",
    registeredCapital: "150万元",
    status: "存续",
    creditCode: "91110100SEED007",
    tags: ["跨境", "广告优化", "数据分析"],
    topicHint: "跨境经营工具",
  },
  {
    id: "raw-008",
    sourceKind: "third-party",
    sourceName: "第三方企业公开页",
    sourceUrl: "https://example.com/company/raw-008",
    rawText: "深圳越界科技有限公司，从事跨境营销工具、短视频素材分析、电商运营服务。",
    companyName: "深圳越界科技有限公司",
    foundedDate: "2026-06-21",
    city: "深圳",
    district: "福田区",
    address: "深圳市福田区车公庙",
    businessScope: "跨境营销工具；短视频素材分析；电商运营服务。",
    registeredCapital: "70万元",
    status: "存续",
    creditCode: "91440300SEED008",
    tags: ["跨境", "短视频", "运营"],
    topicHint: "跨境经营工具",
  },
];
```

- [ ] **Step 4: Verify**

Run:

```bash
npm test -- src/shared/schemas.test.ts src/server/seedData.test.ts
npm run typecheck
```

Expected: both tests pass and typecheck exits with status `0`.

- [ ] **Step 5: Commit**

```bash
git add src/shared src/server/seedData.ts src/server/seedData.test.ts
git commit -m "feat: add shared contracts and seed data"
```

---

### Task 3: Node.js Store, Profile Service, And Analysis Pipeline

**Files:**
- Create: `src/server/store.ts`
- Create: `src/server/profileService.ts`
- Create: `src/server/collector.ts`
- Create: `src/server/normalizer.ts`
- Create: `src/server/opportunityEngine.ts`
- Create: `src/server/fitEngine.ts`
- Create: `src/server/analysisService.ts`
- Test: `src/server/analysisService.test.ts`

- [ ] **Step 1: Add failing analysis service tests**

Create `src/server/analysisService.test.ts`:

```ts
import { runAnalysis } from "./analysisService";

describe("analysis service", () => {
  it("runs collection, normalization, opportunity scoring, and fit scoring on the server", async () => {
    const result = await runAnalysis({
      profileId: "profile-soul-strategy",
      cities: ["北京", "上海", "深圳", "杭州", "成都"],
      anchorDate: "2026-06-21",
      rangeDays: 30,
      sourceKinds: ["gov", "third-party"],
    });

    expect(result.collection.records.length).toBeGreaterThanOrEqual(8);
    expect(result.opportunities.length).toBeGreaterThanOrEqual(3);
    expect(result.ideas.length).toBeGreaterThanOrEqual(3);
    expect(result.ideas[0].radar.resourceAccess).toBeGreaterThan(0);
  });

  it("blocks personal fit output when profile is missing", async () => {
    await expect(
      runAnalysis({
        profileId: "missing-profile",
        cities: ["北京"],
        anchorDate: "2026-06-21",
        rangeDays: 30,
        sourceKinds: ["gov"],
      }),
    ).rejects.toThrow("Profile not found");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/server/analysisService.test.ts
```

Expected: FAIL because server modules do not exist.

- [ ] **Step 3: Implement profile service, collector, normalizer, engines, and analysis service**

Create `src/server/profileService.ts`:

```ts
import { DEFAULT_PROFILE } from "./seedData";
import type { UserProfile } from "@/shared/types";

export function getProfile(profileId: string): UserProfile | null {
  return profileId === DEFAULT_PROFILE.id ? DEFAULT_PROFILE : null;
}

export function isProfileComplete(profile: UserProfile): boolean {
  return (
    profile.role.trim().length > 0 &&
    profile.experiences.length > 0 &&
    profile.skills.length > 0 &&
    profile.interests.length > 0 &&
    profile.resources.cityAccess.length > 0 &&
    profile.resources.weeklyHours > 0
  );
}
```

Create `src/server/collector.ts`:

```ts
import { SEED_RAW_COMPANIES } from "./seedData";
import type { CollectionRun } from "@/shared/types";
import type { AnalysisRunRequest } from "@/shared/schemas";

function daysBetween(anchorDate: string, foundedDate: string): number {
  const anchor = new Date(`${anchorDate}T00:00:00`);
  const founded = new Date(`${foundedDate}T00:00:00`);
  return Math.round((anchor.getTime() - founded.getTime()) / 86_400_000);
}

export async function collectCompanies(input: AnalysisRunRequest): Promise<CollectionRun> {
  const records = SEED_RAW_COMPANIES.filter((record) => {
    const age = daysBetween(input.anchorDate, record.foundedDate);
    return input.cities.includes(record.city) && input.sourceKinds.includes(record.sourceKind) && age >= 0 && age <= input.rangeDays;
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
```

Create `src/server/normalizer.ts`:

```ts
import type { CompanyRecord, Confidence, RawCompanyRecord } from "@/shared/types";

const KEYWORDS = [
  "AI",
  "Agent",
  "智能客服",
  "私域",
  "获客",
  "SaaS",
  "情绪陪伴",
  "兴趣社区",
  "社交",
  "银发",
  "陪诊",
  "康养",
  "跨境",
  "广告优化",
  "短视频",
  "CRM",
];

const TOPIC_RULES: Array<{ topic: string; keywords: string[] }> = [
  { topic: "AI销售/私域工具", keywords: ["智能客服", "私域", "获客", "外呼", "CRM"] },
  { topic: "情绪陪伴/社交应用", keywords: ["情绪陪伴", "兴趣社区", "社交", "破冰", "虚拟互动"] },
  { topic: "银发健康服务", keywords: ["银发", "陪诊", "康养", "健康管理", "上门陪护"] },
  { topic: "跨境经营工具", keywords: ["跨境", "广告投放", "短视频", "电商"] },
];

function normalizeName(name: string): string {
  return name.replace(/[（）()]/g, "").trim();
}

function extractKeywords(record: RawCompanyRecord): string[] {
  const haystack = `${record.companyName} ${record.businessScope} ${record.rawText} ${record.tags.join(" ")}`;
  return KEYWORDS.filter((keyword) => haystack.includes(keyword));
}

function inferTopic(record: RawCompanyRecord, keywords: string[]): string {
  const haystack = `${record.businessScope} ${record.rawText} ${record.tags.join(" ")} ${keywords.join(" ")}`;
  const matched = TOPIC_RULES.find((rule) => rule.keywords.some((keyword) => haystack.includes(keyword)));
  return matched?.topic ?? record.topicHint;
}

function inferConfidence(record: RawCompanyRecord, keywords: string[]): Confidence {
  if (!record.businessScope || keywords.length === 0) return "low";
  if (record.sourceKind === "gov" && keywords.length >= 2) return "high";
  return "medium";
}

export function normalizeCompanies(rawRecords: RawCompanyRecord[]): CompanyRecord[] {
  const byKey = new Map<string, CompanyRecord>();

  for (const record of rawRecords) {
    const key = record.creditCode || `${record.companyName}-${record.city}`;
    const keywords = extractKeywords(record);
    const next: CompanyRecord = {
      ...record,
      normalizedName: normalizeName(record.companyName),
      keywords,
      topic: inferTopic(record, keywords),
      confidence: inferConfidence(record, keywords),
      sourceIds: [record.id],
    };

    const existing = byKey.get(key);
    if (existing) {
      existing.sourceIds.push(record.id);
      existing.keywords = Array.from(new Set([...existing.keywords, ...next.keywords]));
      existing.confidence = existing.confidence === "high" || next.confidence === "high" ? "high" : "medium";
    } else {
      byKey.set(key, next);
    }
  }

  return Array.from(byKey.values());
}
```

Create `src/server/opportunityEngine.ts`:

```ts
import type { City, CompanyRecord, Confidence, Opportunity } from "@/shared/types";

function score(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function confidenceFor(sampleSize: number, cityCount: number): Confidence {
  if (sampleSize >= 2 && cityCount >= 2) return "high";
  if (sampleSize >= 2) return "medium";
  return "low";
}

function gapsForTopic(topic: string): string[] {
  const gaps: Record<string, string[]> = {
    "AI销售/私域工具": ["垂直行业获客模板", "中小商家低成本冷启动", "私域内容自动复盘"],
    "情绪陪伴/社交应用": ["安全可控的破冰脚本", "垂直兴趣人群陪伴", "从聊天到活动转化"],
    "银发健康服务": ["子女侧决策工具", "社区服务履约标准化", "轻量陪诊调度"],
    "跨境经营工具": ["小卖家素材洞察", "广告预算诊断", "低门槛多平台经营看板"],
  };
  return gaps[topic] ?? ["细分人群切入", "渠道差异化", "低成本验证路径"];
}

export function buildOpportunities(companies: CompanyRecord[]): Opportunity[] {
  const groups = new Map<string, CompanyRecord[]>();

  for (const company of companies) {
    const current = groups.get(company.topic) ?? [];
    current.push(company);
    groups.set(company.topic, current);
  }

  return Array.from(groups.entries())
    .map(([topic, records]) => {
      const cities = Array.from(new Set(records.map((record) => record.city))) as City[];
      const keywords = Array.from(new Set(records.flatMap((record) => record.keywords))).slice(0, 8);
      const heatScore = score(42 + records.length * 13 + cities.length * 6);
      const keywordScore = score(35 + keywords.length * 7);
      const whitespaceScore = score(52 + gapsForTopic(topic).length * 8);
      const opportunityScore = score(heatScore * 0.45 + keywordScore * 0.25 + whitespaceScore * 0.3);
      const confidence = confidenceFor(records.length, cities.length);

      return {
        id: `opp-${topic}`,
        title: topic,
        topic,
        cities,
        companyIds: records.map((record) => record.id),
        sampleSize: records.length,
        keywords,
        heatScore,
        keywordScore,
        whitespaceScore,
        opportunityScore,
        confidence,
        reasons: [
          `${records.length} 个样本公司进入该主题`,
          `${cities.join("、")} 出现相关新公司`,
          keywords.length > 0 ? `关键词包括 ${keywords.slice(0, 4).join("、")}` : "关键词不足，需补充来源",
        ],
        gaps: gapsForTopic(topic),
      };
    })
    .sort((a, b) => b.opportunityScore - a.opportunityScore);
}
```

Create `src/server/fitEngine.ts`:

```ts
import type { Opportunity, RadarScores, StartupIdea, UserProfile } from "@/shared/types";

function clamp(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function textMatches(words: string[], text: string): number {
  const normalized = text.toLowerCase();
  return words.filter((word) => normalized.includes(word.toLowerCase())).length;
}

function titleForOpportunity(topic: string): string {
  const titles: Record<string, string> = {
    "AI销售/私域工具": "面向中小商家的私域运营助手",
    "情绪陪伴/社交应用": "垂直兴趣社区的破冰工具",
    "银发健康服务": "面向子女决策的轻量陪诊协调工具",
    "跨境经营工具": "小卖家的跨境投放素材诊断工具",
  };
  return titles[topic] ?? `${topic} 的轻量创业切入点`;
}

function firstValidationStep(topic: string, days: number): string {
  const steps: Record<string, string> = {
    "AI销售/私域工具": `${days} 天内访谈 20 个中小商家，验证他们是否愿意试用获客文案和私域复盘工具。`,
    "情绪陪伴/社交应用": `${days} 天内搭建一个破冰脚本原型，邀请 30 名目标用户测试开场成功率。`,
    "银发健康服务": `${days} 天内访谈 10 个有陪诊需求的家庭，确认决策人、预算和履约顾虑。`,
    "跨境经营工具": `${days} 天内找 15 个小卖家试用素材诊断表，验证是否能提升投放判断效率。`,
  };
  return steps[topic] ?? `${days} 天内完成 15 次目标用户访谈，验证问题强度和付费意愿。`;
}

function buildRadar(profile: UserProfile, opportunity: Opportunity): RadarScores {
  const text = `${opportunity.title} ${opportunity.keywords.join(" ")} ${opportunity.gaps.join(" ")}`;
  const interestFit = clamp(45 + textMatches(profile.interests, text) * 18);
  const experienceReuse = clamp(45 + textMatches(profile.experiences, text) * 12 + profile.skills.length * 4);
  const resourceAccess = clamp(40 + opportunity.cities.filter((city) => profile.resources.cityAccess.includes(city)).length * 15);
  const hasExcluded = profile.exclusions.some((item) => text.includes(item));
  const startupEase = clamp(78 - (hasExcluded ? 40 : 0) - (profile.commitment === "副业" ? 8 : 0));

  return {
    opportunityStrength: opportunity.opportunityScore,
    interestFit,
    experienceReuse,
    resourceAccess,
    startupEase,
  };
}

function averageRadar(radar: RadarScores): number {
  return radar.opportunityStrength * 0.28 + radar.interestFit * 0.18 + radar.experienceReuse * 0.22 + radar.resourceAccess * 0.17 + radar.startupEase * 0.15;
}

export function buildIdeasForProfile(profile: UserProfile, opportunities: Opportunity[]): StartupIdea[] {
  return opportunities
    .map((opportunity) => {
      const radar = buildRadar(profile, opportunity);
      const text = `${opportunity.title} ${opportunity.keywords.join(" ")} ${opportunity.gaps.join(" ")}`;
      const exclusionHit = profile.exclusions.find((item) => text.includes(item));
      const fitScore = clamp(averageRadar(radar) - (exclusionHit ? 25 : 0));
      const weaknesses = [
        radar.resourceAccess < 65 ? "资源可达偏低，需要补充目标用户触达渠道" : "",
        radar.startupEase < 65 ? "启动难度偏高，需要缩小第一版履约范围" : "",
        exclusionHit ? `命中排除项：${exclusionHit}` : "",
      ].filter(Boolean);

      return {
        id: `idea-${opportunity.id}`,
        title: titleForOpportunity(opportunity.topic),
        opportunityId: opportunity.id,
        opportunityScore: opportunity.opportunityScore,
        fitScore,
        radar,
        fitReasons: [
          `关联机会主题：${opportunity.title}`,
          `可复用能力：${profile.skills.slice(0, 3).join("、")}`,
          `可触达城市：${profile.resources.cityAccess.join("、")}`,
        ],
        weaknesses,
        firstValidationStep: firstValidationStep(opportunity.topic, profile.validationWindowDays),
        evidenceCompanyIds: opportunity.companyIds,
        confidence: opportunity.confidence,
      };
    })
    .sort((a, b) => b.fitScore - a.fitScore)
    .slice(0, 5);
}
```

Create `src/server/analysisService.ts`:

```ts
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
```

Create `src/server/store.ts` for future persistence:

```ts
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
```

- [ ] **Step 4: Verify**

Run:

```bash
npm test -- src/server/analysisService.test.ts
npm run typecheck
```

Expected: test passes and typecheck exits with status `0`.

- [ ] **Step 5: Commit**

```bash
git add src/server src/shared
git commit -m "feat: add server-side opportunity analysis pipeline"
```

---

### Task 4: Next.js Route Handlers

**Files:**
- Create: `src/app/api/bootstrap/route.ts`
- Create: `src/app/api/analysis/run/route.ts`
- Create: `src/app/api/advisor/route.ts`
- Create: `src/server/advisor.ts`
- Test: `src/server/advisor.test.ts`

- [ ] **Step 1: Add failing advisor test**

Create `src/server/advisor.test.ts`:

```ts
import { answerAdvisorQuestion } from "./advisor";
import { runAnalysis } from "./analysisService";

describe("advisor", () => {
  it("answers from selected idea evidence", async () => {
    const result = await runAnalysis({
      profileId: "profile-soul-strategy",
      cities: ["北京", "上海", "深圳", "杭州", "成都"],
      anchorDate: "2026-06-21",
      rangeDays: 30,
      sourceKinds: ["gov", "third-party"],
    });
    const idea = result.ideas[0];
    const opportunity = result.opportunities.find((item) => item.id === idea.opportunityId)!;

    const answer = answerAdvisorQuestion("为什么这个方向适合我？", {
      profile: result.activeProfile,
      idea,
      opportunity,
      companies: result.companies,
    });

    expect(answer.unsupported).toBe(false);
    expect(answer.answer).toContain("适合");
    expect(answer.citations.length).toBeGreaterThan(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/server/advisor.test.ts
```

Expected: FAIL because `src/server/advisor.ts` does not exist.

- [ ] **Step 3: Implement advisor and routes**

Create `src/server/advisor.ts`:

```ts
import type { AdvisorAnswer, CompanyRecord, Opportunity, StartupIdea, UserProfile } from "@/shared/types";

interface AdvisorContext {
  profile: UserProfile;
  opportunity: Opportunity;
  idea: StartupIdea;
  companies: CompanyRecord[];
}

export function answerAdvisorQuestion(question: string, context: AdvisorContext): AdvisorAnswer {
  const evidenceIds = new Set(context.idea.evidenceCompanyIds);
  const evidence = context.companies.filter((company) => evidenceIds.has(company.id)).slice(0, 3);

  if (evidence.length === 0) {
    return {
      unsupported: true,
      answer: "当前证据不足，无法支持这个判断。请先补充样本公司或重新运行分析。",
      citations: [],
    };
  }

  if (question.includes("资源") || question.includes("短板")) {
    return {
      unsupported: false,
      answer: `主要短板是：${context.idea.weaknesses[0] ?? "资源验证还不充分"}。建议先补充目标用户触达渠道，再推进验证。`,
      citations: [`画像：${context.profile.versionName}`, `方向：${context.idea.title}`, ...evidence.map((company) => company.companyName)],
    };
  }

  return {
    unsupported: false,
    answer: `这个方向适合你的原因是：${context.idea.fitReasons.join("；")}。机会分 ${context.idea.opportunityScore}，适配分 ${context.idea.fitScore}。`,
    citations: [`画像：${context.profile.versionName}`, `机会：${context.opportunity.title}`, ...evidence.map((company) => `${company.companyName}：${company.businessScope}`)],
  };
}
```

Create `src/app/api/bootstrap/route.ts`:

```ts
import { NextResponse } from "next/server";
import { DEFAULT_CITIES, DEFAULT_PROFILE } from "@/server/seedData";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    profile: DEFAULT_PROFILE,
    cities: DEFAULT_CITIES,
    sourceKinds: ["gov", "third-party"],
  });
}
```

Create `src/app/api/analysis/run/route.ts`:

```ts
import { NextResponse } from "next/server";
import { runAnalysis } from "@/server/analysisService";
import { saveAnalysisResult } from "@/server/store";
import { analysisRunRequestSchema } from "@/shared/schemas";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const input = analysisRunRequestSchema.parse(await request.json());
    const result = await runAnalysis(input);
    saveAnalysisResult(result);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Analysis failed" },
      { status: 400 },
    );
  }
}
```

Create `src/app/api/advisor/route.ts`:

```ts
import { NextResponse } from "next/server";
import { answerAdvisorQuestion } from "@/server/advisor";
import { getAnalysisResult } from "@/server/store";
import { advisorRouteRequestSchema } from "@/shared/schemas";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = advisorRouteRequestSchema.parse(await request.json());
    const result = getAnalysisResult(body.analysisId);
    if (!result) {
      return NextResponse.json({ error: "Analysis result not found" }, { status: 404 });
    }
    const idea = result.ideas.find((item) => item.id === body.ideaId) ?? result.ideas[0];
    const opportunity = result.opportunities.find((item) => item.id === (body.opportunityId ?? idea?.opportunityId)) ?? result.opportunities[0];
    if (!idea || !opportunity) {
      return NextResponse.json({ error: "Advisor context not found" }, { status: 400 });
    }
    return NextResponse.json(answerAdvisorQuestion(body.question, { profile: result.activeProfile, idea, opportunity, companies: result.companies }));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Advisor failed" },
      { status: 400 },
    );
  }
}
```

- [ ] **Step 4: Verify**

Run:

```bash
npm test -- src/server/advisor.test.ts
npm run typecheck
```

Expected: test passes and typecheck exits with status `0`.

- [ ] **Step 5: Commit**

```bash
git add src/app/api src/server/advisor.ts src/server/advisor.test.ts
git commit -m "feat: expose nextjs analysis routes"
```

---

### Task 5: Purple Workbench UI With Product-Led Interaction

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/components/WorkbenchClient.tsx`
- Create: `src/components/ProfilePanel.tsx`
- Create: `src/components/CollectionPanel.tsx`
- Create: `src/components/OpportunityList.tsx`
- Create: `src/components/IdeaList.tsx`
- Create: `src/components/RadarChart.tsx`
- Create: `src/components/AdvisorPanel.tsx`
- Create: `src/components/EvidenceDrawer.tsx`
- Modify: `src/app/globals.css`
- Test: `src/components/WorkbenchClient.test.tsx`

- [ ] **Step 1: Add failing UI workflow test**

Create `src/components/WorkbenchClient.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import WorkbenchClient from "./WorkbenchClient";
import { DEFAULT_CITIES, DEFAULT_PROFILE } from "@/server/seedData";
import type { AnalysisResult } from "@/shared/types";

const mockResult: AnalysisResult = {
  activeProfile: DEFAULT_PROFILE,
  collection: {
    id: "collection-2026-06-21",
    cities: DEFAULT_CITIES,
    anchorDate: "2026-06-21",
    rangeDays: 30,
    sourceKinds: ["gov", "third-party"],
    records: [],
    failures: [],
    coverageRate: 1,
  },
  companies: [],
  opportunities: [
    {
      id: "opp-1",
      title: "AI销售/私域工具",
      topic: "AI销售/私域工具",
      cities: ["深圳", "杭州"],
      companyIds: ["raw-001"],
      sampleSize: 2,
      keywords: ["私域", "获客"],
      heatScore: 82,
      keywordScore: 76,
      whitespaceScore: 70,
      opportunityScore: 78,
      confidence: "high",
      reasons: ["2 个样本公司进入该主题"],
      gaps: ["中小商家低成本冷启动"],
    },
  ],
  ideas: [
    {
      id: "idea-1",
      title: "面向中小商家的私域运营助手",
      opportunityId: "opp-1",
      opportunityScore: 78,
      fitScore: 86,
      radar: { opportunityStrength: 78, interestFit: 90, experienceReuse: 88, resourceAccess: 72, startupEase: 82 },
      fitReasons: ["可复用产品策略能力"],
      weaknesses: ["需要补充商家触达渠道"],
      firstValidationStep: "7 天内访谈 20 个中小商家。",
      evidenceCompanyIds: ["raw-001"],
      confidence: "high",
    },
  ],
};

describe("WorkbenchClient", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("/api/analysis/run")) {
          return new Response(JSON.stringify(mockResult), { status: 200 });
        }
        return new Response(JSON.stringify({ answer: "这个方向适合你的原因是：可复用产品策略能力。", citations: ["画像：产品策略人创业版"], unsupported: false }), { status: 200 });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("runs analysis and presents dual lists without chatbot-first UI copy", async () => {
    const user = userEvent.setup();
    render(<WorkbenchClient profile={DEFAULT_PROFILE} cities={DEFAULT_CITIES} />);

    await user.click(screen.getByRole("button", { name: "采集并分析" }));

    expect(await screen.findByText("今日行业机会榜")).toBeInTheDocument();
    expect(screen.getByText("适合我的创业方向")).toBeInTheDocument();
    expect(screen.getByText("面向中小商家的私域运营助手")).toBeInTheDocument();
    expect(screen.queryByText(/AI助手|聊天机器人/)).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/components/WorkbenchClient.test.tsx
```

Expected: FAIL because UI components do not exist.

- [ ] **Step 3: Implement page and client composition**

Replace `src/app/page.tsx`:

```tsx
import WorkbenchClient from "@/components/WorkbenchClient";
import { DEFAULT_CITIES, DEFAULT_PROFILE } from "@/server/seedData";

export default function HomePage() {
  return <WorkbenchClient profile={DEFAULT_PROFILE} cities={DEFAULT_CITIES} />;
}
```

Create `src/components/WorkbenchClient.tsx` as a client component that:

- receives `profile` and `cities`,
- calls `POST /api/analysis/run` when the primary button `采集并分析` is clicked,
- stores `AnalysisResult`,
- shows loading skeleton while waiting,
- selects the first opportunity and first idea after analysis,
- passes selected records into list, radar, advisor, and evidence components.

The component must use product-led labels:

```tsx
"use client";

import { useMemo, useState } from "react";
import type { AnalysisResult, City, Opportunity, StartupIdea, UserProfile } from "@/shared/types";
import ProfilePanel from "./ProfilePanel";
import CollectionPanel from "./CollectionPanel";
import OpportunityList from "./OpportunityList";
import IdeaList from "./IdeaList";
import AdvisorPanel from "./AdvisorPanel";
import EvidenceDrawer from "./EvidenceDrawer";

export default function WorkbenchClient({ profile, cities }: { profile: UserProfile; cities: City[] }) {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [selectedIdea, setSelectedIdea] = useState<StartupIdea | null>(null);

  async function runAnalysis() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/analysis/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: profile.id,
          cities,
          anchorDate: "2026-06-21",
          rangeDays: 30,
          sourceKinds: ["gov", "third-party"],
        }),
      });
      if (!response.ok) throw new Error("分析失败，请稍后重试。");
      const next = (await response.json()) as AnalysisResult;
      setAnalysis(next);
      setSelectedOpportunity(next.opportunities[0] ?? null);
      setSelectedIdea(next.ideas[0] ?? null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "分析失败，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }

  const activeOpportunity = useMemo(() => selectedOpportunity ?? analysis?.opportunities[0] ?? null, [analysis, selectedOpportunity]);
  const activeIdea = useMemo(() => selectedIdea ?? analysis?.ideas[0] ?? null, [analysis, selectedIdea]);

  return (
    <main className="app-shell">
      <header className="hero-band">
        <p className="eyebrow">创业机会研究工作台</p>
        <h1>从新成立公司里发现行业机会，再匹配适合你的创业路径</h1>
        <p className="hero-copy">紫色标记代表重点机会，青色代表城市信号，珊瑚色代表风险与短板。所有判断都可以回到样本和证据。</p>
      </header>

      <section className="top-grid" aria-label="分析前置设置">
        <ProfilePanel profile={profile} />
        <CollectionPanel cities={cities} loading={loading} error={error} result={analysis?.collection ?? null} onRun={runAnalysis} />
      </section>

      <section className="workbench-grid" aria-label="分析结果工作台">
        <OpportunityList opportunities={analysis?.opportunities ?? []} selectedId={activeOpportunity?.id ?? null} onSelect={setSelectedOpportunity} />
        <IdeaList ideas={analysis?.ideas ?? []} selectedId={activeIdea?.id ?? null} onSelect={setSelectedIdea} />
        <AdvisorPanel analysisId={analysis?.collection.id ?? null} idea={activeIdea} opportunity={activeOpportunity} />
      </section>

      <EvidenceDrawer opportunity={activeOpportunity} idea={activeIdea} companies={analysis?.companies ?? []} />
    </main>
  );
}
```

- [ ] **Step 4: Implement components**

Create `src/components/ProfilePanel.tsx`:

```tsx
import type { UserProfile } from "@/shared/types";

export default function ProfilePanel({ profile }: { profile: UserProfile }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <span className="step-pill">Step 1</span>
        <h2>个人画像</h2>
      </div>
      <dl className="profile-list">
        <div>
          <dt>当前版本</dt>
          <dd>{profile.versionName}</dd>
        </div>
        <div>
          <dt>过往经历</dt>
          <dd>{profile.experiences.join("、")}</dd>
        </div>
        <div>
          <dt>能力</dt>
          <dd>{profile.skills.join("、")}</dd>
        </div>
        <div>
          <dt>资源</dt>
          <dd>{profile.resources.cityAccess.join("、")}｜每周 {profile.resources.weeklyHours} 小时</dd>
        </div>
        <div>
          <dt>排除项</dt>
          <dd>{profile.exclusions.join("、")}</dd>
        </div>
      </dl>
    </section>
  );
}
```

Create `src/components/CollectionPanel.tsx`:

```tsx
import { RefreshCw } from "lucide-react";
import type { City, CollectionRun } from "@/shared/types";

interface CollectionPanelProps {
  cities: City[];
  loading: boolean;
  error: string | null;
  result: CollectionRun | null;
  onRun: () => void;
}

export default function CollectionPanel({ cities, loading, error, result, onRun }: CollectionPanelProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <span className="step-pill">Step 2</span>
        <h2>采集设置</h2>
      </div>
      <p className="muted">城市：{cities.join("、")}｜窗口：今日 + 30 天</p>
      <button className="primary-button" type="button" onClick={onRun} disabled={loading} aria-busy={loading}>
        <RefreshCw size={16} aria-hidden="true" />
        {loading ? "分析中" : "采集并分析"}
      </button>
      {error ? <p className="status danger">{error}</p> : null}
      {result ? <p className="status good">采集完成：{result.records.length} 条记录｜覆盖率 {Math.round(result.coverageRate * 100)}%</p> : null}
    </section>
  );
}
```

Create `src/components/OpportunityList.tsx`:

```tsx
import type { Opportunity } from "@/shared/types";

interface OpportunityListProps {
  opportunities: Opportunity[];
  selectedId: string | null;
  onSelect: (opportunity: Opportunity) => void;
}

export default function OpportunityList({ opportunities, selectedId, onSelect }: OpportunityListProps) {
  return (
    <section className="panel list-panel">
      <div className="panel-heading">
        <span className="step-pill">Step 3</span>
        <h2>今日行业机会榜</h2>
      </div>
      {opportunities.length === 0 ? <p className="muted">运行分析后展示城市与行业升温信号。</p> : null}
      <div className="card-stack">
        {opportunities.map((opportunity) => (
          <button key={opportunity.id} className={selectedId === opportunity.id ? "rank-card selected" : "rank-card"} type="button" onClick={() => onSelect(opportunity)}>
            <strong>{opportunity.title}</strong>
            <span>机会分 {opportunity.opportunityScore}｜样本 {opportunity.sampleSize}｜{opportunity.confidence}</span>
            <small>{opportunity.cities.join("、")}｜{opportunity.keywords.slice(0, 4).join("、")}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
```

Create `src/components/RadarChart.tsx`:

```tsx
import type { RadarScores } from "@/shared/types";

const AXES: Array<{ key: keyof RadarScores; label: string; x: number; y: number }> = [
  { key: "opportunityStrength", label: "机会", x: 80, y: 12 },
  { key: "interestFit", label: "兴趣", x: 146, y: 58 },
  { key: "experienceReuse", label: "经验", x: 121, y: 134 },
  { key: "resourceAccess", label: "资源", x: 39, y: 134 },
  { key: "startupEase", label: "难度", x: 14, y: 58 },
];

function point(axis: (typeof AXES)[number], value: number) {
  const center = { x: 80, y: 78 };
  const ratio = value / 100;
  return `${center.x + (axis.x - center.x) * ratio},${center.y + (axis.y - center.y) * ratio}`;
}

export default function RadarChart({ scores }: { scores: RadarScores }) {
  const points = AXES.map((axis) => point(axis, scores[axis.key])).join(" ");
  return (
    <figure className="radar-wrap">
      <svg className="radar" viewBox="0 0 160 150" role="img" aria-label="创业方向适配雷达图">
        <polygon points="80,12 146,58 121,134 39,134 14,58" className="radar-grid" />
        <polygon points="80,38 120,65 105,112 55,112 40,65" className="radar-grid inner" />
        {AXES.map((axis) => (
          <line key={axis.key} x1="80" y1="78" x2={axis.x} y2={axis.y} className="radar-axis" />
        ))}
        <polygon points={points} className="radar-shape" />
        {AXES.map((axis) => (
          <text key={axis.key} x={axis.x} y={axis.y < 20 ? axis.y - 3 : axis.y + 10} className="radar-label">
            {axis.label}
          </text>
        ))}
      </svg>
      <figcaption className="sr-only">机会、兴趣、经验、资源、启动难度五个维度的适配评分。</figcaption>
      <dl className="radar-values">
        {AXES.map((axis) => (
          <div key={axis.key}>
            <dt>{axis.label}</dt>
            <dd>{scores[axis.key]}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
```

Create `src/components/IdeaList.tsx`:

```tsx
import type { StartupIdea } from "@/shared/types";
import RadarChart from "./RadarChart";

interface IdeaListProps {
  ideas: StartupIdea[];
  selectedId: string | null;
  onSelect: (idea: StartupIdea) => void;
}

export default function IdeaList({ ideas, selectedId, onSelect }: IdeaListProps) {
  return (
    <section className="panel list-panel">
      <div className="panel-heading">
        <span className="step-pill">Step 4</span>
        <h2>适合我的创业方向</h2>
      </div>
      {ideas.length === 0 ? <p className="muted">完成画像和采集后展示个人匹配方向。</p> : null}
      <div className="card-stack">
        {ideas.map((idea) => (
          <button key={idea.id} className={selectedId === idea.id ? "idea-card selected" : "idea-card"} type="button" onClick={() => onSelect(idea)}>
            <span className="idea-copy">
              <strong>{idea.title}</strong>
              <span>机会分 {idea.opportunityScore}｜适配分 {idea.fitScore}｜{idea.confidence}</span>
              <small>{idea.firstValidationStep}</small>
            </span>
            <RadarChart scores={idea.radar} />
          </button>
        ))}
      </div>
    </section>
  );
}
```

Create `src/components/AdvisorPanel.tsx`:

```tsx
import { MessageSquareText } from "lucide-react";
import { useState } from "react";
import type { AdvisorAnswer, Opportunity, StartupIdea } from "@/shared/types";

interface AdvisorPanelProps {
  analysisId: string | null;
  idea: StartupIdea | null;
  opportunity: Opportunity | null;
}

export default function AdvisorPanel({ analysisId, idea, opportunity }: AdvisorPanelProps) {
  const [question, setQuestion] = useState("为什么这个方向适合我？");
  const [answer, setAnswer] = useState<AdvisorAnswer | null>(null);
  const [loading, setLoading] = useState(false);

  async function ask() {
    if (!analysisId || !idea || !opportunity) return;
    setLoading(true);
    const response = await fetch("/api/advisor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ analysisId, question, ideaId: idea.id, opportunityId: opportunity.id }),
    });
    setAnswer((await response.json()) as AdvisorAnswer);
    setLoading(false);
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <MessageSquareText size={18} aria-hidden="true" />
        <h2>研究顾问</h2>
      </div>
      <label className="field-label" htmlFor="advisor-question">追问问题</label>
      <textarea id="advisor-question" value={question} onChange={(event) => setQuestion(event.target.value)} />
      <button className="primary-button" type="button" onClick={ask} disabled={!analysisId || loading}>
        {loading ? "检索证据中" : "追问证据"}
      </button>
      {answer ? (
        <div className={answer.unsupported ? "answer unsupported" : "answer"}>
          <p>{answer.answer}</p>
          {answer.citations.length > 0 ? <small>证据：{answer.citations.join("｜")}</small> : null}
        </div>
      ) : null}
    </section>
  );
}
```

Create `src/components/EvidenceDrawer.tsx`:

```tsx
import type { CompanyRecord, Opportunity, StartupIdea } from "@/shared/types";

interface EvidenceDrawerProps {
  opportunity: Opportunity | null;
  idea: StartupIdea | null;
  companies: CompanyRecord[];
}

export default function EvidenceDrawer({ opportunity, idea, companies }: EvidenceDrawerProps) {
  const evidenceIds = new Set(idea?.evidenceCompanyIds ?? opportunity?.companyIds ?? []);
  const evidence = companies.filter((company) => evidenceIds.has(company.id));

  return (
    <section className="panel evidence-drawer">
      <div className="panel-heading">
        <span className="step-pill">Evidence</span>
        <h2>证据链</h2>
      </div>
      {!opportunity && !idea ? <p className="muted">选择行业或创业方向后查看证据。</p> : null}
      {opportunity ? (
        <div className="score-grid">
          <span>热度 {opportunity.heatScore}</span>
          <span>关键词 {opportunity.keywordScore}</span>
          <span>空白 {opportunity.whitespaceScore}</span>
          <span>置信度 {opportunity.confidence}</span>
        </div>
      ) : null}
      <div className="company-grid">
        {evidence.map((company) => (
          <article className="company-card" key={company.id}>
            <strong>{company.companyName}</strong>
            <span>{company.city}｜{company.foundedDate}｜{company.sourceName}</span>
            <p>{company.businessScope}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Extend CSS for the final UI**

Extend `src/app/globals.css` with:

```css
.top-grid,
.workbench-grid {
  display: grid;
  gap: 16px;
}

.top-grid {
  grid-template-columns: minmax(0, 1.25fr) minmax(320px, 0.75fr);
  margin-top: 16px;
}

.workbench-grid {
  grid-template-columns: minmax(280px, 0.95fr) minmax(340px, 1.2fr) minmax(280px, 0.85fr);
  align-items: start;
  margin-top: 16px;
}

.panel {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: var(--shadow-raised);
  padding: 16px;
}

.panel h2 {
  margin: 0;
  font-size: 18px;
  line-height: 1.3;
}

.primary-button {
  min-height: 44px;
  border: 0;
  border-radius: 8px;
  background: var(--color-primary);
  color: #fff;
  padding: 10px 14px;
  font-weight: 800;
  transition: transform 180ms ease, background 180ms ease;
}

.primary-button:hover {
  background: var(--color-primary-strong);
}

.primary-button:active {
  transform: scale(0.98);
}

.rank-card,
.idea-card {
  width: 100%;
  min-height: 44px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface-raised);
  color: var(--color-foreground);
  text-align: left;
  padding: 12px;
  transition: border-color 180ms ease, transform 180ms ease, box-shadow 180ms ease;
}

.rank-card:hover,
.idea-card:hover {
  transform: translateY(-1px);
  border-color: rgba(124, 58, 237, 0.5);
}

.rank-card.selected,
.idea-card.selected {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.14);
}

.radar-shape {
  fill: rgba(124, 58, 237, 0.18);
  stroke: var(--color-primary);
  stroke-width: 2;
}

@media (max-width: 1120px) {
  .top-grid,
  .workbench-grid {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 6: Verify**

Run:

```bash
npm test -- src/components/WorkbenchClient.test.tsx
npm run typecheck
npm run build
```

Expected: test passes, typecheck passes, build succeeds.

- [ ] **Step 7: Commit**

```bash
git add src/app src/components
git commit -m "feat: build purple opportunity workbench ui"
```

---

### Task 6: UI/UX Pro Max QA And Final Verification

**Files:**
- Modify: UI files only if QA finds failures.

- [ ] **Step 1: Run automated verification**

Run:

```bash
npm test
npm run typecheck
npm run build
```

Expected: all commands exit with status `0`.

- [ ] **Step 2: Start local server**

Run:

```bash
npm run dev
```

Expected: Next.js prints a local URL, normally `http://localhost:3000`.

- [ ] **Step 3: Manual UI/UX Pro Max checklist**

Open the local URL and verify:

1. Purple is the primary theme color, supported by coral/cyan/green accents and neutral surfaces.
2. The interface feels energetic and innovative but not like a generic AI product.
3. No user-facing copy says `AI助手`, `AI 顾问`, or `聊天机器人`.
4. All form controls have visible labels.
5. `采集并分析` has loading and disabled state.
6. Opportunity and idea cards have clear selected states.
7. Radar chart has a text/table fallback.
8. Evidence drawer shows source snippets, not just scores.
9. Keyboard tab order follows visual order.
10. At 375px width, content stacks without horizontal scroll.

- [ ] **Step 4: Commit QA fixes after a UI change**

If any UI fix is made:

```bash
git add src/app src/components
git commit -m "fix: polish opportunity workbench ui"
```

If no changes are needed, do not create an empty commit.
