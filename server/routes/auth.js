const express = require("express");
const router = express.Router();
const {
  loginUser,
  registerUser,
  verifyOtp,
  logoutUser,
} = require("../controllers/authController");

// Define your authentication routes here
router.post("/login", loginUser);
router.post("/register", registerUser);
router.post("/verify", verifyOtp);
router.post("/verify-otp", verifyOtp);
router.post("/logout", logoutUser);

module.exports = router;