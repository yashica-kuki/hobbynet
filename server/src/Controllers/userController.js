import prisma from "../db.js"; // Ensure db.js uses export default
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// 1. Get list of hobbies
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

// 2. Register User
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, hobbyName } = req.body; 

    if (!name || !email || !password || !hobbyName) {
      return res.status(400).json({ error: "All fields including hobby are required" });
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
        hobbies: {
          connectOrCreate: {
            where: { name: hobbyName },
            create: { name: hobbyName },
          },
        },
      },
      include: {
        hobbies: true 
      }
    });

    res.status(201).json({ message: "User registered successfully", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// 3. Login User
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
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
        avatar: user.avatar
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};