import prisma from "../db.js";

// 1. Get Comments for a specific post
export const getComments = async (req, res) => {
  const { postId } = req.params;
  try {
    const comments = await prisma.comment.findMany({
      where: { postId: parseInt(postId) },
      include: {
        author: {
          select: { name: true, avatar: true, username: true }
        }
      },
      orderBy: { createdAt: 'desc' } // Newest first
    });
    res.json(comments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch comments" });
  }
};

// 2. Add a new Comment
export const addComment = async (req, res) => {
  const { postId } = req.params;
  const { userId, content } = req.body;

  try {
    const comment = await prisma.comment.create({
      data: {
        content,
        postId: parseInt(postId),
        authorId: parseInt(userId)
      },
      include: {
        author: {
          select: { name: true, avatar: true, username: true }
        }
      }
    });
    
    res.json(comment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to add comment" });
  }
};