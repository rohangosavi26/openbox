import express from "express";
import { createSupportRequest, getSupportRequests, getSystemStatus } from "../controllers/support.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const supportRouter = express.Router();

supportRouter.use(protect);
supportRouter.get("/status", getSystemStatus);
supportRouter.get("/requests", getSupportRequests);
supportRouter.post("/requests", createSupportRequest);

export default supportRouter;
