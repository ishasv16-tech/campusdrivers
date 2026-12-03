import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/auth.js";

const app = express();
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ message: "API is working" }));
app.use("/api/auth", authRoutes);

// Serve the pre-built website (dist) so no Vite/dev tools are needed
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "frontend", "dist");
app.use(express.static(dist));
app.get("/{*splat}", (req, res) => res.sendFile(path.join(dist, "index.html")));

try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
  const port = process.env.PORT || 5050;
  app.listen(port, "127.0.0.1", () => console.log(`Open the website: http://localhost:${port}`));
} catch (error) {
  console.log("Connection failed:", error.message);
  process.exit(1);
}
