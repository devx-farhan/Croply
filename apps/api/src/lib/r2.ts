import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import path from "path";

const _accountId = process.env.R2_ACCOUNT_ID
const _accessKeyId = process.env.R2_ACCESS_KEY_ID
const _secretAccessKey = process.env.R2_SECRET_ACCESS_KEY
const _bucketName = process.env.R2_BUCKET_NAME
const _publicUrl = process.env.R2_ENDPOINT

if (!_accountId || !_accessKeyId || !_secretAccessKey || !_bucketName || !_publicUrl) {
  throw new Error("R2 env vars (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL) are required");
}

const accountId: string = _accountId;
const accessKeyId: string = _accessKeyId;
const secretAccessKey: string = _secretAccessKey;
const bucketName: string = _bucketName;
const publicUrl: string = _publicUrl;

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId, secretAccessKey },
});

export async function uploadToR2(
  buffer: Buffer,
  mimeType: string,
  folder: string,
  originalName: string
): Promise<string> {
  const ext = path.extname(originalName) || ".bin";
  const key = `${folder}/${randomUUID()}${ext}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
    })
  );

  return `${publicUrl.replace(/\/$/, "")}/${key}`;
}
