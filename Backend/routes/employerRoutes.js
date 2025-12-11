// backend/routes/employerRoutes.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const Job = require("../models/Job");
const Internship = require("../models/Internship");
const Course = require("../models/Course");

const router = express.Router();
const JWT_SECRET = "secret123";

// ----------------------------
// Employer Register
// ----------------------------
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, companyName, website } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      return res.json({ success: false, message: "Email already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role: "employer_pending",
      companyName,
      website,
    });

    return res.json({
      success: true,
      message: "Employer registered. Awaiting approval.",
      user: { id: user._id, email: user.email, role: user.role },
    });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: "Registration failed" });
  }
});

// ----------------------------
// Employer Login
// ----------------------------
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !["employer", "employer_pending"].includes(user.role))
    return res.json({ success: false, message: "Employer not found" });

  if (user.role === "employer_pending")
    return res.json({ success: false, message: "Waiting for approval" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.json({ success: false, message: "Invalid password" });

  const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
    expiresIn: "7d",
  });

  return res.json({ success: true, token, user });
});

// ----------------------------
// Auth middleware
// ----------------------------
function employerAuth(req, res, next) {
  const token = (req.headers.authorization || "").split(" ")[1];
  if (!token) return res.json({ success: false, message: "No token" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.employerId = decoded.id;
    next();
  } catch (err) {
    return res.json({ success: false, message: "Invalid token" });
  }
}

// ----------------------------
// POST JOB
// ----------------------------
router.post("/post-job", employerAuth, async (req, res) => {
  try {
    const job = await Job.create({
      employerId: req.employerId,
      title: req.body.title,
      company: req.body.company,
      location: req.body.location,
      description: req.body.description,
      skills: req.body.skills,
      salary: req.body.salary,
    });
    return res.json({ success: true, job });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: "Failed to post job" });
  }
});

// ----------------------------
// POST INTERNSHIP
// ----------------------------
router.post("/post-internship", employerAuth, async (req, res) => {
  try {
    const internship = await Internship.create({
      employerId: req.employerId,
      title: req.body.title,
      company: req.body.company,
      location: req.body.location,
      description: req.body.description,
      skills: req.body.skills,
      stipend: req.body.stipend,
      duration: req.body.duration,
    });
    return res.json({ success: true, internship });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: "Failed to post internship" });
  }
});

// ----------------------------
// GET MY JOBS
// ----------------------------
router.get("/my-jobs", employerAuth, async (req, res) => {
  try {
    const jobs = await Job.find({ employerId: req.employerId }).sort({ createdAt: -1 }).lean();
    return res.json({ success: true, jobs });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: "Failed to load my jobs" });
  }
});

// ----------------------------
// GET MY INTERNSHIPS
// ----------------------------
router.get("/my-internships", employerAuth, async (req, res) => {
  try {
    const internships = await Internship.find({ employerId: req.employerId }).sort({ createdAt: -1 }).lean();
    return res.json({ success: true, internships });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: "Failed to load my internships" });
  }
});

// ----------------------------
// GET JOB BY ID (employer must own it)
// ----------------------------
router.get("/job/:id", employerAuth, async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, employerId: req.employerId }).lean();
    if (!job) return res.json({ success: false, message: "Job not found" });
    return res.json({ success: true, job });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: "Failed to fetch job" });
  }
});

// ----------------------------
// GET INTERNSHIP BY ID (employer must own it)
// ----------------------------
router.get("/internship/:id", employerAuth, async (req, res) => {
  try {
    const internship = await Internship.findOne({ _id: req.params.id, employerId: req.employerId }).lean();
    if (!internship) return res.json({ success: false, message: "Internship not found" });
    return res.json({ success: true, internship });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: "Failed to fetch internship" });
  }
});

// ----------------------------
// UPDATE JOB
// ----------------------------
router.put("/job/:id", employerAuth, async (req, res) => {
  try {
    const updated = await Job.findOneAndUpdate(
      { _id: req.params.id, employerId: req.employerId },
      { $set: req.body },
      { new: true }
    );
    if (!updated) return res.json({ success: false, message: "Job not found or not allowed" });
    return res.json({ success: true, job: updated });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: "Failed to update job" });
  }
});

// ----------------------------
// UPDATE INTERNSHIP
// ----------------------------
router.put("/internship/:id", employerAuth, async (req, res) => {
  try {
    const updated = await Internship.findOneAndUpdate(
      { _id: req.params.id, employerId: req.employerId },
      { $set: req.body },
      { new: true }
    );
    if (!updated) return res.json({ success: false, message: "Internship not found or not allowed" });
    return res.json({ success: true, internship: updated });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: "Failed to update internship" });
  }
});

// ----------------------------
// DELETE JOB
// ----------------------------
router.delete("/job/:id", employerAuth, async (req, res) => {
  try {
    const deleted = await Job.findOneAndDelete({ _id: req.params.id, employerId: req.employerId });
    if (!deleted) return res.json({ success: false, message: "Job not found or not allowed" });
    return res.json({ success: true, message: "Job deleted" });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: "Failed to delete job" });
  }
});

// ----------------------------
// DELETE INTERNSHIP
// ----------------------------
router.delete("/internship/:id", employerAuth, async (req, res) => {
  try {
    const deleted = await Internship.findOneAndDelete({ _id: req.params.id, employerId: req.employerId });
    if (!deleted) return res.json({ success: false, message: "Internship not found or not allowed" });
    return res.json({ success: true, message: "Internship deleted" });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: "Failed to delete internship" });
  }
});

// ----------------------------
// PUBLIC — GET ALL JOBS & INTERNSHIPS (unchanged)
// ----------------------------
router.get("/jobs", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json({ success: true, jobs });
  } catch (err) {
    console.log(err);
    res.json({ success: false, message: "Failed to load jobs" });
  }
});

router.get("/internships", async (req, res) => {
  try {
    const internships = await Internship.find().sort({ createdAt: -1 });
    res.json({ success: true, internships });
  } catch (err) {
    console.log(err);
    res.json({ success: false, message: "Failed to load internships" });
  }
});

module.exports = router;
