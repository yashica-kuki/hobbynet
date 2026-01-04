import express from "express";
import { registerUser, loginUser, getHobbies } from "../Controllers/userController.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/hobbies", getHobbies); 

export default router;