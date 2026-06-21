import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runAnalysis } from "./analysisService";
import { createFileAnalysisStore } from "./store";

describe("analysis store", () => {
  it("persists analysis results to disk and reads them after a new store is created", async () => {
    const dir = await mkdtemp(join(tmpdir(), "startup-store-"));
    const result = await runAnalysis({
      profileId: "profile-soul-strategy",
      cities: ["北京", "上海", "深圳", "杭州", "成都"],
      anchorDate: "2026-06-21",
      rangeDays: 30,
      sourceKinds: ["gov", "third-party"],
    });

    const firstStore = createFileAnalysisStore(dir);
    const id = await firstStore.save(result);

    const secondStore = createFileAnalysisStore(dir);
    const reloaded = await secondStore.get(id);

    expect(reloaded?.collection.id).toBe(result.collection.id);
    expect(reloaded?.opportunities.length).toBeGreaterThan(0);
  });
});
