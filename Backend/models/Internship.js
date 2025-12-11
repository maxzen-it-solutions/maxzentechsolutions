const mongoose = require("mongoose");

const InternshipSchema = new mongoose.Schema(
  {
    employerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: { type: String, required: true },
    company: { type: String, default: "" },
    location: { type: String, default: "" },
    description: { type: String, default: "" },

    skills: [{ type: String }],

    stipend: { type: String, default: "" },
    duration: { type: String, default: "" },

    status: { type: String, default: "Open" },
  },
  { timestamps: true }
);

// 👇 IMPORTANT: Second parameter defines collection name.
module.exports = mongoose.model("Internship", InternshipSchema, "internships");
