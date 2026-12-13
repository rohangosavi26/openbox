import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { receiveUpload } from "../middleware/upload.middleware.js";
import {
    createShareLink,
    createUploadSession,
    completeUpload,
    downloadFile,
    getFiles,
    getRecentFiles,
    getSharedFiles,
    getDriveSummary,
    getTrash,
    permanentlyDeleteFile,
    restoreFile,
    renameFile,
    revokeShareLink,
    searchDrive,
    trashFile,
    uploadFile,
} from "../controllers/drive.controller.js";
import {
    createFolder,
    deleteFolder,
    downloadFolder,
    getFolders,
    getFolder,
    renameFolder,
} from "../controllers/folder.controller.js";

const driveRouter = express.Router();

driveRouter.use(protect);

driveRouter.get("/search", searchDrive);
driveRouter.get("/summary", getDriveSummary);
driveRouter.get("/folders", getFolders);
driveRouter.get("/folders/:id/download", downloadFolder);
driveRouter.get("/folders/:id", getFolder);
driveRouter.post("/folders", createFolder);
driveRouter.patch("/folders/:id", renameFolder);
driveRouter.delete("/folders/:id", deleteFolder);

driveRouter.get("/files/trash", getTrash);
driveRouter.get("/files/recent", getRecentFiles);
driveRouter.get("/files/shared", getSharedFiles);
driveRouter.get("/files", getFiles);
driveRouter.post("/files/upload-session", createUploadSession);
driveRouter.post("/files/complete", completeUpload);
driveRouter.post("/files", receiveUpload, uploadFile);
driveRouter.get("/files/:id/download", downloadFile);
driveRouter.patch("/files/:id", renameFile);
driveRouter.delete("/files/:id/permanent", permanentlyDeleteFile);
driveRouter.post("/files/:id/restore", restoreFile);
driveRouter.post("/files/:id/share", createShareLink);
driveRouter.delete("/files/:id/share", revokeShareLink);
driveRouter.delete("/files/:id", trashFile);

export default driveRouter;
