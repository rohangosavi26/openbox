import express from "express";
import dotenv from "dotenv"
import "dotenv/config"
import cors from "cors"
import cookieParser from "cookie-parser"
import { initDB } from "./config/db.js";
import authRouter from "./routes/auth.routes.js";

dotenv.config({
    path: '../.env'
})

const app = express()

const allowedOrigins = (process.env.ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
app.use(cors({
    origin: allowedOrigins,
    credentials: true
}))

app.use(cookieParser())
app.use(express.json({
    limit: "100mb"
}))

app.get("/", (req, res) => {
    res.send("Server is running !")
})

app.use("/api/auth", authRouter)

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