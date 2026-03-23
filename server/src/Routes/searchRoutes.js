import express from "express";
import { handleSearch } from "../Controllers/searchController.js";

const router = express.Router();

// This will be accessible at GET /api/search?query=...
router.get("/search", handleSearch);

export default router;