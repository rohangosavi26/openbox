import express from "express";
import { changePassword, getSettings, updateNotifications, updateProfile } from "../controllers/settings.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const settingsRouter = express.Router();

settingsRouter.use(protect);
settingsRouter.get("/", getSettings);
settingsRouter.put("/profile", updateProfile);
settingsRouter.put("/notifications", updateNotifications);
settingsRouter.post("/password", changePassword);

export default settingsRouter;
