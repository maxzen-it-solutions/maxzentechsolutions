import express from "express";
import User from "../models/register.js";
import bcrypt from "bcryptjs";

const router = express.Router();

// ======================
// REGISTER USER
// ======================
router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // ----------------------
    // Basic input validation
    // ----------------------
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // ----------------------
    // Check if user exists
    // ----------------------
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // ----------------------
    // Hash password
    // ----------------------
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // ----------------------
    // Create user
    // ----------------------
    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export default router;
