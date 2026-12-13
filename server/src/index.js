import "./config/env.js";
import express from "express";
import cors from "cors"
import cookieParser from "cookie-parser"
import { initDB } from "./config/db.js";
import authRouter from "./routes/auth.routes.js";
import driveRouter from "./routes/drive.routes.js";
import shareRouter from "./routes/share.routes.js";
import settingsRouter from "./routes/settings.routes.js";
import supportRouter from "./routes/support.routes.js";

const app = express()

const allowedOrigins = (process.env.ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
app.use(cors({
    origin: allowedOrigins,
    credentials: true
}))

app.use(cookieParser())
app.use(express.json({ limit: "1mb" }))

app.get("/", (req, res) => {
    res.send("Server is running !")
})

app.use("/api/auth", authRouter)
app.use("/api/drive", driveRouter)
app.use("/api/shares", shareRouter)
app.use("/api/settings", settingsRouter)
app.use("/api/support", supportRouter)

app.use((error, _req, res, next) => {
    console.error("Unhandled server error:", error)
    if (res.headersSent) {
        return next(error)
    }
    return res.status(500).json({ error: "An unexpected server error occurred." })
})

const PORT = process.env.PORT || 3000;

initDB()
.then(() => {
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`)
    })
})
.catch((error) => {
    console.log("Failed to initialize database: ",error)
    process.exit(1)
})