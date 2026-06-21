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

const bannedSnippets = ["全自动全国工商采集", "泛 AI 聊天助手", "保证融资", "唯一答案"];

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
