import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { AnalysisResult } from "@/shared/types";

export interface AnalysisStore {
  save(result: AnalysisResult): Promise<string>;
  get(id: string): Promise<AnalysisResult | null>;
}

class FileAnalysisStore implements AnalysisStore {
  private readonly memory = new Map<string, AnalysisResult>();

  constructor(private readonly directory: string) {}

  async save(result: AnalysisResult): Promise<string> {
    const id = result.collection.id;
    this.memory.set(id, result);
    await mkdir(this.directory, { recursive: true });
    await writeFile(this.filePath(id), JSON.stringify(result, null, 2), "utf8");
    return id;
  }

  async get(id: string): Promise<AnalysisResult | null> {
    const cached = this.memory.get(id);
    if (cached) return cached;

    try {
      const text = await readFile(this.filePath(id), "utf8");
      const result = JSON.parse(text) as AnalysisResult;
      this.memory.set(id, result);
      return result;
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") {
        return null;
      }
      throw error;
    }
  }

  private filePath(id: string): string {
    return join(this.directory, `${id.replace(/[^a-zA-Z0-9._-]/g, "_")}.json`);
  }
}

export function createFileAnalysisStore(directory: string): AnalysisStore {
  return new FileAnalysisStore(directory);
}

const defaultStore = createFileAnalysisStore(process.env.STARTUP_WORKBENCH_DATA_DIR ?? join(process.cwd(), ".data", "analysis-results"));

export async function saveAnalysisResult(result: AnalysisResult): Promise<string> {
  return defaultStore.save(result);
}

export async function getAnalysisResult(id: string): Promise<AnalysisResult | null> {
  return defaultStore.get(id);
}
