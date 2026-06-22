# 部署与提交清单

## 1. 本地最终检查

在项目目录执行：

```bash
npm test
npm run lint
npm run typecheck
npm run build
node tools/check-pitch-roadshow.mjs
node tools/check-submission-package.mjs
```

## 2. 创建代码仓库

当前本地仓库还没有 remote。任选一种方式：

### GitHub 网页方式

1. 打开 GitHub，新建仓库，例如 `startup-opportunity-workbench`。
2. 在本地执行：

```bash
git remote add origin https://github.com/<你的用户名>/startup-opportunity-workbench.git
git push -u origin codex/startup-opportunity-workbench
```

3. 报名表“代码仓库”填写仓库链接。

### 如果之后安装了 GitHub CLI

```bash
gh repo create startup-opportunity-workbench --private --source=. --remote=origin --push
```

## 3. 部署 DEMO 链接

推荐用 Vercel。

### Vercel 网页方式

1. 打开 Vercel，选择 “Add New Project”。
2. Import 刚创建的 GitHub 仓库。
3. Framework 选择 Next.js，默认构建命令保持 `next build`。
4. 部署成功后，复制生产 URL 到报名表“DEMO 链接”。

### Vercel CLI 方式

如果本机已经登录 Vercel：

```bash
npx vercel --prod
```

生成的 `https://...vercel.app` 链接可作为 DEMO 链接。

## 4. 创建飞书提案链接

1. 新建飞书文档。
2. 将 `submission/proposal-draft.md` 内容复制进去。
3. 设置分享权限为“获得链接的人可阅读”。
4. 把飞书分享链接填入报名表“提案初稿”。

## 5. 报名表粘贴内容

打开 `submission/form-fields.md`，逐项复制：

- 作品名称：`创业机会研究工作台`
- 创意闪念：复制该文件中对应段落。
- 提案初稿：粘贴飞书文档链接。
- DEMO 链接：粘贴 Vercel 生产 URL。
- 代码仓库：粘贴 GitHub 仓库 URL。
- 封面图：上传 `submission/cover.png`。

