// backend/server.js
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const helmet = require("helmet");

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const app = express();

// Basic security + CORS
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10mb" })); // accept JSON bodies (including base64 images)
app.use(express.urlencoded({ extended: true, limit: "10mb" })); // accept form data
app.use("/admin", require("./routes/adminRoutes"));


// Serve uploads folder as static
app.use("/uploads", express.static(uploadsDir));

// Routes
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const employerRoutes = require("./routes/employerRoutes");
const adminRoutes = require("./routes/adminRoutes");
const jobRoutes = require("./routes/jobRoutes");
const employerCourseRoutes = require("./routes/employerCourseRoutes");
const courseRoutes = require("./routes/courseRoutes");

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/employer", employerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/employer", employerCourseRoutes);
app.use("/api/courses", courseRoutes);

// Health check
app.get("/api/health", (req, res) => res.json({ success: true, ts: Date.now() }));

// Catch-all error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ success: false, message: "Server error" });
});


// MongoDB Connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/trainhire";
const HOST = process.env.HOST || "0.0.0.0";

// ⭐ Added Debug Log (IMPORTANT)
console.log("Using MONGO_URI =", MONGO_URI);

mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, HOST, () => {
      console.log(`Server running on http://${HOST}:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
