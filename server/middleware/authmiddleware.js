const jwt = require("jsonwebtoken");
const user = require("../models/userSchema");

const protect = async (req, res, next) => {
  const authorization = req.headers.authorization;
  const [scheme, token] = typeof authorization === "string"
    ? authorization.trim().split(/\s+/)
    : [];

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: "Server authentication is not configured" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded.id) {
      return res.status(401).json({ message: "Not authorized, invalid token payload" });
    }

    req.user = await user.findById(decoded.id).select("-password");
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized, user not found" });
    }
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  } else {
    return res.status(403).json({ message: "Not authorized as an admin" });
  }
};

module.exports = { protect, admin };

