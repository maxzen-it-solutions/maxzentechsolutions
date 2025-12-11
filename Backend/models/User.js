const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    email: { type: String, required: true, unique: true },

    password: { type: String, required: true },

    role: {
      type: String,
      enum: ["user", "admin", "employer_pending", "employer"], 
      default: "user",
    },

    // Employer fields
    companyName: { type: String, default: "" },
    website: { type: String, default: "" },

    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    country: { type: String, default: "" },
    pincode: { type: String, default: "" },

    education: {
      institution: { type: String, default: "" },
      degree: { type: String, default: "" },
      fieldOfStudy: { type: String, default: "" },
      fromYear: { type: String, default: "" },
      toYear: { type: String, default: "" },
    },

    experience: [
      {
        company: { type: String, default: "" },
        role: { type: String, default: "" },
        start: { type: String, default: "" },
        end: { type: String, default: "" },
        description: { type: String, default: "" },
      },
    ],

    skills: { type: [String], default: [] },

    profileImageUrl: { type: String, default: "" },
    resumeUrl: { type: String, default: "" },

    languages: { type: [String], default: [] },
    hobbies: { type: [String], default: [] },

    certifications: [
      {
        title: { type: String, default: "" },
        issuedBy: { type: String, default: "" },
        year: { type: String, default: "" },
      },
    ],

    projects: [
      {
        title: { type: String, default: "" },
        description: { type: String, default: "" },
        link: { type: String, default: "" },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
