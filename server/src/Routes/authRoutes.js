import express from "express";
import { googleLogin } from "../Controllers/authController.js"; // Note the .js

const router = express.Router();

router.post("/google", googleLogin);

export default router; // Use export default for routes