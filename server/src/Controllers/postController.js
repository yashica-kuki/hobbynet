import elasticClient from '../utils/elasticClient.js';

export const createPost = async (req, res) => {
  // 1. Save to your SQL/NoSQL Database first...
  const newPost = await MyDatabase.save(req.body); 

  // 2. Send to Elasticsearch so it's searchable immediately
  try {
    await elasticClient.index({
      index: 'hobby_posts',
      id: newPost.id.toString(), // Keep IDs matching
      body: {
        title: newPost.title,
        content: newPost.content,
        username: req.user.name,
        createdAt: new Date()
      }
    });
  } catch (err) {
    console.error("Elasticsearch Sync Failed:", err);
  }

  res.status(201).json(newPost);
};