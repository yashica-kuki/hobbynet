import { oauth2Client } from "../config/googleOAuth.js";
import prisma from "../db.js"; // Import your DB
import jwt from "jsonwebtoken"; // To generate login tokens
import bcrypt from "bcrypt"; // To create a dummy password

export const googleLogin = async (req, res) => {
  try {
    const { code } = req.body;

    // 1. Get Tokens from Google
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // 2. Get User Info from Google
    const userRes = await fetch(
      "https://www.googleapis.com/oauth2/v1/userinfo?alt=json",
      { headers: { Authorization: `Bearer ${tokens.access_token}` } }
    );
    const googleData = await userRes.json();
    
    const { email, name, picture } = googleData;

    // 3. CHECK: Does this user exist in our DB?
    let user = await prisma.user.findUnique({
      where: { email },
      include: { hobbies: true }
    });

    // 4. IF USER DOES NOT EXIST -> REGISTER THEM (Create Account)
    if (!user) {
      // Create a random secure password (since they login via Google)
      const randomPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.hash(randomPassword, 10);
      
      // Generate a unique username
      const username = `@${name.split(' ')[0].toLowerCase()}${Math.floor(Math.random() * 10000)}`;

      user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          username,
          avatar: picture,
          // We must assign a default hobby since your schema requires it
          hobbies: {
            connectOrCreate: {
              where: { name: "Explorer" }, // Default hobby for Google users
              create: { name: "Explorer" }
            }
          }
        },
        include: { hobbies: true }
      });
    }

    // 5. Generate JWT Token (Same as your normal login)
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // 6. Send success response
    res.status(200).json({
      message: "Google Login Success",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        avatar: user.avatar
      }
    });

  } catch (error) {
    console.error("Google Auth Error:", error);
    res.status(500).json({ error: "Google authentication failed" });
  }
};