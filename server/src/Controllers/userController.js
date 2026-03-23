import prisma from "../db.js"; 
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// 1. Get list of hobbies (For the autocomplete dropdown)
export const getHobbies = async (req, res) => {
  try {
    const hobbies = await prisma.hobby.findMany({
      select: { name: true }
    });
    res.json(hobbies);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch hobbies" });
  }
};

// 2. Register User (SIMPLIFIED - No Hobby Required yet)
export const registerUser = async (req, res) => {
  try {
    // Removed hobbyName from here
    const { name, email, password } = req.body; 

    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        username: `@${name.split(' ')[0].toLowerCase()}${Math.floor(Math.random() * 1000)}`,
        avatar: "JD",
        // Hobbies section removed. We do this in onboarding now.
      }
    });

    // Create Token immediately so they are logged in
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || "your_secret_key",
      { expiresIn: "1h" }
    );

    res.status(201).json({ 
        message: "User registered successfully", 
        token, 
        user 
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// 3. Login User (UPDATED to return Hobbies)
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // UPDATED: Include hobbies so frontend knows if they need onboarding
    const user = await prisma.user.findUnique({ 
        where: { email },
        include: { hobbies: true } 
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || "your_secret_key",
      { expiresIn: "1h" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        hobbies: user.hobbies // <--- Important for your redirect logic
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// 4. Complete Onboarding (NEW FUNCTION)
export const completeOnboarding = async (req, res) => {
    const { userId, hobbyName } = req.body;
  
    if (!hobbyName) {
      return res.status(400).json({ error: "Hobby is required" });
    }
  
    try {
      const updatedUser = await prisma.user.update({
        where: { id: parseInt(userId) },
        data: {
          hobbies: {
            connectOrCreate: {
              where: { name: hobbyName },
              create: { name: hobbyName }
            }
          }
        },
        include: {
          hobbies: true // Return updated hobbies
        }
      });
  
      res.json({ message: "Profile updated", user: updatedUser });
    } catch (error) {
      console.error("Onboarding Error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  };

// 5. Update User Profile
export const updateUserProfile = async (req, res) => {
  const { userId, name, bio, location, website } = req.body;

  try {
    const updatedUser = await prisma.user.update({
      where: { id: parseInt(userId) },
      data: { 
        name, 
        bio, 
        location, 
        website 
      },
    });
    res.json(updatedUser);
  } catch (error) {
    console.error("Update failed:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
};