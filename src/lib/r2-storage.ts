import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { promises as fs } from "fs";
import path from "path";

export interface R2StorageStatus {
  mode: "r2" | "local";
  bucket: string | null;
  endpointConfigured: boolean;
  publicBaseUrlConfigured: boolean;
}

interface R2Config {
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicBaseUrl: string | null;
}

const LOCAL_DATA_ROOT = path.join(process.cwd(), ".nodus-data");
const CORE_JSON_OBJECTS: readonly string[] = [
  "data/traffic.json",
  "data/contributors.json",
];

let cachedClient: S3Client | null = null;
let cachedConfigKey: string | null = null;
let initPromise: Promise<void> | null = null;

function readR2Config(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim() || "";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() || "";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() || "";
  const bucket = process.env.R2_BUCKET_NAME?.trim() || "";
  const endpointOverride = process.env.R2_ENDPOINT?.trim() || "";
  const publicBaseUrl = process.env.R2_PUBLIC_BASE_URL?.trim() || null;

  const endpoint =
    endpointOverride ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : "");

  if (!endpoint || !accessKeyId || !secretAccessKey || !bucket) {
    return null;
  }

  return {
    endpoint,
    accessKeyId,
    secretAccessKey,
    bucket,
    publicBaseUrl: publicBaseUrl ? publicBaseUrl.replace(/\/+$/, "") : null,
  };
}

function getS3Client(config: R2Config): S3Client {
  const key = `${config.endpoint}|${config.accessKeyId}|${config.bucket}`;
  if (cachedClient && cachedConfigKey === key) {
    return cachedClient;
  }
  cachedClient = new S3Client({
    region: "auto",
    endpoint: config.endpoint,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    forcePathStyle: true,
    // Required for Cloudflare R2 compatibility on @aws-sdk/client-s3 v3.729+
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  cachedConfigKey = key;
  return cachedClient;
}

export function getR2StorageStatus(): R2StorageStatus {
  const config = readR2Config();
  if (!config) {
    return {
      mode: "local",
      bucket: null,
      endpointConfigured: false,
      publicBaseUrlConfigured: false,
    };
  }
  return {
    mode: "r2",
    bucket: config.bucket,
    endpointConfigured: true,
    publicBaseUrlConfigured: Boolean(
      config.publicBaseUrl &&
        !config.publicBaseUrl.includes(".r2.cloudflarestorage.com")
    ),
  };
}

export function getPublicLogoUrl(filename: string): string {
  const config = readR2Config();
  // Never expose private S3 API endpoints (*.r2.cloudflarestorage.com) to browsers;
  // serve via our hardened /api/media/logo proxy unless a real public domain / r2.dev URL is set.
  if (
    config?.publicBaseUrl &&
    !config.publicBaseUrl.includes(".r2.cloudflarestorage.com")
  ) {
    return `${config.publicBaseUrl}/logos/${filename}`;
  }
  return `/api/media/logo/${filename}`;
}

function resolveLocalSafePath(objectKey: string): string {
  const normalized = path.posix.normalize(objectKey).replace(/^(\.\.\/)+/, "");
  if (normalized.startsWith("/") || normalized.includes("..")) {
    throw new Error("Invalid storage object key");
  }
  const fullPath = path.resolve(LOCAL_DATA_ROOT, normalized);
  if (!fullPath.startsWith(LOCAL_DATA_ROOT)) {
    throw new Error("Path traversal blocked");
  }
  return fullPath;
}

function isNotFoundError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as {
    name?: string;
    Code?: string;
    code?: string;
    $metadata?: { httpStatusCode?: number };
  };
  return (
    e.name === "NoSuchKey" ||
    e.name === "NotFound" ||
    e.Code === "NoSuchKey" ||
    e.Code === "NotFound" ||
    e.code === "ENOENT" ||
    e.$metadata?.httpStatusCode === 404
  );
}

export async function objectExists(objectKey: string): Promise<boolean> {
  const config = readR2Config();

  if (config) {
    try {
      const client = getS3Client(config);
      await client.send(
        new HeadObjectCommand({
          Bucket: config.bucket,
          Key: objectKey,
        })
      );
      return true;
    } catch (err) {
      if (isNotFoundError(err)) return false;
      throw err;
    }
  }

  try {
    const filePath = resolveLocalSafePath(objectKey);
    await fs.access(filePath);
    return true;
  } catch (err) {
    if (isNotFoundError(err)) return false;
    throw err;
  }
}

export async function ensureJsonObjectExists<T>(
  objectKey: string,
  initialValue: T
): Promise<{ created: boolean }> {
  const exists = await objectExists(objectKey);
  if (exists) {
    return { created: false };
  }
  await writeJsonObject(objectKey, initialValue);
  return { created: true };
}

/**
 * Ensures `data/traffic.json` and `data/contributors.json` exist in R2 (or local fallback)
 * at compile / server boot time without overwriting existing records.
 */
export async function ensureStorageInitialized(options?: {
  timeoutMs?: number;
}): Promise<void> {
  if (initPromise) return initPromise;

  const run = (async () => {
    await Promise.all(
      CORE_JSON_OBJECTS.map((key) => ensureJsonObjectExists(key, []))
    );
  })();

  if (options?.timeoutMs && options.timeoutMs > 0) {
    const guarded = Promise.race([
      run,
      new Promise<void>((_, reject) =>
        setTimeout(() => reject(new Error("Storage init timeout")), options.timeoutMs)
      ),
    ]);
    initPromise = guarded.catch((err) => {
      // Allow retry on next request if initial boot attempt failed transiently
      initPromise = null;
      throw err;
    });
    return initPromise;
  }

  initPromise = run.catch((err) => {
    initPromise = null;
    throw err;
  });
  return initPromise;
}

export async function readJsonObject<T>(
  objectKey: string,
  fallbackValue: T
): Promise<T> {
  const config = readR2Config();

  if (config) {
    try {
      const client = getS3Client(config);
      const response = await client.send(
        new GetObjectCommand({
          Bucket: config.bucket,
          Key: objectKey,
        })
      );
      const text = await response.Body?.transformToString("utf-8");
      if (!text) return fallbackValue;
      return JSON.parse(text) as T;
    } catch (err) {
      if (isNotFoundError(err)) {
        return fallbackValue;
      }
      throw err;
    }
  }

  try {
    const filePath = resolveLocalSafePath(objectKey);
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch (err) {
    if (isNotFoundError(err)) {
      return fallbackValue;
    }
    throw err;
  }
}

export async function writeJsonObject<T>(
  objectKey: string,
  data: T
): Promise<void> {
  const payload = JSON.stringify(data, null, 2);
  const config = readR2Config();

  if (config) {
    const client = getS3Client(config);
    await client.send(
      new PutObjectCommand({
        Bucket: config.bucket,
        Key: objectKey,
        Body: payload,
        ContentType: "application/json; charset=utf-8",
        CacheControl: "no-store",
      })
    );
    return;
  }

  const filePath = resolveLocalSafePath(objectKey);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, payload, "utf-8");
  await fs.rename(tempPath, filePath);
}

export async function putBinaryObject(
  objectKey: string,
  buffer: Buffer,
  contentType: string
): Promise<void> {
  const config = readR2Config();

  if (config) {
    const client = getS3Client(config);
    await client.send(
      new PutObjectCommand({
        Bucket: config.bucket,
        Key: objectKey,
        Body: buffer,
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    return;
  }

  const filePath = resolveLocalSafePath(objectKey);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, buffer);
}

export async function getBinaryObject(
  objectKey: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const config = readR2Config();

  if (config) {
    try {
      const client = getS3Client(config);
      const response = await client.send(
        new GetObjectCommand({
          Bucket: config.bucket,
          Key: objectKey,
        })
      );
      const bytes = await response.Body?.transformToByteArray();
      if (!bytes) return null;
      return {
        buffer: Buffer.from(bytes),
        contentType: response.ContentType || "application/octet-stream",
      };
    } catch (err) {
      if (isNotFoundError(err)) return null;
      throw err;
    }
  }

  try {
    const filePath = resolveLocalSafePath(objectKey);
    const buffer = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
          ? "image/webp"
          : ext === ".jpg" || ext === ".jpeg"
            ? "image/jpeg"
            : "application/octet-stream";
    return { buffer, contentType };
  } catch (err) {
    if (isNotFoundError(err)) return null;
    throw err;
  }
}

export async function deleteStoredObject(objectKey: string): Promise<void> {
  const config = readR2Config();
  if (config) {
    try {
      const client = getS3Client(config);
      await client.send(
        new DeleteObjectCommand({
          Bucket: config.bucket,
          Key: objectKey,
        })
      );
    } catch (err) {
      if (!isNotFoundError(err)) throw err;
    }
    return;
  }

  try {
    const filePath = resolveLocalSafePath(objectKey);
    await fs.unlink(filePath);
  } catch (err) {
    if (!isNotFoundError(err)) throw err;
  }
}
