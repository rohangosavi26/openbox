import bcrypt from "bcryptjs";
import { sql } from "../config/db.js";

const validLanguages = new Set(["en", "es", "fr", "de", "hi"]);
const notificationKeys = ["sharingActivity", "storageAlerts", "weeklySummary"];
const defaultNotifications = {
    sharingActivity: true,
    storageAlerts: true,
    weeklySummary: false,
};

const logFailure = (action, error) => {
    console.error(`Failed to ${action}:`, error);
};

export const getSettings = async (req, res) => {
    try {
        const [user] = await sql`
            SELECT name, email, workspace_name, language, plan_name,
                   notification_preferences, storage_used, storage_limit
            FROM users WHERE id = ${req.user.id}
        `;
        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }

        return res.status(200).json({
            settings: {
                profile: {
                    name: user.name,
                    email: user.email,
                    workspace_name: user.workspace_name,
                    language: user.language,
                },
                notifications: user.notification_preferences || defaultNotifications,
                plan: {
                    name: user.plan_name,
                    storage_used: Number(user.storage_used),
                    storage_limit: Number(user.storage_limit),
                },
                connected_apps: [],
            },
        });
    } catch (error) {
        logFailure("load settings", error);
        return res.status(500).json({ error: "Unable to load settings." });
    }
};

export const updateProfile = async (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const workspaceName = typeof req.body?.workspace_name === "string" ? req.body.workspace_name.trim() : "";
    const language = typeof req.body?.language === "string" ? req.body.language : "";

    if (!name || name.length > 255) {
        return res.status(400).json({ error: "Name must be between 1 and 255 characters." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
        return res.status(400).json({ error: "Enter a valid email address." });
    }
    if (!workspaceName || workspaceName.length > 100) {
        return res.status(400).json({ error: "Workspace name must be between 1 and 100 characters." });
    }
    if (!validLanguages.has(language)) {
        return res.status(400).json({ error: "Choose a supported language." });
    }

    try {
        const [profile] = await sql`
            UPDATE users
            SET name = ${name}, email = ${email}, workspace_name = ${workspaceName},
                language = ${language}, updated_at = NOW()
            WHERE id = ${req.user.id}
            RETURNING name, email, workspace_name, language
        `;
        if (!profile) {
            return res.status(404).json({ error: "User not found." });
        }
        return res.status(200).json({ profile });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({ error: "That email address is already in use." });
        }
        logFailure("update profile", error);
        return res.status(500).json({ error: "Unable to update your profile." });
    }
};

export const updateNotifications = async (req, res) => {
    const preferences = req.body?.preferences;
    if (
        !preferences ||
        typeof preferences !== "object" ||
        Array.isArray(preferences) ||
        notificationKeys.some((key) => typeof preferences[key] !== "boolean")
    ) {
        return res.status(400).json({ error: "Provide all notification preferences as true or false." });
    }

    try {
        const [user] = await sql`
            UPDATE users
            SET notification_preferences = ${JSON.stringify(
                Object.fromEntries(notificationKeys.map((key) => [key, preferences[key]]))
            )}::jsonb, updated_at = NOW()
            WHERE id = ${req.user.id}
            RETURNING notification_preferences
        `;
        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }
        return res.status(200).json({ notifications: user.notification_preferences });
    } catch (error) {
        logFailure("update notification preferences", error);
        return res.status(500).json({ error: "Unable to update notification preferences." });
    }
};

export const changePassword = async (req, res) => {
    const currentPassword = req.body?.currentPassword;
    const newPassword = req.body?.newPassword;
    if (typeof currentPassword !== "string" || !currentPassword) {
        return res.status(400).json({ error: "Enter your current password." });
    }
    if (typeof newPassword !== "string" || newPassword.length < 8 || newPassword.length > 128) {
        return res.status(400).json({ error: "Your new password must be between 8 and 128 characters." });
    }

    try {
        const [user] = await sql`SELECT password FROM users WHERE id = ${req.user.id}`;
        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }
        if (!await bcrypt.compare(currentPassword, user.password)) {
            return res.status(400).json({ error: "Your current password is incorrect." });
        }

        const passwordHash = await bcrypt.hash(newPassword, 10);
        await sql`UPDATE users SET password = ${passwordHash}, updated_at = NOW() WHERE id = ${req.user.id}`;
        return res.status(200).json({ message: "Password updated." });
    } catch (error) {
        logFailure("change password", error);
        return res.status(500).json({ error: "Unable to update your password." });
    }
};
