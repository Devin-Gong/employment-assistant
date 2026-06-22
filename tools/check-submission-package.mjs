import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

const requiredFiles = [
  "submission/form-fields.md",
  "submission/proposal-draft.md",
  "submission/deploy-and-submit.md",
  "submission/cover.html",
  "submission/cover.png",
  "README.md",
];

const requiredText = [
  ["submission/form-fields.md", "作品名称"],
  ["submission/form-fields.md", "创意闪念"],
  ["submission/form-fields.md", "提案初稿"],
  ["submission/form-fields.md", "DEMO 链接"],
  ["submission/form-fields.md", "代码仓库"],
  ["submission/form-fields.md", "封面图"],
  ["submission/proposal-draft.md", "用户故事"],
  ["submission/proposal-draft.md", "核心流程"],
  ["submission/proposal-draft.md", "预期价值"],
  ["submission/deploy-and-submit.md", "Vercel"],
  ["README.md", "创业机会研究工作台"],
];

const failures = [];

for (const file of requiredFiles) {
  if (!existsSync(resolve(file))) failures.push(`Missing required file: ${file}`);
}

for (const [file, text] of requiredText) {
  const path = resolve(file);
  if (!existsSync(path)) continue;
  const content = readFileSync(path, "utf8");
  if (!content.includes(text)) failures.push(`Missing "${text}" in ${file}`);
}

const coverPath = resolve("submission/cover.png");
if (existsSync(coverPath)) {
  const size = statSync(coverPath).size;
  const maxSize = 2 * 1024 * 1024;
  if (size > maxSize) failures.push(`submission/cover.png is ${(size / 1024 / 1024).toFixed(2)}MB, over 2MB`);
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("submission package passed checks");
