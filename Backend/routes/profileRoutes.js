// backend/routes/profileRoutes.js
const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");

const JWT_SECRET = "secret123";

// Auth middleware
function auth(req, res, next) {
  const token = (req.headers.authorization || "").split(" ")[1];
  if (!token) return res.json({ success: false, message: "No token" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    return res.json({ success: false, message: "Invalid token" });
  }
}

// UPLOAD PATHS
const uploadsRoot = path.join(__dirname, "..", "uploads");
const profileDir = path.join(uploadsRoot, "profileImages");
const resumeDir = path.join(uploadsRoot, "resumes");

[profileDir, resumeDir].forEach((p) => {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "profileImage") cb(null, profileDir);
    else cb(null, resumeDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}_${req.userId}_${Date.now()}${ext}`);
  },
});

const upload = multer({ storage });

// GET PROFILE
router.get("/me", auth, async (req, res) => {
  const user = await User.findById(req.userId).lean();
  res.json({ success: true, user });
});

// UPDATE PROFILE
router.put(
  "/update",
  auth,
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "resume", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const body = req.body;
      const update = {};

      const simpleFields = [
        "name","phone","address","city","state","country","pincode"
      ];

      simpleFields.forEach((f) => {
        if (body[f] !== undefined) update[f] = body[f];
      });

      if (body.education) update.education = JSON.parse(body.education);
      if (body.skills) update.skills = JSON.parse(body.skills);

      // ⭐ NEW SECTIONS
      if (body.languages) update.languages = JSON.parse(body.languages);
      if (body.hobbies) update.hobbies = JSON.parse(body.hobbies);
      if (body.projects) update.projects = JSON.parse(body.projects);
      if (body.certifications) update.certifications = JSON.parse(body.certifications);

      if (req.files.profileImage)
        update.profileImageUrl = `/uploads/profileImages/${req.files.profileImage[0].filename}`;

      if (req.files.resume)
        update.resumeUrl = `/uploads/resumes/${req.files.resume[0].filename}`;

      const user = await User.findByIdAndUpdate(req.userId, update, { new: true });
      res.json({ success: true, user });
    } catch (err) {
      console.error(err);
      res.json({ success: false, message: "Update failed" });
    }
  }
);

module.exports = router;
