import { randomBytes, randomUUID } from "node:crypto";
import { access } from "node:fs/promises";
import path from "node:path";
import { sql } from "../config/db.js";
import {
    createNeonDownloadUrl,
    createNeonUploadForm,
    deleteNeonObject,
    headNeonObject,
    isNeonObjectKey,
    isNeonStorageConfigured,
} from "../config/objectStorage.js";
import { storageDirectory } from "../middleware/upload.middleware.js";
import { removeStoredFile } from "../utils/storedFile.js";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const isUuid = (value) => typeof value === "string" && uuidPattern.test(value);
const maxUploadBytes = Number(process.env.MAX_UPLOAD_BYTES || 100 * 1024 * 1024);

const logFailure = (action, error) => {
    console.error(`Failed to ${action}:`, error);
};

export const getDriveSummary = async (req, res) => {
    try {
        const [summary] = await sql`
            SELECT u.storage_used, u.storage_limit,
                   (SELECT COUNT(*)::int FROM files f WHERE f.owner_id = u.id AND f.is_trashed = FALSE) AS file_count,
                   (SELECT COUNT(*)::int FROM folders fo WHERE fo.owner_id = u.id AND fo.is_trashed = FALSE) AS folder_count,
                   (SELECT COUNT(*)::int FROM files f WHERE f.owner_id = u.id AND f.is_trashed = FALSE AND f.mime_type LIKE 'application/%') AS document_count,
                   (SELECT COALESCE(SUM(f.size), 0) FROM files f WHERE f.owner_id = u.id AND f.is_trashed = FALSE AND f.mime_type LIKE 'application/%') AS document_size,
                   (SELECT COUNT(*)::int FROM files f WHERE f.owner_id = u.id AND f.is_trashed = FALSE AND f.mime_type LIKE 'image/%') AS image_count,
                   (SELECT COALESCE(SUM(f.size), 0) FROM files f WHERE f.owner_id = u.id AND f.is_trashed = FALSE AND f.mime_type LIKE 'image/%') AS image_size,
                   (SELECT COUNT(*)::int FROM files f WHERE f.owner_id = u.id AND f.is_trashed = FALSE AND f.mime_type LIKE 'video/%') AS video_count,
                   (SELECT COALESCE(SUM(f.size), 0) FROM files f WHERE f.owner_id = u.id AND f.is_trashed = FALSE AND f.mime_type LIKE 'video/%') AS video_size,
                   (SELECT COUNT(*)::int FROM files f WHERE f.owner_id = u.id AND f.is_trashed = FALSE AND f.mime_type LIKE 'audio/%') AS audio_count,
                   (SELECT COALESCE(SUM(f.size), 0) FROM files f WHERE f.owner_id = u.id AND f.is_trashed = FALSE AND f.mime_type LIKE 'audio/%') AS audio_size
            FROM users u WHERE u.id = ${req.user.id}
        `;
        if (!summary) {
            return res.status(404).json({ error: "User not found." });
        }
        return res.status(200).json({ summary });
    } catch (error) {
        logFailure("load storage summary", error);
        return res.status(500).json({ error: "Unable to load storage summary." });
    }
};

const sendDownload = async (res, file) => {
    if (isNeonObjectKey(file.s3_key)) {
        const url = await createNeonDownloadUrl(file.s3_key, file.original_name);
        return res
            .status(200)
            .type("application/vnd.openbox.download+json")
            .send(JSON.stringify({ url }));
    }

    if (!uuidPattern.test(file.s3_key || "")) {
        return res.status(500).json({ error: "Stored file metadata is invalid." });
    }

    const storedPath = path.join(storageDirectory, file.s3_key);
    try {
        await access(storedPath);
    } catch (error) {
        if (error.code === "ENOENT") {
            return res.status(404).json({ error: "The file is missing from storage." });
        }
        throw error;
    }

    return res.download(storedPath, file.original_name);
};

export const createUploadSession = async (req, res) => {
    if (!isNeonStorageConfigured()) {
        if (process.env.VERCEL === "1") {
            return res.status(503).json({
                error: "Neon Object Storage is not configured for production uploads.",
            });
        }
        return res.status(200).json({ mode: "local" });
    }

    try {
        const name = String(req.body.name || "")
            .split(/[\\/]/)
            .pop()
            .replace(/[\u0000-\u001f]/g, "")
            .trim()
            .slice(0, 255);
        const mimeType = String(req.body.mimeType || "application/octet-stream").slice(0, 128);
        const size = Number(req.body.size);
        const folderId = req.body.folderId || null;

        if (!name || !Number.isSafeInteger(size) || size < 0) {
            return res.status(400).json({ error: "The file name or size is invalid." });
        }
        if (!Number.isFinite(maxUploadBytes) || maxUploadBytes <= 0 || size > maxUploadBytes) {
            return res.status(413).json({ error: "The file exceeds the upload size limit." });
        }
        if (folderId && !isUuid(folderId)) {
            return res.status(400).json({ error: "The destination folder id is invalid." });
        }

        if (folderId) {
            const [folder] = await sql`
                SELECT id FROM folders
                WHERE id = ${folderId} AND owner_id = ${req.user.id} AND is_trashed = FALSE
            `;
            if (!folder) {
                return res.status(404).json({ error: "Destination folder not found." });
            }
        }

        const [user] = await sql`
            SELECT storage_used, storage_limit FROM users WHERE id = ${req.user.id}
        `;
        if (!user || Number(user.storage_used) + size > Number(user.storage_limit)) {
            return res.status(413).json({ error: "This upload exceeds your available storage." });
        }

        const key = `${req.user.id}/${randomUUID()}`;
        const form = await createNeonUploadForm({
            key,
            contentType: mimeType,
            maxBytes: size + 64 * 1024,
        });
        return res.status(200).json({ mode: "object", key, name, mimeType, size, form });
    } catch (error) {
        logFailure("create upload session", error);
        return res.status(500).json({ error: "Unable to prepare the file upload." });
    }
};

export const completeUpload = async (req, res) => {
    const { key, name, mimeType, folderId = null } = req.body;
    const size = Number(req.body.size);

    if (
        !isNeonObjectKey(key) ||
        !key.toLowerCase().startsWith(`${req.user.id.toLowerCase()}/`) ||
        !Number.isSafeInteger(size) ||
        size < 0
    ) {
        return res.status(400).json({ error: "The uploaded file details are invalid." });
    }

    const originalName = String(name || "")
        .split(/[\\/]/)
        .pop()
        .replace(/[\u0000-\u001f]/g, "")
        .trim()
        .slice(0, 255);
    const contentType = String(mimeType || "application/octet-stream").slice(0, 128);
    if (!originalName) {
        return res.status(400).json({ error: "The uploaded file needs a name." });
    }
    if (folderId && !isUuid(folderId)) {
        return res.status(400).json({ error: "The destination folder id is invalid." });
    }
    if (!Number.isFinite(maxUploadBytes) || maxUploadBytes <= 0 || size > maxUploadBytes) {
        return res.status(413).json({ error: "The file exceeds the upload size limit." });
    }

    try {
        const [existingFile] = await sql`
            SELECT id, name, original_name, mime_type, size, folder_id, created_at, updated_at
            FROM files WHERE s3_key = ${key} AND owner_id = ${req.user.id}
        `;
        if (existingFile) {
            return res.status(200).json({ file: existingFile });
        }

        if (folderId) {
            const [folder] = await sql`
                SELECT id FROM folders
                WHERE id = ${folderId} AND owner_id = ${req.user.id} AND is_trashed = FALSE
            `;
            if (!folder) {
                await deleteNeonObject(key);
                return res.status(404).json({ error: "Destination folder not found." });
            }
        }

        const object = await headNeonObject(key);
        if (Number(object.ContentLength) !== size || object.ContentType !== contentType) {
            await deleteNeonObject(key);
            return res.status(400).json({ error: "The uploaded file does not match its upload details." });
        }

        const [file] = await sql`
            WITH available_quota AS (
                UPDATE users
                SET storage_used = storage_used + ${size}, updated_at = NOW()
                WHERE id = ${req.user.id}
                  AND storage_used + ${size} <= storage_limit
                RETURNING id
            )
            INSERT INTO files (name, original_name, mime_type, size, s3_key, folder_id, owner_id)
            SELECT ${originalName}, ${originalName}, ${contentType}, ${size}, ${key}, ${folderId}::uuid, id
            FROM available_quota
            RETURNING id, name, original_name, mime_type, size, folder_id, created_at, updated_at
        `;
        if (!file) {
            await deleteNeonObject(key);
            return res.status(413).json({ error: "This upload exceeds your available storage." });
        }

        return res.status(201).json({ file });
    } catch (error) {
        logFailure("complete uploaded file", error);
        return res.status(500).json({ error: "Unable to save the uploaded file." });
    }
};

export const getFiles = async (req, res) => {
    try {
        const folderId = req.query.folderId || null;
        const search = String(req.query.q || "").trim();

        if (folderId && !isUuid(folderId)) {
            return res.status(400).json({ error: "The folder id is invalid." });
        }

        if (folderId) {
            const [folder] = await sql`
                SELECT id FROM folders
                WHERE id = ${folderId} AND owner_id = ${req.user.id} AND is_trashed = FALSE
            `;
            if (!folder) {
                return res.status(404).json({ error: "Folder not found." });
            }
        }

        const files = await sql`
            SELECT f.id, f.name, f.original_name, f.mime_type, f.size, f.folder_id, fo.name AS folder_name,
                   f.created_at, f.updated_at, s.token AS share_token
            FROM files f
            LEFT JOIN folders fo ON fo.id = f.folder_id AND fo.owner_id = f.owner_id
            LEFT JOIN share_links s
              ON s.resource_type = 'file'
             AND s.resource_id = f.id
             AND s.owner_id = f.owner_id
             AND (s.expires_at IS NULL OR s.expires_at > NOW())
            WHERE f.owner_id = ${req.user.id}
              AND f.is_trashed = FALSE
              AND f.folder_id IS NOT DISTINCT FROM ${folderId}::uuid
              AND (${search} = '' OR f.name ILIKE ${`%${search}%`})
            ORDER BY f.updated_at DESC, f.name ASC
        `;

        return res.status(200).json({ files });
    } catch (error) {
        logFailure("load files", error);
        return res.status(500).json({ error: "Unable to load files." });
    }
};

export const getRecentFiles = async (req, res) => {
    try {
        const requestedLimit = Number.parseInt(req.query.limit, 10);
        const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 50) : 10;

        const files = await sql`
            SELECT f.id, f.name, f.original_name, f.mime_type, f.size, f.folder_id,
                   f.created_at, f.updated_at, fo.name AS folder_name,
                   s.token AS share_token
            FROM files f
            LEFT JOIN folders fo ON fo.id = f.folder_id AND fo.owner_id = f.owner_id
            LEFT JOIN share_links s
              ON s.resource_type = 'file'
             AND s.resource_id = f.id
             AND s.owner_id = f.owner_id
             AND (s.expires_at IS NULL OR s.expires_at > NOW())
            WHERE f.owner_id = ${req.user.id} AND f.is_trashed = FALSE
            ORDER BY f.updated_at DESC
            LIMIT ${limit}
        `;

        return res.status(200).json({ files });
    } catch (error) {
        logFailure("load recent files", error);
        return res.status(500).json({ error: "Unable to load recent files." });
    }
};

export const searchDrive = async (req, res) => {
    try {
        const query = String(req.query.q || "").trim();
        if (!query) {
            return res.status(200).json({ files: [], folders: [] });
        }

        const pattern = `%${query}%`;
        const [files, folders] = await Promise.all([
            sql`
                SELECT f.id, f.name, f.original_name, f.mime_type, f.size, f.folder_id,
                       fo.name AS folder_name, f.created_at, f.updated_at, s.token AS share_token
                FROM files f
                LEFT JOIN folders fo ON fo.id = f.folder_id AND fo.owner_id = f.owner_id
                LEFT JOIN share_links s
                  ON s.resource_type = 'file'
                 AND s.resource_id = f.id
                 AND s.owner_id = f.owner_id
                 AND (s.expires_at IS NULL OR s.expires_at > NOW())
                WHERE f.owner_id = ${req.user.id} AND f.is_trashed = FALSE AND f.name ILIKE ${pattern}
                ORDER BY f.updated_at DESC
                LIMIT 100
            `,
            sql`
                SELECT id, name, parent_id, created_at, updated_at
                FROM folders
                WHERE owner_id = ${req.user.id} AND is_trashed = FALSE AND name ILIKE ${pattern}
                ORDER BY name ASC
                LIMIT 100
            `,
        ]);

        return res.status(200).json({ files, folders });
    } catch (error) {
        logFailure("search files", error);
        return res.status(500).json({ error: "Unable to search files." });
    }
};

export const getTrash = async (req, res) => {
    try {
        const files = await sql`
            SELECT f.id, f.name, f.original_name, f.mime_type, f.size, f.folder_id,
                   f.trashed_at, f.updated_at, fo.name AS folder_name
            FROM files f
            LEFT JOIN folders fo ON fo.id = f.folder_id AND fo.owner_id = f.owner_id
            WHERE f.owner_id = ${req.user.id} AND f.is_trashed = TRUE
            ORDER BY f.trashed_at DESC NULLS LAST
        `;
        return res.status(200).json({ files });
    } catch (error) {
        logFailure("load trash", error);
        return res.status(500).json({ error: "Unable to load trash." });
    }
};

export const getSharedFiles = async (req, res) => {
    try {
        const files = await sql`
            SELECT f.id, f.name, f.original_name, f.mime_type, f.size, f.folder_id,
                   fo.name AS folder_name,
                   f.created_at, f.updated_at, s.token AS share_token,
                   s.created_at AS shared_at, s.expires_at
            FROM share_links s
            JOIN files f ON f.id = s.resource_id AND f.owner_id = s.owner_id
            LEFT JOIN folders fo ON fo.id = f.folder_id AND fo.owner_id = f.owner_id
            WHERE s.owner_id = ${req.user.id}
              AND s.resource_type = 'file'
              AND f.is_trashed = FALSE
              AND (s.expires_at IS NULL OR s.expires_at > NOW())
            ORDER BY s.updated_at DESC
        `;
        return res.status(200).json({ files });
    } catch (error) {
        logFailure("load shared files", error);
        return res.status(500).json({ error: "Unable to load shared files." });
    }
};

export const uploadFile = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "Choose a file to upload." });
    }

    try {
        const originalName = String(req.file.originalname || "")
            .split(/[\\/]/)
            .pop()
            .replace(/[\u0000-\u001f]/g, "")
            .trim()
            .slice(0, 255);

        if (!originalName) {
            await removeStoredFile(req.file.filename);
            return res.status(400).json({ error: "The uploaded file needs a name." });
        }

        const folderId = req.body.folderId || null;
        if (folderId && !isUuid(folderId)) {
            await removeStoredFile(req.file.filename);
            return res.status(400).json({ error: "The destination folder id is invalid." });
        }

        if (folderId) {
            const [folder] = await sql`
                SELECT id FROM folders
                WHERE id = ${folderId} AND owner_id = ${req.user.id} AND is_trashed = FALSE
            `;
            if (!folder) {
                await removeStoredFile(req.file.filename);
                return res.status(404).json({ error: "Destination folder not found." });
            }
        }

        const [file] = await sql`
            WITH available_quota AS (
                UPDATE users
                SET storage_used = storage_used + ${req.file.size}, updated_at = NOW()
                WHERE id = ${req.user.id}
                  AND storage_used + ${req.file.size} <= storage_limit
                RETURNING id
            )
            INSERT INTO files (name, original_name, mime_type, size, s3_key, folder_id, owner_id)
            SELECT ${originalName}, ${originalName}, ${req.file.mimetype || "application/octet-stream"},
                   ${req.file.size}, ${req.file.filename}, ${folderId}::uuid, id
            FROM available_quota
            RETURNING id, name, original_name, mime_type, size, folder_id, created_at, updated_at
        `;

        if (!file) {
            await removeStoredFile(req.file.filename);
            return res.status(413).json({ error: "This upload exceeds your available storage." });
        }

        return res.status(201).json({ file });
    } catch (error) {
        try {
            await removeStoredFile(req.file.filename);
        } catch (cleanupError) {
            logFailure("clean up rejected upload", cleanupError);
        }
        logFailure("save uploaded file", error);
        return res.status(500).json({ error: "Unable to save the uploaded file." });
    }
};

export const downloadFile = async (req, res) => {
    try {
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The file id is invalid." });
        }

        const includeTrashed = req.query.includeTrashed === "true";
        const [file] = await sql`
            SELECT s3_key, original_name FROM files
            WHERE id = ${req.params.id}
              AND owner_id = ${req.user.id}
              AND (${includeTrashed} OR is_trashed = FALSE)
        `;
        if (!file) {
            return res.status(404).json({ error: "File not found." });
        }

        return await sendDownload(res, file);
    } catch (error) {
        logFailure("download file", error);
        return res.status(500).json({ error: "Unable to download the file." });
    }
};

export const renameFile = async (req, res) => {
    try {
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The file id is invalid." });
        }

        const name = String(req.body.name || "").trim();
        if (
            !name ||
            name.length > 255 ||
            /[\\/\u0000-\u001f\u007f]/.test(name)
        ) {
            return res.status(400).json({ error: "File name must be between 1 and 255 characters." });
        }

        const [file] = await sql`
            UPDATE files
            SET name = ${name}, original_name = ${name}, updated_at = NOW()
            WHERE id = ${req.params.id}
              AND owner_id = ${req.user.id}
              AND is_trashed = FALSE
            RETURNING id, name, original_name, mime_type, size, folder_id, created_at, updated_at
        `;
        if (!file) {
            return res.status(404).json({ error: "File not found." });
        }
        return res.status(200).json({ file });
    } catch (error) {
        logFailure("rename file", error);
        return res.status(500).json({ error: "Unable to rename file." });
    }
};

export const trashFile = async (req, res) => {
    try {
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The file id is invalid." });
        }

        const [file] = await sql`
            UPDATE files SET is_trashed = TRUE, trashed_at = NOW(), updated_at = NOW()
            WHERE id = ${req.params.id} AND owner_id = ${req.user.id} AND is_trashed = FALSE
            RETURNING id
        `;
        if (!file) {
            return res.status(404).json({ error: "File not found." });
        }

        return res.status(200).json({ message: "File moved to trash." });
    } catch (error) {
        logFailure("move file to trash", error);
        return res.status(500).json({ error: "Unable to move the file to trash." });
    }
};

export const restoreFile = async (req, res) => {
    try {
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The file id is invalid." });
        }

        const [file] = await sql`
            UPDATE files SET is_trashed = FALSE, trashed_at = NULL, updated_at = NOW()
            WHERE id = ${req.params.id} AND owner_id = ${req.user.id} AND is_trashed = TRUE
            RETURNING id
        `;
        if (!file) {
            return res.status(404).json({ error: "Trashed file not found." });
        }

        return res.status(200).json({ message: "File restored." });
    } catch (error) {
        logFailure("restore file", error);
        return res.status(500).json({ error: "Unable to restore the file." });
    }
};

export const permanentlyDeleteFile = async (req, res) => {
    try {
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The file id is invalid." });
        }

        const [file] = await sql`
            WITH deleted_file AS (
                DELETE FROM files
                WHERE id = ${req.params.id} AND owner_id = ${req.user.id} AND is_trashed = TRUE
                RETURNING size, s3_key
            ),
            deleted_share AS (
                DELETE FROM share_links
                WHERE resource_id = ${req.params.id}
                  AND owner_id = ${req.user.id}
                  AND EXISTS (SELECT 1 FROM deleted_file)
                RETURNING id
            ),
            updated_user AS (
                UPDATE users
                SET storage_used = GREATEST(storage_used - (SELECT size FROM deleted_file), 0),
                    updated_at = NOW()
                WHERE id = ${req.user.id} AND EXISTS (SELECT 1 FROM deleted_file)
                RETURNING id
            )
            SELECT size, s3_key FROM deleted_file
        `;
        if (!file) {
            return res.status(404).json({ error: "Trashed file not found." });
        }

        await removeStoredFile(file.s3_key);
        return res.status(200).json({ message: "File permanently deleted." });
    } catch (error) {
        logFailure("permanently delete file", error);
        return res.status(500).json({ error: "Unable to permanently delete the file." });
    }
};

export const createShareLink = async (req, res) => {
    try {
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The file id is invalid." });
        }

        const [file] = await sql`
            SELECT id FROM files
            WHERE id = ${req.params.id} AND owner_id = ${req.user.id} AND is_trashed = FALSE
        `;
        if (!file) {
            return res.status(404).json({ error: "File not found." });
        }

        const token = randomBytes(24).toString("hex");
        const [share] = await sql`
            INSERT INTO share_links (token, resource_type, resource_id, owner_id, permission, expires_at)
            VALUES (${token}, 'file', ${req.params.id}, ${req.user.id}, 'download', NULL)
            ON CONFLICT (resource_id, owner_id)
            DO UPDATE SET token = EXCLUDED.token, permission = 'download',
                          expires_at = NULL, updated_at = NOW()
            RETURNING token
        `;

        return res.status(200).json({ token: share.token });
    } catch (error) {
        logFailure("create share link", error);
        return res.status(500).json({ error: "Unable to create a share link." });
    }
};

export const revokeShareLink = async (req, res) => {
    try {
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The file id is invalid." });
        }

        const [share] = await sql`
            DELETE FROM share_links
            WHERE resource_type = 'file' AND resource_id = ${req.params.id} AND owner_id = ${req.user.id}
            RETURNING id
        `;
        if (!share) {
            return res.status(404).json({ error: "Share link not found." });
        }
        return res.status(200).json({ message: "Share link revoked." });
    } catch (error) {
        logFailure("revoke share link", error);
        return res.status(500).json({ error: "Unable to revoke the share link." });
    }
};
