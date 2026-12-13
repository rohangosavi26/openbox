import { sql } from "../config/db.js";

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

        if (!name || name.length > 255) {
            return res.status(400).json({ error: "Folder name must be between 1 and 255 characters." });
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
        if (!name || name.length > 255) {
            return res.status(400).json({ error: "Folder name must be between 1 and 255 characters." });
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

export const deleteEmptyFolder = async (req, res) => {
    try {
        if (!isUuid(req.params.id)) {
            return res.status(400).json({ error: "The folder id is invalid." });
        }

        const [folder] = await sql`
            DELETE FROM folders fo
            WHERE fo.id = ${req.params.id}
              AND fo.owner_id = ${req.user.id}
              AND fo.is_trashed = FALSE
              AND NOT EXISTS (
                  SELECT 1 FROM folders child
                  WHERE child.parent_id = fo.id AND child.is_trashed = FALSE
              )
              AND NOT EXISTS (
                  SELECT 1 FROM files f
                  WHERE f.folder_id = fo.id AND f.is_trashed = FALSE
              )
            RETURNING id
        `;
        if (!folder) {
            return res.status(409).json({ error: "Only empty folders can be deleted. Move or delete their contents first." });
        }
        return res.status(200).json({ message: "Folder deleted." });
    } catch (error) {
        logFailure("delete folder", error);
        return res.status(500).json({ error: "Unable to delete folder." });
    }
};
