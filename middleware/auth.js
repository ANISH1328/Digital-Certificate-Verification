const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Runs before a route and checks that the person is logged in
async function protect(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) return res.status(401).json({ message: "Please log in first." });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: "Account not found." });

    req.user = user; // later code can now use req.user
    next();
  } catch (err) {
    res.status(401).json({ message: "Your session has expired. Please log in again." });
  }
}

// Allows only certain roles, for example allowRoles("admin")
function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You are not allowed to do this." });
    }
    next();
  };
}

module.exports = { protect, allowRoles };