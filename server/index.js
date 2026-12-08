const express = require("express");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const connectDB = require("./db/db");
const cors = require("cors");
const eventRoutes = require("./routes/events");
const bookingRoutes = require("./routes/booking");
const authRoutes = require("./routes/auth");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
app.use(express.json());

const normalizeOrigin = (url) =>
  typeof url === "string" ? url.trim().replace(/\/+$/, "") : "";

const clientUrls = (process.env.CLIENT_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = [
  ...clientUrls,
  normalizeOrigin(process.env.RENDER_EXTERNAL_URL),
  "https://eventora-1-qocr.onrender.com",
  "https://eventora-u7oj.onrender.com",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      const cleanOrigin = normalizeOrigin(origin);
      if (
        !cleanOrigin ||
        allowedOrigins.includes(cleanOrigin) ||
        /^https:\/\/[a-zA-Z0-9-]+\.onrender\.com$/.test(cleanOrigin) ||
        /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(cleanOrigin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);

const clientDistPath = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.use((req, res, next) => {
    if (req.path.startsWith("/api")) {
      return next();
    }
    return res.sendFile(path.join(clientDistPath, "index.html"));
  });
}

app.use("/api", (req, res) => {
  res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: err.message });
  }
  return res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();