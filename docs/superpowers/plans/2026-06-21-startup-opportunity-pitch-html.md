# Startup Opportunity Pitch HTML Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone `pitch-roadshow.html` investor roadshow memo for the current startup opportunity workbench.

**Architecture:** Add one static acceptance script that checks the generated HTML for required sections, terminology, and banned overclaims. Add one standalone HTML file at the project root with inline CSS and minimal JavaScript for section navigation. Do not modify the existing Next.js application.

**Tech Stack:** Native HTML, CSS, small vanilla JavaScript, Node.js static verification script.

---

## File Structure

- Create `tools/check-pitch-roadshow.mjs`: static acceptance script for the HTML deliverable.
- Create `pitch-roadshow.html`: standalone investor roadshow page.
- Use existing project docs and seed data as source material:
  - `docs/superpowers/specs/2026-06-21-startup-opportunity-pitch-html-design.md`
  - `docs/superpowers/specs/2026-06-21-startup-opportunity-workbench-design.md`
  - `src/server/seedData.ts`

---

### Task 1: Add Static Acceptance Check

**Files:**
- Create: `tools/check-pitch-roadshow.mjs`
- Test: `node tools/check-pitch-roadshow.mjs`

- [ ] **Step 1: Write the failing static check**

Create `tools/check-pitch-roadshow.mjs`:

```js
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const htmlPath = resolve("pitch-roadshow.html");
let html = "";

try {
  html = readFileSync(htmlPath, "utf8");
} catch {
  console.error("pitch-roadshow.html is missing");
  process.exit(1);
}

const requiredSnippets = [
  "从新成立公司里发现创业机会",
  "创业机会研究工作台",
  "新成立公司",
  "行业机会榜",
  "适合我的创业方向",
  "研究顾问",
  "证据链",
  "AI销售/私域工具",
  "情绪陪伴/社交应用",
  "银发健康服务",
  "跨境经营工具",
  "Personal Pro",
  "Studio/Incubator",
  "Research API/Report",
  "0-3 个月",
  "3-6 个月",
  "6-12 个月",
];

const requiredSections = [
  "hero",
  "pain",
  "solution",
  "workflow",
  "examples",
  "moat",
  "business",
  "roadmap",
  "ask",
];

const bannedSnippets = [
  "全自动全国工商采集",
  "泛 AI 聊天助手",
  "保证融资",
  "唯一答案",
];

const failures = [];

for (const snippet of requiredSnippets) {
  if (!html.includes(snippet)) failures.push(`Missing required text: ${snippet}`);
}

for (const section of requiredSections) {
  if (!html.includes(`id="${section}"`)) failures.push(`Missing section id: ${section}`);
}

for (const snippet of bannedSnippets) {
  if (html.includes(snippet)) failures.push(`Banned overclaim found: ${snippet}`);
}

if (!html.includes("<!doctype html>")) failures.push("Missing HTML doctype");
if (!html.includes('name="viewport"')) failures.push("Missing responsive viewport meta");
if (!html.includes("@media (max-width: 720px)")) failures.push("Missing mobile responsive CSS");

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("pitch-roadshow.html passed static checks");
```

- [ ] **Step 2: Run the check and verify it fails**

Run:

```bash
node tools/check-pitch-roadshow.mjs
```

Expected:

```text
pitch-roadshow.html is missing
```

---

### Task 2: Create Standalone Roadshow HTML

**Files:**
- Create: `pitch-roadshow.html`
- Test: `node tools/check-pitch-roadshow.mjs`

- [ ] **Step 1: Create the HTML page**

Create `pitch-roadshow.html` as a single file with:

- A sticky page navigation with links to the 9 required sections.
- Hero section that explains the signal-driven opportunity thesis.
- Pain, solution, workflow, examples, moat, business, roadmap, and ask sections.
- Inline CSS using purple as the primary color with cyan, coral, green, and neutral surfaces.
- Inline SVG/CSS visual blocks for signal flow, opportunity cards, scoring bars, and roadmap.
- No external image, font, or build dependency.
- No emoji as structural icons.

- [ ] **Step 2: Run the static check and verify it passes**

Run:

```bash
node tools/check-pitch-roadshow.mjs
```

Expected:

```text
pitch-roadshow.html passed static checks
```

---

### Task 3: Verify Project Health

**Files:**
- Test: `pitch-roadshow.html`
- Test: `tools/check-pitch-roadshow.mjs`

- [ ] **Step 1: Run full project tests**

Run:

```bash
npm test
```

Expected:

```text
Test Files  9 passed (9)
Tests  15 passed (15)
```

- [ ] **Step 2: Review git diff**

Run:

```bash
git status --short
git diff -- docs/superpowers/plans/2026-06-21-startup-opportunity-pitch-html.md tools/check-pitch-roadshow.mjs pitch-roadshow.html
```

Expected:

```text
Only the plan, static check script, and pitch-roadshow.html are new for this task.
```

- [ ] **Step 3: Commit only this task's files**

Run:

```bash
git add docs/superpowers/plans/2026-06-21-startup-opportunity-pitch-html.md tools/check-pitch-roadshow.mjs pitch-roadshow.html
git commit -m "feat: add startup pitch roadshow html"
```

Expected: commit succeeds without staging unrelated existing modified files.
