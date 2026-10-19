import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { apiRouter } from "./routes";

dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

// API Routes
app.use("/api", apiRouter);

// Serve built frontend assets if present
const clientDistPath = path.resolve(__dirname, "../../client/dist");
app.use(express.static(clientDistPath));

// SPA Fallback for client-side routing
app.get("*", (req, res) => {
  const indexHtml = path.join(clientDistPath, "index.html");
  res.sendFile(indexHtml, (err) => {
    if (err) {
      res.json({
        name: "Siri GPT Server",
        status: "running",
        docs: "/api/health",
      });
    }
  });
});

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`🚀 Siri GPT Server listening on port ${PORT}`);
  console.log(`📡 Inception & Atria models configured`);
});

try {
  app.listen(80, '0.0.0.0', () => {
    console.log(`🚀 Siri GPT Server also listening on port 80`);
  });
} catch (e) {
  console.log("Port 80 binding skipped");
}

// Global process error guards to prevent server crash on client disconnect
process.on("uncaughtException", (err) => {
  console.error("Uncaught exception intercepted:", err.message);
});

process.on("unhandledRejection", (reason: any) => {
  console.error("Unhandled rejection intercepted:", reason?.message || reason);
});
