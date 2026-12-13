import { ZipArchive } from "archiver";
import path from "node:path";
import { sql } from "../config/db.js";
import { createStoredFileReadStream, removeStoredFiles } from "../utils/storedFile.js";

const validFolderName = (name) =>
    Boolean(name) &&
    name.length <= 255 &&
    name !== "." &&
    name !== ".." &&
    !/[\\/\u0000-\u001f\u007f]/.test(name);

const safeZipSegment = (value) =>
    String(value || "")
        .replace(/[\\/\u0000-\u001f\u007f]/g, "_")
        .replace(/^\.+$/, "_")
        .trim() || "untitled";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isUuid = (value) => typeof value === "string" && uuidPattern.test(value);

const logFailure = (action, error) => {
    console.error(`Failed to ${action}:`, error);
};

export const getFolder = async (req, res) => {
    try {
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The folder id is invalid." });
        }
        const [folder] = await sql`
            SELECT id, name, parent_id, path, created_at, updated_at
            FROM folders
            WHERE id = ${req.params.id} AND owner_id = ${req.user.id} AND is_trashed = FALSE
        `;
        if (!folder) {
            return res.status(404).json({ error: "Folder not found." });
        }
        return res.status(200).json({ folder });
    } catch (error) {
        logFailure("load folder", error);
        return res.status(500).json({ error: "Unable to load folder." });
    }
};

export const getFolders = async (req, res) => {
    try {
        const parentId = req.query.parentId || null;
        const search = String(req.query.q || "").trim();

        if (parentId && !isUuid(parentId)) {
            return res.status(400).json({ error: "The parent folder id is invalid." });
        }

        if (parentId) {
            const [parent] = await sql`
                SELECT id FROM folders
                WHERE id = ${parentId} AND owner_id = ${req.user.id} AND is_trashed = FALSE
            `;
            if (!parent) {
                return res.status(404).json({ error: "Parent folder not found." });
            }
        }

        const folders = await sql`
            SELECT fo.id, fo.name, fo.parent_id, fo.path, fo.created_at, fo.updated_at,
                   COUNT(f.id)::int AS file_count
            FROM folders fo
            LEFT JOIN files f ON f.folder_id = fo.id AND f.owner_id = fo.owner_id AND f.is_trashed = FALSE
            WHERE fo.owner_id = ${req.user.id}
              AND fo.parent_id IS NOT DISTINCT FROM ${parentId}::uuid
              AND fo.is_trashed = FALSE
              AND (${search} = '' OR fo.name ILIKE ${`%${search}%`})
            GROUP BY fo.id
            ORDER BY fo.name ASC
        `;
        return res.status(200).json({ folders });
    } catch (error) {
        logFailure("load folders", error);
        return res.status(500).json({ error: "Unable to load folders." });
    }
};

export const createFolder = async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const parentId = req.body.parentId || null;

        if (!validFolderName(name)) {
            return res.status(400).json({
                error: "Folder names must be 1 to 255 characters and cannot contain slashes or control characters.",
            });
        }
        if (parentId && !isUuid(parentId)) {
            return res.status(400).json({ error: "The parent folder id is invalid." });
        }

        if (parentId) {
            const [parent] = await sql`
                SELECT id FROM folders
                WHERE id = ${parentId} AND owner_id = ${req.user.id} AND is_trashed = FALSE
            `;
            if (!parent) {
                return res.status(404).json({ error: "Parent folder not found." });
            }
        }

        const [existing] = await sql`
            SELECT id FROM folders
            WHERE owner_id = ${req.user.id}
              AND parent_id IS NOT DISTINCT FROM ${parentId}::uuid
              AND is_trashed = FALSE
              AND LOWER(name) = LOWER(${name})
        `;
        if (existing) {
            return res.status(409).json({ error: "A folder with that name already exists here." });
        }

        const [folder] = await sql`
            INSERT INTO folders (name, parent_id, owner_id, path)
            VALUES (
                ${name}, ${parentId}::uuid, ${req.user.id},
                COALESCE(
                    (SELECT path || id FROM folders WHERE id = ${parentId}::uuid AND owner_id = ${req.user.id}),
                    ARRAY[]::uuid[]
                )
            )
            RETURNING id, name, parent_id, path, created_at, updated_at
        `;
        return res.status(201).json({ folder });
    } catch (error) {
        logFailure("create folder", error);
        return res.status(500).json({ error: "Unable to create folder." });
    }
};

export const renameFolder = async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The folder id is invalid." });
        }
        if (!validFolderName(name)) {
            return res.status(400).json({
                error: "Folder names must be 1 to 255 characters and cannot contain slashes or control characters.",
            });
        }

        const [duplicate] = await sql`
            SELECT candidate.id
            FROM folders candidate
            JOIN folders target ON target.id = ${req.params.id}
            WHERE target.owner_id = ${req.user.id}
              AND target.is_trashed = FALSE
              AND candidate.owner_id = ${req.user.id}
              AND candidate.parent_id IS NOT DISTINCT FROM target.parent_id
              AND candidate.id <> target.id
              AND candidate.is_trashed = FALSE
              AND LOWER(candidate.name) = LOWER(${name})
            LIMIT 1
        `;
        if (duplicate) {
            return res.status(409).json({ error: "A folder with that name already exists here." });
        }

        const [folder] = await sql`
            UPDATE folders SET name = ${name}, updated_at = NOW()
            WHERE id = ${req.params.id} AND owner_id = ${req.user.id} AND is_trashed = FALSE
            RETURNING id, name, parent_id, path, created_at, updated_at
        `;
        if (!folder) {
            return res.status(404).json({ error: "Folder not found." });
        }
        return res.status(200).json({ folder });
    } catch (error) {
        logFailure("rename folder", error);
        return res.status(500).json({ error: "Unable to rename folder." });
    }
};

export const downloadFolder = async (req, res) => {
    try {
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The folder id is invalid." });
        }

        const [folder] = await sql`
            SELECT id, name FROM folders
            WHERE id = ${req.params.id} AND owner_id = ${req.user.id} AND is_trashed = FALSE
        `;
        if (!folder) {
            return res.status(404).json({ error: "Folder not found." });
        }

        const entries = await sql`
            WITH RECURSIVE folder_tree AS (
                SELECT id, name, ARRAY[name::text] AS folder_path
                FROM folders
                WHERE id = ${req.params.id} AND owner_id = ${req.user.id} AND is_trashed = FALSE
                UNION ALL
                SELECT child.id, child.name, parent.folder_path || child.name::text
                FROM folders child
                JOIN folder_tree parent ON child.parent_id = parent.id
                WHERE child.owner_id = ${req.user.id} AND child.is_trashed = FALSE
            )
            SELECT tree.id AS folder_id, tree.folder_path,
                   f.s3_key, f.original_name
            FROM folder_tree tree
            LEFT JOIN files f
              ON f.folder_id = tree.id
             AND f.owner_id = ${req.user.id}
             AND f.is_trashed = FALSE
            ORDER BY tree.folder_path, f.original_name
        `;

        const archive = new ZipArchive({ zlib: { level: 6 } });
        let archiveFailed = false;
        const failArchive = (error) => {
            if (archiveFailed) return;
            archiveFailed = true;
            logFailure("create folder archive", error);
            archive.abort();
            if (res.headersSent) {
                res.destroy(error);
            } else {
                res.removeHeader("Content-Disposition");
                res.removeHeader("Content-Type");
                res.status(500).json({ error: "Unable to create the folder archive." });
            }
        };

        archive.on("warning", failArchive);
        archive.on("error", failArchive);
        res.on("close", () => {
            if (!res.writableEnded) archive.abort();
        });

        const folderPaths = new Map();
        for (const entry of entries) {
            if (!folderPaths.has(entry.folder_id)) {
                const zipFolderPath = path.posix.join(...entry.folder_path.map(safeZipSegment));
                folderPaths.set(entry.folder_id, zipFolderPath);
                archive.append(Buffer.alloc(0), { name: `${zipFolderPath}/` });
            }
            if (entry.s3_key) {
                const zipFileName = safeZipSegment(entry.original_name);
                archive.append(createStoredFileReadStream(entry.s3_key), {
                    name: path.posix.join(folderPaths.get(entry.folder_id), zipFileName),
                });
            }
        }

        res.attachment(`${safeZipSegment(folder.name)}.zip`);
        archive.pipe(res);
        await archive.finalize();
    } catch (error) {
        logFailure("download folder", error);
        if (res.headersSent) {
            res.destroy(error);
            return;
        }
        return res.status(500).json({ error: "Unable to download the folder." });
    }
};

export const deleteFolder = async (req, res) => {
    try {
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The folder id is invalid." });
        }

        const [folder] = await sql`
            SELECT id FROM folders
            WHERE id = ${req.params.id} AND owner_id = ${req.user.id} AND is_trashed = FALSE
        `;
        if (!folder) {
            return res.status(404).json({ error: "Folder not found." });
        }

        const files = await sql`
            WITH RECURSIVE folder_tree AS (
                SELECT id FROM folders
                WHERE id = ${req.params.id} AND owner_id = ${req.user.id}
                UNION ALL
                SELECT child.id
                FROM folders child
                JOIN folder_tree parent ON child.parent_id = parent.id
                WHERE child.owner_id = ${req.user.id}
            )
            SELECT s3_key FROM files
            WHERE owner_id = ${req.user.id}
              AND folder_id IN (SELECT id FROM folder_tree)
        `;

        await removeStoredFiles(files.map((file) => file.s3_key));

        await sql.transaction([
            sql`
                WITH RECURSIVE folder_tree AS (
                    SELECT id FROM folders
                    WHERE id = ${req.params.id} AND owner_id = ${req.user.id}
                    UNION ALL
                    SELECT child.id
                    FROM folders child
                    JOIN folder_tree parent ON child.parent_id = parent.id
                    WHERE child.owner_id = ${req.user.id}
                )
                UPDATE folders SET parent_id = NULL
                WHERE owner_id = ${req.user.id}
                  AND id IN (SELECT id FROM folder_tree)
            `,
            sql`
                WITH deleted_files AS (
                    DELETE FROM files
                    WHERE owner_id = ${req.user.id}
                      AND folder_id IN (
                          SELECT id FROM folders
                          WHERE owner_id = ${req.user.id}
                            AND (id = ${req.params.id} OR ${req.params.id} = ANY(path))
                      )
                    RETURNING id, size
                ),
                deleted_shares AS (
                    DELETE FROM share_links
                    WHERE owner_id = ${req.user.id}
                      AND (
                        (resource_type = 'file' AND resource_id IN (SELECT id FROM deleted_files))
                        OR (
                            resource_type = 'folder'
                            AND resource_id IN (
                                SELECT id FROM folders
                                WHERE owner_id = ${req.user.id}
                                  AND (id = ${req.params.id} OR ${req.params.id} = ANY(path))
                            )
                        )
                      )
                    RETURNING id
                ),
                removed_size AS (
                    SELECT COALESCE(SUM(size), 0) AS bytes FROM deleted_files
                )
                UPDATE users
                SET storage_used = GREATEST(storage_used - (SELECT bytes FROM removed_size), 0),
                    updated_at = NOW()
                WHERE id = ${req.user.id}
            `,
            sql`
                DELETE FROM folders
                WHERE owner_id = ${req.user.id}
                  AND (id = ${req.params.id} OR ${req.params.id} = ANY(path))
            `,
        ]);
        return res.status(200).json({ message: "Folder and its contents were permanently deleted." });
    } catch (error) {
        logFailure("permanently delete folder", error);
        return res.status(500).json({ error: "Unable to permanently delete the folder." });
    }
};
