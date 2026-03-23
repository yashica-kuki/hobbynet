import prisma from "../db.js";
import elasticClient from "./elasticClient.js";
import bcrypt from "bcrypt";

async function seed() {
  console.log("🌱 Starting fresh seed...");

  try {
    const hashedPassword = await bcrypt.hash("password123", 10);

    // 1. Create/Update the User
    const user = await prisma.user.upsert({
      where: { email: "tester@hobbynet.com" },
      update: { password: hashedPassword },
      create: {
        name: "Hobby Tester",
        username: "hobby_tester",
        email: "tester@hobbynet.com",
        password: hashedPassword,
      },
    });

    // 2. Create/Update the Hobby
    // NOTE: Use 'users' because that is the field name in your Hobby model
    const hobby = await prisma.hobby.upsert({
      where: { name: "General Interests" },
      update: {
        users: { connect: { id: user.id } } 
      },
      create: { 
        name: "General Interests",
        users: { connect: { id: user.id } }
      },
    });

    // 3. Create/Update Community
    const community = await prisma.community.upsert({
      where: { name: "The Lounge" },
      update: {},
      create: {
        name: "The Lounge",
        description: "A place for everyone",
        hobbyId: hobby.id,
      },
    });

    console.log("👤 User created and linked to Hobby!");

    // 4. Create one clean post for testing
    const post = await prisma.post.create({
      data: {
        title: "Testing Elasticsearch Integration",
        content: "If you can see this, the search is working perfectly!",
        authorId: user.id,
        communityId: community.id,
      },
    });

    // 5. Index in Elasticsearch
    await elasticClient.index({
      index: "hobby_posts",
      id: post.id.toString(),
      document: {
        title: post.title,
        content: post.content,
        username: user.username,
        createdAt: post.createdAt,
      },
    });

    // 6. FORCE ELASTICSEARCH REFRESH
    // This makes the data searchable instantly
    await elasticClient.indices.refresh({ index: 'hobby_posts' });

    console.log("✅ Seed successful! Login with: tester@hobbynet.com / password123");

  } catch (error) {
    console.error("❌ Seed failed:", error);
  } finally {
    await prisma.$disconnect();
    process.exit();
  }
}

seed();