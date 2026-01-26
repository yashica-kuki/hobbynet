import express from 'express';
import { getComments, addComment } from '../Controllers/commentController.js';

const router = express.Router();

// These match the frontend call: /api/posts/:postId/comments
// We will mount this router at '/api' in the next step.

router.get('/posts/:postId/comments', getComments);
router.post('/posts/:postId/comments', addComment);

export default router;