import { access } from "node:fs/promises";
import path from "node:path";
import { sql } from "../config/db.js";
import { createNeonDownloadUrl, isNeonObjectKey } from "../config/objectStorage.js";
import { storageDirectory } from "../middleware/upload.middleware.js";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const logFailure = (action, error) => {
    console.error(`Failed to ${action}:`, error);
};

const findShare = async (token) => {
    const [share] = await sql`
        SELECT s.id AS share_id, s.token, f.id, f.name, f.original_name, f.mime_type,
               f.size, f.s3_key, f.created_at, u.name AS owner_name
        FROM share_links s
        JOIN files f ON f.id = s.resource_id AND f.owner_id = s.owner_id
        JOIN users u ON u.id = s.owner_id
        WHERE s.token = ${token}
          AND s.resource_type = 'file'
          AND f.is_trashed = FALSE
          AND (s.expires_at IS NULL OR s.expires_at > NOW())
    `;
    return share;
};

export const getSharedFile = async (req, res) => {
    try {
        const share = await findShare(req.params.token);
        if (!share) {
            return res.status(404).json({ error: "This share link is invalid or has expired." });
        }

        const file = {
            id: share.id,
            name: share.name,
            original_name: share.original_name,
            mime_type: share.mime_type,
            size: share.size,
            created_at: share.created_at,
            owner_name: share.owner_name,
        };
        return res.status(200).json({ file });
    } catch (error) {
        logFailure("load shared file", error);
        return res.status(500).json({ error: "Unable to load the shared file." });
    }
};

export const downloadSharedFile = async (req, res) => {
    try {
        const share = await findShare(req.params.token);
        if (!share) {
            return res.status(404).json({ error: "This share link is invalid or has expired." });
        }
        if (isNeonObjectKey(share.s3_key)) {
            await sql`UPDATE share_links SET access_count = access_count + 1 WHERE id = ${share.share_id}`;
            const url = await createNeonDownloadUrl(share.s3_key, share.original_name);
            return res
                .status(200)
                .type("application/vnd.openbox.download+json")
                .send(JSON.stringify({ url }));
        }
        if (!uuidPattern.test(share.s3_key || "")) {
            return res.status(500).json({ error: "Stored file metadata is invalid." });
        }

        const storedPath = path.join(storageDirectory, share.s3_key);
        try {
            await access(storedPath);
        } catch (error) {
            if (error.code === "ENOENT") {
                return res.status(404).json({ error: "The file is missing from storage." });
            }
            throw error;
        }

        await sql`UPDATE share_links SET access_count = access_count + 1 WHERE id = ${share.share_id}`;
        return res.download(storedPath, share.original_name);
    } catch (error) {
        logFailure("download shared file", error);
        return res.status(500).json({ error: "Unable to download the shared file." });
    }
};
