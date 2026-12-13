import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { Readable } from "node:stream";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import "./env.js";

const requiredVariables = [
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_ENDPOINT_URL_S3",
  "AWS_REGION",
  "AWS_S3_BUCKET",
];

const uuidPattern = "[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}";
const neonObjectKeyPattern = new RegExp(`^${uuidPattern}/${uuidPattern}$`, "i");
let s3Client;

export const isNeonStorageConfigured = () =>
  requiredVariables.every((name) => Boolean(process.env[name]?.trim()));

export const getMissingNeonStorageVariables = () =>
  requiredVariables.filter((name) => !process.env[name]?.trim());

const getStorageConfig = () => {
  const missing = getMissingNeonStorageVariables();
  if (missing.length) {
    throw new Error(`Neon Object Storage is missing configuration: ${missing.join(", ")}.`);
  }

  return {
    bucket: process.env.AWS_S3_BUCKET.trim(),
    endpoint: process.env.AWS_ENDPOINT_URL_S3.trim(),
    region: process.env.AWS_REGION.trim(),
  };
};

const getS3Client = () => {
  if (!s3Client) {
    getStorageConfig();
    s3Client = new S3Client({
      region: process.env.AWS_REGION.trim(),
      endpoint: process.env.AWS_ENDPOINT_URL_S3.trim(),
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID.trim(),
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY.trim(),
      },
      forcePathStyle: true,
      requestChecksumCalculation: "WHEN_REQUIRED",
    });
  }
  return s3Client;
};

export const isNeonObjectKey = (key) =>
  typeof key === "string" && neonObjectKeyPattern.test(key);

export const createNeonUploadForm = async ({ key, contentType, maxBytes }) => {
  const { bucket } = getStorageConfig();
  return createPresignedPost(getS3Client(), {
    Bucket: bucket,
    Key: key,
    Expires: 600,
    Fields: {
      "Content-Type": contentType,
    },
    Conditions: [
      ["content-length-range", 0, maxBytes],
      ["eq", "$Content-Type", contentType],
    ],
  });
};

export const headNeonObject = async (key) => {
  const { bucket } = getStorageConfig();
  return getS3Client().send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
};

export const getNeonObjectStream = (key) =>
  Readable.from((async function* streamObject() {
    const { bucket } = getStorageConfig();
    const { Body } = await getS3Client().send(
      new GetObjectCommand({ Bucket: bucket, Key: key }),
    );
    if (!Body) {
      throw new Error("The stored object has no readable body.");
    }
    for await (const chunk of Body) {
      yield chunk;
    }
  })());

export const deleteNeonObject = async (key) => {
  const { bucket } = getStorageConfig();
  await getS3Client().send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
};

export const deleteNeonObjects = async (keys) => {
  if (!keys.length) return;
  const { bucket } = getStorageConfig();
  for (let index = 0; index < keys.length; index += 1000) {
    const chunk = keys.slice(index, index + 1000);
    const { Errors: errors } = await getS3Client().send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: { Objects: chunk.map((Key) => ({ Key })), Quiet: true },
      }),
    );
    if (errors?.length) {
      throw new Error(`Neon Object Storage failed to delete ${errors.length} object(s).`);
    }
  }
};

export const createNeonDownloadUrl = async (key, filename) => {
  const { bucket } = getStorageConfig();
  const safeFilename = String(filename || "download")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim() || "download";
  const fallbackFilename = safeFilename
    .replace(/[^\x20-\x7e]/g, "_")
    .replace(/["\\]/g, "_");
  const disposition = `attachment; filename="${fallbackFilename}"; filename*=UTF-8''${encodeURIComponent(safeFilename)}`;

  return getSignedUrl(
    getS3Client(),
    new GetObjectCommand({
      Bucket: bucket,
      Key: key,
      ResponseContentDisposition: disposition,
    }),
    { expiresIn: 300 },
  );
};
