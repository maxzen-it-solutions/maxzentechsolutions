// backend/models/Job.js
const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema(
  {
    employerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: { type: String, required: true },
    company: { type: String, default: "" },
    location: { type: String, default: "" },
    description: { type: String, default: "" },

    skills: { type: [String], default: [] },

    // JOB ONLY
    salary: { type: String, default: "" },

    status: { type: String, default: "Open" }
  },
  { timestamps: true }
);

// ⭐ Store inside "jobs" collection only
module.exports = mongoose.model("Job", JobSchema, "jobs");

