import { createCipheriv, createDecipheriv, randomBytes } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

const storageRoot = path.join(process.cwd(), "storage");

function getKey() {
  const rawKey = process.env.UPLOAD_ENCRYPTION_KEY;
  if (!rawKey || !/^[a-fA-F0-9]{64}$/.test(rawKey)) {
    throw new Error("UPLOAD_ENCRYPTION_KEY must be a 64-character hex string.");
  }
  return Buffer.from(rawKey, "hex");
}

export async function encryptAndStoreFile(fileBuffer: Buffer, filename: string) {
  await mkdir(storageRoot, { recursive: true });
  const key = getKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(fileBuffer), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const safeFilename = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9.-]/g, "_")}.bin`;
  const storagePath = path.join(storageRoot, safeFilename);

  await writeFile(storagePath, encrypted);

  return {
    storagePath,
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex")
  };
}

export async function decryptStoredFile({
  storagePath,
  iv,
  authTag
}: {
  storagePath: string;
  iv: string;
  authTag: string;
}) {
  const key = getKey();
  const encrypted = await readFile(storagePath);
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "hex"));
  decipher.setAuthTag(Buffer.from(authTag, "hex"));
  return Buffer.concat([decipher.update(encrypted), decipher.final()]);
}
