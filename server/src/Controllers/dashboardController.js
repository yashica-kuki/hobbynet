import prisma from "../db.js";

// --- GET DASHBOARD DATA ---
export const getDashboardData = async (req, res) => {
  const userId = parseInt(req.params.userId);

  try {
    // 1. Fetch User with MEMBERSHIPS (Matches your new Schema)
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        memberships: {
          include: { community: true } // Get the community info via the membership table
        },
        hobbies: true,
        _count: { select: { posts: true, followedBy: true } }
      }
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    // 2. Extract Community IDs (from memberships)
    const communityIds = user.memberships.map(m => m.communityId);
    const hobbyIds = user.hobbies.map(h => h.id);

    // 3. Fetch Posts (Filter deleted & include images)
    const posts = await prisma.post.findMany({
      where: { 
        communityId: { in: communityIds },
        deletedAt: null // Only active posts
      },
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { name: true, avatar: true } },
        community: { select: { name: true, colorHex: true, iconName: true } },
        _count: { select: { likes: true, comments: true } },
        likes: { where: { userId: userId } }
      }
    });

    // 4. Suggested Communities
    // 4. Suggested Communities
    let suggestedCommunities = [];

    // First try: Suggest based on user hobbies
    if (hobbyIds.length > 0) {
        suggestedCommunities = await prisma.community.findMany({
            where: {
                hobbyId: { in: hobbyIds },
                id: { notIn: communityIds }
            },
            take: 5
        });
    }

    // Fallback: If user has no hobbies (or no matches), show ANY communities they haven't joined
    if (suggestedCommunities.length === 0) {
        suggestedCommunities = await prisma.community.findMany({
            where: {
                id: { notIn: communityIds }
            },
            take: 5
        });
    }

    // 5. Trending Communities
    // Note: We count 'members' because that's the name of the relation in your Community model
    const trendingCommunities = await prisma.community.findMany({
      orderBy: { members: { _count: 'desc' } }, 
      take: 3,
      select: { name: true, _count: { select: { members: true, posts: true } } }
    });

    // 6. Send Response
    res.json({
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        avatar: user.avatar || "JD",
        bio: user.bio,
        location: user.location,
        stats: {
          communities: user.memberships.length,
          posts: user._count.posts,
          followers: user._count.followedBy
        }
      },
      // IMPORTANT: Map the membership back to just the community object for the frontend
      myCommunities: user.memberships.map(m => m.community), 
      feed: posts.map(p => ({
        id: p.id,
        author: p.author.name,
        avatar: p.author.avatar || "U",
        community: p.community.name,
        communityColor: p.community.colorHex || "#ccc",
        icon: p.community.iconName || "Hash",
        time: new Date(p.createdAt).toLocaleDateString(),
        title: p.title,
        content: p.content,
        imageUrl: p.imageUrl,
        likes: p._count.likes,
        comments: p._count.comments,
        isLiked: p.likes.length > 0
      })),
      trending: trendingCommunities.map(t => ({ name: t.name, count: t._count.posts })),
      discover: suggestedCommunities
    });

  } catch (error) {
    console.error("Dashboard Error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// --- CREATE POST ---
export const createPost = async (req, res) => {
  try {
    const { title, content, communityId, userId, imageUrl } = req.body; 
    
    await prisma.post.create({
      data: {
        title, 
        content,
        imageUrl, 
        authorId: parseInt(userId),
        communityId: parseInt(communityId)
      }
    });
    res.json({ message: "Post created" });
  } catch (error) {
    console.error("Create Post Error:", error);
    res.status(500).json({ error: "Failed to create post" });
  }
};

// --- JOIN COMMUNITY (The part that saves to DB) ---
export const joinCommunity = async (req, res) => {
    try {
        const { userId, communityId } = req.body;
        
        // 1. Check if user is already a member
        const existingMembership = await prisma.membership.findUnique({
            where: {
                userId_communityId: {
                    userId: parseInt(userId),
                    communityId: parseInt(communityId)
                }
            }
        });

        if (existingMembership) {
            return res.status(400).json({ error: "You are already a member!" });
        }

        // 2. Create the Membership Entry in the Database
        await prisma.membership.create({
            data: {
                userId: parseInt(userId),
                communityId: parseInt(communityId),
                role: 'MEMBER'
            }
        });

        res.json({ success: true, message: "Joined successfully" });

    } catch (error) {
        console.error("Join Error:", error);
        res.status(500).json({ error: "Failed to join community" });
    }
}

// --- TOGGLE LIKE ---
export const toggleLike = async (req, res) => {
  try {
    const { userId, postId } = req.body;
    
    const existingLike = await prisma.like.findUnique({
      where: {
        postId_userId: {
          postId: parseInt(postId),
          userId: parseInt(userId)
        }
      }
    });

    if (existingLike) {
      await prisma.like.delete({
        where: { id: existingLike.id }
      });
      res.json({ liked: false });
    } else {
      await prisma.like.create({
        data: {
          postId: parseInt(postId),
          userId: parseInt(userId)
        }
      });

      // Notification Logic
      const post = await prisma.post.findUnique({ where: { id: parseInt(postId) } });
      if (post && post.authorId !== parseInt(userId)) {
          await prisma.notification.create({
              data: {
                  type: 'LIKE',
                  message: 'liked your post',
                  userId: post.authorId,
                  senderId: parseInt(userId),
                  postId: parseInt(postId)
              }
          });
      }
      
      res.json({ liked: true });
    }
  } catch (error) {
    console.error("Like Error:", error);
    res.status(500).json({ error: "Failed to toggle like" });
  }
};