import {
  StorageError,
  validateStorageKey,
  type StorageObjectMetadata,
  type StorageProvider,
} from "@app-promo/storage";

export class FakeStorageProvider implements StorageProvider {
  private readonly objects = new Map<string, Uint8Array>();
  private readonly modifiedAt = new Date("2000-01-01T00:00:00.000Z");

  async put(key: string, data: Uint8Array): Promise<StorageObjectMetadata> {
    const validKey = validateStorageKey(key);
    this.objects.set(validKey, Uint8Array.from(data));
    return this.metadata(validKey);
  }

  async get(key: string): Promise<Uint8Array> {
    const validKey = validateStorageKey(key);
    const data = this.objects.get(validKey);
    if (!data) {
      throw new StorageError("NOT_FOUND");
    }
    return Uint8Array.from(data);
  }

  async exists(key: string): Promise<boolean> {
    return this.objects.has(validateStorageKey(key));
  }

  async delete(key: string): Promise<boolean> {
    return this.objects.delete(validateStorageKey(key));
  }

  async getMetadata(key: string): Promise<StorageObjectMetadata> {
    const validKey = validateStorageKey(key);
    if (!this.objects.has(validKey)) {
      throw new StorageError("NOT_FOUND");
    }
    return this.metadata(validKey);
  }

  async healthCheck(): Promise<void> {}

  private metadata(key: string): StorageObjectMetadata {
    return {
      key,
      lastModifiedAt: this.modifiedAt,
      size: this.objects.get(key)?.byteLength ?? 0,
    };
  }
}
