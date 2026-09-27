import type { StorageConfig } from "./config.js";
import { LocalDiskStorage } from "./local-disk-storage.js";
import type { StorageProvider } from "./provider.js";

export interface LocalStorageProviders {
  readonly persistent: StorageProvider;
  readonly temporary: StorageProvider;
}

export async function createLocalStorageProviders(
  config: StorageConfig,
): Promise<LocalStorageProviders> {
  const [persistent, temporary] = await Promise.all([
    LocalDiskStorage.create(config.persistentRoot),
    LocalDiskStorage.create(config.temporaryRoot),
  ]);
  return { persistent, temporary };
}
