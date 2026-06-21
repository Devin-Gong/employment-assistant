# Company Data Sources

The analysis service no longer depends only on seed data. It can receive real company records through three server-side paths.

## 1. POST records directly

`POST /api/analysis/run` accepts an optional `records` array. When present, the collector analyzes those records and does not fall back to seed data.

```json
{
  "profileId": "profile-soul-strategy",
  "cities": ["北京", "上海"],
  "anchorDate": "2026-06-21",
  "rangeDays": 30,
  "sourceKinds": ["gov", "third-party"],
  "records": [
    {
      "id": "live-001",
      "sourceKind": "gov",
      "sourceName": "实时企业采集任务",
      "sourceUrl": "https://example.com/live-001",
      "rawText": "北京实时增长科技有限公司，经营范围包括智能客服和私域获客。",
      "companyName": "北京实时增长科技有限公司",
      "foundedDate": "2026-06-21",
      "city": "北京",
      "district": "海淀区",
      "address": "北京市海淀区",
      "businessScope": "智能客服；私域获客；软件开发。",
      "registeredCapital": "100万元",
      "status": "存续",
      "creditCode": "91110100LIVE001",
      "tags": ["智能客服", "私域"],
      "topicHint": "AI销售/私域工具"
    }
  ]
}
```

## 2. File source

Set `STARTUP_COMPANY_DATA_PATH` to one or more comma-separated JSON or JSONL files. JSON files can be either an array of records or an object with `{ "records": [...] }`.

```bash
STARTUP_COMPANY_DATA_PATH=/absolute/path/companies.json npm run dev
```

## 3. HTTP source

Set `STARTUP_COMPANY_SOURCE_URL` to a JSON endpoint. The server adds `anchorDate`, `rangeDays`, `cities`, and `sourceKinds` as query parameters. The endpoint should return an array of records or `{ "records": [...] }`.

```bash
STARTUP_COMPANY_SOURCE_URL=https://internal.example.com/company-feed npm run dev
```

Set `STARTUP_COMPANY_INCLUDE_SEED_FALLBACK=1` only when you want seed samples appended for local demos. Analysis results are persisted under `.data/analysis-results` by default, or under `STARTUP_WORKBENCH_DATA_DIR` when configured.
