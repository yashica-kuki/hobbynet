import express from "express";
import { registerUser, loginUser, getHobbies, completeOnboarding, updateUserProfile} from "../Controllers/userController.js";
import { getComments, addComment } from '../Controllers/commentController.js';

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/hobbies", getHobbies); 
router.put('/onboarding', completeOnboarding);
router.put('/profile/update', updateUserProfile);
router.get('/api/posts/:postId/comments', getComments);
router.post('/api/posts/:postId/comments', addComment);

export default router;