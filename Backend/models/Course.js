// backend/models/Course.js
const mongoose = require("mongoose");

const CourseSchema = new mongoose.Schema(
  {
    employerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    title: { type: String, required: true },
    mode: { type: String, enum: ["Online", "Offline"], default: "Online" },
    duration: { type: String, required: true },
    price: { type: String, required: true },
    videos: { type: String, default: "0" },

    // ⭐ FIXED FIELD
    description: { type: String, default: "" },

    status: { type: String, default: "Active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", CourseSchema);
