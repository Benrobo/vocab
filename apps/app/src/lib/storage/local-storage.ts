import { StorageAdapter } from "@/lib/storage/storage-adapter";

export class LocalStorageAdapter extends StorageAdapter {
  protected async readAll(): Promise<Map<string, unknown>> {
    const entries = Object.entries(window.localStorage);

    return new Map(entries.map(([key, text]) => [key, parseJson(text)]));
  }

  protected async saveOne(key: string, value: unknown): Promise<void> {
    window.localStorage.setItem(key, JSON.stringify(value));
  }

  protected async deleteOne(key: string): Promise<void> {
    window.localStorage.removeItem(key);
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
