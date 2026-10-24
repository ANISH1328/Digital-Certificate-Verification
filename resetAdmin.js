require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function run() {
  const newPassword = process.argv[2];
  if (!newPassword || newPassword.length < 8) {
    console.log("Usage: node resetAdmin.js NEW_PASSWORD (at least 8 characters)");
    return;
  }

  await mongoose.connect(process.env.MONGO_URI);

  const admin = await User.findOne({ role: "admin" });
  if (!admin) {
    console.log("No admin found. Run: node seed.js");
  } else {
    admin.passwordHash = await bcrypt.hash(newPassword, 10);
    await admin.save();
    console.log("Admin password updated for", admin.loginId);
  }

  await mongoose.disconnect();
}

run();