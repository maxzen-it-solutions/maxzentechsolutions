const express = require("express");
const router = express.Router();
const Course = require("../models/Course");
const jwt = require("jsonwebtoken");

const JWT_SECRET = "secret123";

function employerAuth(req, res, next) {
  const token = (req.headers.authorization || "").split(" ")[1];
  if (!token) return res.json({ success: false, message: "No token" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.employerId = decoded.id;
    next();
  } catch {
    return res.json({ success: false, message: "Invalid token" });
  }
}

// ⭐ CREATE COURSE
router.post("/post-course", employerAuth, async (req, res) => {
  try {
    console.log("REQ BODY:", req.body); // DEBUG LOG

    const course = await Course.create({
      employerId: req.employerId,
      ...req.body, // ⭐ description will be saved here
    });

    return res.json({ success: true, course });
  } catch (err) {
    console.error("POST COURSE ERROR:", err);
    return res.json({ success: false, message: "Failed to add course" });
  }
});

// ⭐ GET ALL COURSES FOR EMPLOYER
router.get("/my-courses", employerAuth, async (req, res) => {
  const courses = await Course.find({ employerId: req.employerId }).lean();
  return res.json({ success: true, courses });
});

// ⭐ GET SINGLE COURSE
router.get("/course/:id", employerAuth, async (req, res) => {
  const course = await Course.findOne({
    _id: req.params.id,
    employerId: req.employerId,
  }).lean();
  return res.json({ success: true, course });
});

// ⭐ UPDATE COURSE
router.put("/course/:id", employerAuth, async (req, res) => {
  try {
    await Course.updateOne(
      { _id: req.params.id, employerId: req.employerId },
      req.body
    );

    return res.json({ success: true, message: "Course updated" });
  } catch {
    return res.json({ success: false, message: "Update failed" });
  }
});

// ⭐ DELETE COURSE
router.delete("/course/:id", employerAuth, async (req, res) => {
  await Course.deleteOne({
    _id: req.params.id,
    employerId: req.employerId,
  });

  return res.json({ success: true, message: "Deleted successfully" });
});

module.exports = router;
