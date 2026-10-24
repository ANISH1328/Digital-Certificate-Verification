const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },

    // What the person types to log in:
    // email for admin and employer, enrollment number for student
    loginId: { type: String, required: true, unique: true, trim: true, lowercase: true },

    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "student", "employer"], required: true },

    // Employers must be approved by the admin before they can log in
    isApproved: { type: Boolean, default: false },

    // Students only
    enrollmentNo: { type: String, trim: true },
    department: { type: String, trim: true },

    // Employers only
    companyName: { type: String, trim: true },
    website: { type: String, trim: true },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("User", userSchema);