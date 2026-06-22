# 创业机会研究工作台

基于新成立公司信号的创业机会研究工具。它从城市新增企业、经营范围、关键词和样本公司中识别行业升温主题，再结合个人经历、能力、资源、兴趣和排除项，生成“适合我的创业方向”、证据链解释和 7 天验证计划。

## 作品定位

创业者通常在行业报告、爆款案例或融资新闻出现后才看到机会，但这些信息往往已经滞后。创业机会研究工作台把每天新成立公司当作早期市场活动信号，通过机会评分、个人适配评分和研究顾问，把“我该做什么”转成可验证的研究流程。

## 核心能力

- 个人画像：记录职业经历、项目经验、能力、资源、兴趣、排除项和创业约束。
- 公司信号采集：支持城市、日期窗口和数据来源配置，MVP 使用种子数据和可扩展服务端数据源。
- 行业机会榜：按主题聚类公司样本，展示机会分、关键词、城市分布和置信度。
- 适合我的创业方向：结合个人画像生成适配分、雷达图、短板和第一步验证动作。
- 研究顾问：围绕机会、idea 和画像追问，回答绑定样本公司和证据链。

## 本地运行

```bash
npm install
npm run dev
```

打开 `http://localhost:3000` 查看工作台。

路演说明书是独立 HTML 文件，可直接打开：

```bash
open pitch-roadshow.html
```

## 验证

```bash
npm test
npm run lint
npm run typecheck
npm run build
node tools/check-pitch-roadshow.mjs
node tools/check-submission-package.mjs
```

## 提交材料

提交用材料位于 `submission/`：

- `submission/form-fields.md`：报名表字段可粘贴文案。
- `submission/proposal-draft.md`：可复制到飞书文档的提案初稿。
- `submission/deploy-and-submit.md`：上线 Demo、代码仓库和提交步骤。
- `submission/cover.png`：16:9 横版封面图，不超过 2MB。

