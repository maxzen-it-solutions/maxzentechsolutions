// backend/routes/jobRoutes.js
const express = require("express");
const Job = require("../models/Job");
const jwt = require("jsonwebtoken");

const router = express.Router();
const JWT_SECRET = "secret123";

// ⭐ PUBLIC — VIEW ALL JOBS
router.get("/", async (req, res) => {
  const jobs = await Job.find().lean();
  res.json({ success: true, jobs });
});

// ⭐ PUBLIC — JOB DETAILS
router.get("/:id", async (req, res) => {
  const job = await Job.findById(req.params.id).lean();
  res.json({ success: true, job });
});

// ⭐ Employer auth
function employerAuth(req, res, next) {
  const token = (req.headers.authorization || "").split(" ")[1];
  if (!token) return res.json({ success: false, message: "No token" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.employerId = decoded.id;
    next();
  } catch {
    res.json({ success: false, message: "Invalid token" });
  }
}

// ⭐ EMPLOYER — CLOSE JOB
router.put("/close/:id", employerAuth, async (req, res) => {
  await Job.findOneAndUpdate(
    { _id: req.params.id, employerId: req.employerId },
    { status: "Closed" }
  );

  res.json({ success: true, message: "Job closed" });
});

module.exports = router;
