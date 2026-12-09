export interface StoredFile {
  key: string;
  url: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  size: number;
  storageDriver:
    | "local"
    | "s3";
}

export interface StoreFileInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  size: number;
  folder?: string;
}

export interface StorageProvider {
  save(
    input: StoreFileInput
  ): Promise<StoredFile>;

  delete(
    key: string
  ): Promise<void>;

  exists?(
    key: string
  ): Promise<boolean>;
}