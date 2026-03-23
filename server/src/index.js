import express from "express"; // Needed for the express variable if used below
import app from "./app.js"; 
import cors from "cors";
import { initElastic } from "./utils/elasticClient.js";

const PORT = process.env.PORT || 5000;

// 1. Apply CORS to the EXISTING app instance
app.use(cors());

const startServer = async () => {
  try {
    // 2. Initialize Elasticsearch Index
    await initElastic();
    console.log("🚀 Elasticsearch initialized");

    // 3. Start listening
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();