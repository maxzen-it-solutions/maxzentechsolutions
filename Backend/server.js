import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";


import Register from "./routes/Register.js";

dotenv.config();

const app = express();

// ==========================
// CONNECT TO MONGODB
// ==========================
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB Connected");

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    process.exit(1);
  }
};

// Call the function to start server and DB
startServer();

// ==========================
// MIDDLEWARES
// ==========================
app.use(express.json());
app.use(cors());


// ==========================
// ROUTES
// ==========================
app.use("/api/auth", Register);
