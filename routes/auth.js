const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();

// POST /api/auth/register  (employers sign up here)
router.post("/register", async (req, res) => {
  try {
    const { companyName, email, website, password } = req.body;

    if (!companyName || !email || !password || password.length < 6) {
      return res.status(400).json({
        message: "Enter a company name, an email, and a password of at least 6 characters.",
      });
    }

    const exists = await User.findOne({ loginId: email.toLowerCase().trim() });
    if (exists) return res.status(400).json({ message: "That email is already registered." });

    const passwordHash = await bcrypt.hash(password, 10); // never store the plain password

    await User.create({
      name: companyName,
      loginId: email,
      passwordHash,
      role: "employer",
      isApproved: false, // the admin must approve first
      companyName,
      website,
    });

    res.status(201).json({ message: "Sign-up received. You can log in once the college approves your account." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong on the server." });
  }
});

// POST /api/auth/login  (admin, student and employer)
router.post("/login", async (req, res) => {
  try {
    const { loginId, password } = req.body;

    const user = await User.findOne({ loginId: (loginId || "").toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
      return res.status(401).json({ message: "The ID or password is wrong." });
    }
    if (!user.isApproved) {
      return res.status(403).json({ message: "Your account is waiting for approval from the college." });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong on the server." });
  }
});

// GET /api/auth/me  (who am I?)
router.get("/me", protect, (req, res) => {
  res.json({ id: req.user._id, name: req.user.name, role: req.user.role });
});

module.exports = router;