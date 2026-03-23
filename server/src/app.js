import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Import Routes
import authRoutes from "./Routes/authRoutes.js"; 
import userRoutes from "./Routes/userRoutes.js";
import dashboardRoutes from "./Routes/dashboardRoutes.js";
import postRoutes from "./Routes/postRoutes.js"; // <--- 1. Import the new Post Routes
import searchRoutes from "./Routes/searchRoutes.js";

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

// Mount both dashboard and post routes under '/api'
app.use("/api", dashboardRoutes); 
app.use("/api", postRoutes);      // <--- 2. Register it here!
app.use("/api", searchRoutes);    // <--- 3. Register the search routes here!


app.use("/auth", authRoutes);

// --- SERVER STARTUP ---
// If this is your main file, you must listen to a port.
// If you import this file into another (like index.js), keep the export.
const PORT = process.env.PORT || 5000;

// Check if this file is the main module (optional, prevents error if testing)
if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

export default app;