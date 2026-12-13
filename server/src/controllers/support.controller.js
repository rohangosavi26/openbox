import { sql } from "../config/db.js";

const supportCategories = new Set(["account", "files", "sharing", "billing", "other"]);

const logFailure = (action, error) => {
    console.error(`Failed to ${action}:`, error);
};

export const getSupportRequests = async (req, res) => {
    try {
        const requests = await sql`
            SELECT id, category, subject, status, created_at
            FROM support_requests
            WHERE user_id = ${req.user.id}
            ORDER BY created_at DESC
            LIMIT 20
        `;
        return res.status(200).json({ requests });
    } catch (error) {
        logFailure("load support requests", error);
        return res.status(500).json({ error: "Unable to load your support requests." });
    }
};

export const createSupportRequest = async (req, res) => {
    const category = typeof req.body?.category === "string" ? req.body.category : "";
    const subject = typeof req.body?.subject === "string" ? req.body.subject.trim() : "";
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";

    if (!supportCategories.has(category)) {
        return res.status(400).json({ error: "Choose a valid support topic." });
    }
    if (subject.length < 3 || subject.length > 160) {
        return res.status(400).json({ error: "Subject must be between 3 and 160 characters." });
    }
    if (message.length < 10 || message.length > 5000) {
        return res.status(400).json({ error: "Message must be between 10 and 5000 characters." });
    }

    try {
        const [request] = await sql`
            INSERT INTO support_requests (user_id, category, subject, message)
            VALUES (${req.user.id}, ${category}, ${subject}, ${message})
            RETURNING id, category, subject, status, created_at
        `;
        return res.status(201).json({ request });
    } catch (error) {
        logFailure("create support request", error);
        return res.status(500).json({ error: "Unable to submit your support request." });
    }
};

export const getSystemStatus = async (_req, res) => {
    try {
        await sql`SELECT 1`;
        return res.status(200).json({ status: "operational" });
    } catch (error) {
        logFailure("check system status", error);
        return res.status(503).json({ status: "degraded" });
    }
};
