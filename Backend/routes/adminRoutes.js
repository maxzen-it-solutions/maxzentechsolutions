const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Job = require("../models/Job");
const Internship = require("../models/Internship");
const Course = require("../models/Course");

// ADMIN AUTH
function adminOnly(req, res, next) {
  const token = (req.headers.authorization || "").split(" ")[1];
  if (!token) return res.json({ success: false, message: "No token" });

  try {
    const decoded = jwt.verify(token, "secret123");
    if (decoded.role !== "admin")
      return res.json({ success: false, message: "Not authorized" });

    next();
  } catch (err) {
    return res.json({ success: false, message: "Invalid token" });
  }
}

/* ======================================================
   ⭐ PENDING EMPLOYERS MANAGEMENT
====================================================== */

router.get("/employers/pending", adminOnly, async (req, res) => {
  const employers = await User.find({ role: "employer_pending" });
  res.json({ success: true, employers });
});

router.post("/employers/approve/:id", adminOnly, async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { role: "employer" });
  res.json({ success: true });
});

router.delete("/employers/reject/:id", adminOnly, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/* ======================================================
   ⭐ ADMIN USERS MANAGEMENT
====================================================== */

router.get("/users", adminOnly, async (req, res) => {
  const users = await User.find({ role: "user" });
  res.json({ success: true, users });
});

router.delete("/users/:id", adminOnly, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/* ======================================================
   ⭐ ADMIN JOBS MANAGEMENT
====================================================== */

router.get("/jobs", adminOnly, async (req, res) => {
  const jobs = await Job.find();
  res.json({ success: true, jobs });
});

router.delete("/jobs/:id", adminOnly, async (req, res) => {
  await Job.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/* ======================================================
   ⭐ ADMIN INTERNSHIPS MANAGEMENT
====================================================== */

router.get("/internships", adminOnly, async (req, res) => {
  const internships = await Internship.find();
  res.json({ success: true, internships });
});

router.delete("/internships/:id", adminOnly, async (req, res) => {
  await Internship.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/* ======================================================
   ⭐ ADMIN COURSES MANAGEMENT
====================================================== */

router.get("/courses", adminOnly, async (req, res) => {
  const courses = await Course.find();
  res.json({ success: true, courses });
});

router.delete("/courses/:id", adminOnly, async (req, res) => {
  await Course.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/* ======================================================
   ⭐ FULL STATS
====================================================== */

router.get("/stats", adminOnly, async (req, res) => {
  const users = await User.countDocuments({ role: "user" });
  const employers = await User.countDocuments({ role: "employer" });

  const jobs = await Job.countDocuments();
  const internships = await Internship.countDocuments();
  const courses = await Course.countDocuments();

  res.json({
    success: true,
    stats: { users, employers, jobs, internships, courses },
  });
});

module.exports = router;
