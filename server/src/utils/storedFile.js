import { createReadStream } from "node:fs";
import { unlink } from "node:fs/promises";
import path from "node:path";
import {
  deleteNeonObjects,
  getNeonObjectStream,
  isNeonObjectKey,
} from "../config/objectStorage.js";
import { storageDirectory } from "../middleware/upload.middleware.js";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const removeStoredFiles = async (storedNames) => {
  const objectKeys = [];
  const localNames = [];
  for (const storedName of storedNames) {
    if (isNeonObjectKey(storedName)) {
      objectKeys.push(storedName);
    } else if (uuidPattern.test(storedName || "")) {
      localNames.push(storedName);
    } else {
      throw new Error("Stored file key is invalid.");
    }
  }

  await deleteNeonObjects(objectKeys);
  for (const storedName of localNames) {
    try {
      await unlink(path.join(storageDirectory, storedName));
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
    }
  }
};

export const removeStoredFile = async (storedName) => removeStoredFiles([storedName]);

export const createStoredFileReadStream = (storedName) => {
  if (isNeonObjectKey(storedName)) {
    return getNeonObjectStream(storedName);
  }
  if (!uuidPattern.test(storedName || "")) {
    throw new Error("Stored file key is invalid.");
  }
  return createReadStream(path.join(storageDirectory, storedName));
};
