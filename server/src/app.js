import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Import Routes
import authRoutes from "./Routes/authRoutes.js"; // Note the .js
import userRoutes from "./Routes/userRoutes.js";
import dashboardRoutes from "./Routes/dashboardRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Root route
app.get("/", (req, res) => {
  res.send("PERN + Prisma server with routes 🚀");
});

// Use Routes
app.use("/users", userRoutes);
app.use("/api", dashboardRoutes);
app.use("/auth", authRoutes);

export default app; // Use export default