import express from "express";
import { downloadSharedFile, getSharedFile } from "../controllers/share.controller.js";

const shareRouter = express.Router();

shareRouter.get("/:token", getSharedFile);
shareRouter.get("/:token/download", downloadSharedFile);

export default shareRouter;
