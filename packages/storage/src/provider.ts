export const storageNamespaces = [
  "private",
  "public",
  "working",
  "renders",
  "temporary",
] as const;

export type StorageNamespace = (typeof storageNamespaces)[number];

export interface StorageObjectMetadata {
  readonly key: string;
  readonly lastModifiedAt: Date;
  readonly size: number;
}

export interface StorageProvider {
  put(key: string, data: Uint8Array): Promise<StorageObjectMetadata>;
  get(key: string): Promise<Uint8Array>;
  exists(key: string): Promise<boolean>;
  delete(key: string): Promise<boolean>;
  getMetadata(key: string): Promise<StorageObjectMetadata>;
  healthCheck(): Promise<void>;
}
