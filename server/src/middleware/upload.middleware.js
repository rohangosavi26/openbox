import "../config/env.js";
import multer from "multer";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const defaultStorageDirectory = fileURLToPath(new URL("../../storage", import.meta.url));
export const storageDirectory = path.resolve(process.env.FILE_STORAGE_DIR || defaultStorageDirectory);

const maxFileSize = Number(process.env.MAX_UPLOAD_BYTES || 100 * 1024 * 1024);

const storage = multer.diskStorage({
    destination: (_req, _file, callback) => {
        mkdir(storageDirectory, { recursive: true })
            .then(() => callback(null, storageDirectory))
            .catch(callback);
    },
    filename: (_req, _file, callback) => callback(null, randomUUID()),
});

const upload = multer({
    storage,
    limits: {
        fileSize: Number.isFinite(maxFileSize) && maxFileSize > 0 ? maxFileSize : 100 * 1024 * 1024,
        files: 1,
    },
});

export const receiveUpload = (req, res, next) => {
    if (process.env.VERCEL === "1") {
        return res.status(503).json({
            error: "Direct-to-object-storage uploads are required in production.",
        });
    }

    upload.single("file")(req, res, (error) => {
        if (!error) {
            return next();
        }

        if (error instanceof multer.MulterError) {
            const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
            const message = error.code === "LIMIT_FILE_SIZE"
                ? "The file exceeds the upload size limit."
                : "The uploaded file could not be accepted.";
            return res.status(status).json({ error: message });
        }

        return next(error);
    });
};
