require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ role: "admin" });
  if (existing) {
    console.log("Admin already exists:", existing.loginId);
  } else {
    await User.create({
      name: "College Admin",
      loginId: "admin@college.edu",
      passwordHash: await bcrypt.hash("admin123", 10),
      role: "admin",
      isApproved: true,
    });
    console.log("Admin created: admin@college.edu / admin123");
  }

  await mongoose.disconnect();
}

seed();