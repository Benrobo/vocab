import { LocalStorageAdapter } from "@/lib/storage/local-storage";
import type { StorageAdapter } from "@/lib/storage/storage-adapter";

export const storage: StorageAdapter = new LocalStorageAdapter();
