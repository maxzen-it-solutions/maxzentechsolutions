// backend/routes/courseRoutes.js
const express = require("express");
const Course = require("../models/Course");

const router = express.Router();

// ⭐ PUBLIC — GET ALL COURSES
router.get("/", async (req, res) => {
  const courses = await Course.find().lean();
  res.json({ success: true, courses });
});

// ⭐ PUBLIC — GET SINGLE COURSE
router.get("/:id", async (req, res) => {
  const course = await Course.findById(req.params.id).lean();
  res.json({ success: true, course });
});

module.exports = router;
