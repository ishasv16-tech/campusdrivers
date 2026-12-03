import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const router = Router();

// Sign up
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body || {};

    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Name, email and password are required." });
    }
    if (!email.trim().toLowerCase().endsWith(".edu")) {
      return res.status(400).json({ error: "Use a .edu email." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password needs at least 6 characters." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role });

    res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "Email already registered." });
    if (error.name === "ValidationError") return res.status(400).json({ error: "Check the details you entered." });
    console.log(error);
    res.status(500).json({ error: "Server error." });
  }
});

// Log in
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    const correct = user && (await bcrypt.compare(password, user.passwordHash));
    if (!correct) return res.status(401).json({ error: "Wrong email or password." });

    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Server error." });
  }
});

export default router;
