const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

require("dotenv").config();

const categoryRoute = require("./src/routes/category-route");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/v1/category", categoryRoute);

// Test Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Server is running successfully!",
  });
});

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI is missing in .env file");
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
  });

// MongoDB Events
mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB connection error:", err);
});

mongoose.connection.once("open", () => {
  console.log("✅ MongoDB connection opened");
});

// Start Server
const PORT = process.env.PORT || 6000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});