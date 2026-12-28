import { getCloudflareEnv } from "./cloudflare";

const CHUNK_SIZE_BYTES = 512 * 1024;
const BASE64_SLICE_BYTES = 8192;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += BASE64_SLICE_BYTES) {
    const slice = bytes.subarray(offset, Math.min(offset + BASE64_SLICE_BYTES, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function storeMedia(
  key: string,
  mimeType: string,
  bytes: Uint8Array
): Promise<boolean> {
  const { db, bucket } = await getCloudflareEnv();

  if (bucket) {
    try {
      await bucket.put(key, bytes, {
        httpMetadata: { contentType: mimeType },
      });
      return true;
    } catch {
      // Fall through to D1 chunk storage if R2 fails
    }
  }

  if (!db) {
    return false;
  }

  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO media_files (media_key, mime_type, size_bytes, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(media_key) DO UPDATE SET
         mime_type = excluded.mime_type,
         size_bytes = excluded.size_bytes,
         created_at = excluded.created_at`
    )
    .bind(key, mimeType, bytes.byteLength, now)
    .run();

  await db.prepare("DELETE FROM media_chunks WHERE media_key = ?").bind(key).run();

  let chunkIndex = 0;
  for (let offset = 0; offset < bytes.byteLength; offset += CHUNK_SIZE_BYTES) {
    const slice = bytes.subarray(offset, Math.min(offset + CHUNK_SIZE_BYTES, bytes.byteLength));
    const chunkBase64 = bytesToBase64(slice);
    await db
      .prepare("INSERT INTO media_chunks (media_key, chunk_index, data_base64) VALUES (?, ?, ?)")
      .bind(key, chunkIndex, chunkBase64)
      .run();
    chunkIndex += 1;
  }

  return true;
}

export async function loadMedia(key: string): Promise<Uint8Array | null> {
  const { db, bucket } = await getCloudflareEnv();

  if (bucket) {
    try {
      const obj = await bucket.get(key);
      if (obj) {
        const buffer = await obj.arrayBuffer();
        return new Uint8Array(buffer);
      }
    } catch {
      // Fall through to D1 chunk storage
    }
  }

  if (!db) {
    return null;
  }

  const res = await db
    .prepare("SELECT data_base64 FROM media_chunks WHERE media_key = ? ORDER BY chunk_index ASC")
    .bind(key)
    .all<{ data_base64: string }>();

  const rows = res.results ?? [];
  if (rows.length === 0) {
    return null;
  }

  const decodedChunks = rows.map((row) => base64ToBytes(row.data_base64));
  const totalLength = decodedChunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const combined = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of decodedChunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}
