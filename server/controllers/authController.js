const user = require("../models/userSchema");
const otpModel = require("../models/otpSchema");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sendOtpEmail } = require("../utils/email");

const generateToken = (id, role) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be configured");
  }

  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const normalizeEmail = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const issueVerificationOtp = async (email) => {
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  await otpModel.deleteMany({ email, action: "accountVerification" });
  await otpModel.create({ email, otp, action: "accountVerification" });

  await sendOtpEmail(email, otp, "accountVerification");
};

const registerUser = async (req, res) => {
  try {
    const rawName = req.body.username || req.body.name;
    const username = typeof rawName === "string" ? rawName.trim() : "";
    const email = normalizeEmail(req.body.email);
    const password = req.body.password;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "Username, email, and password are required" });
    }

    const existingByEmail = await user.findOne({ email });
    if (existingByEmail && existingByEmail.isVerified) {
      return res.status(400).json({ message: "User already exists" });
    }

    const existingByUsername = await user.findOne({ username });
    if (
      existingByUsername &&
      (!existingByEmail || existingByUsername._id.toString() !== existingByEmail._id.toString())
    ) {
      return res.status(400).json({ message: "Username is already taken" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    let registeredUser = existingByEmail;
    if (registeredUser) {
      registeredUser.username = username;
      registeredUser.password = hashedPassword;
      await registeredUser.save();
    } else {
      registeredUser = await user.create({
        username,
        email,
        password: hashedPassword,
        role: "user",
        isVerified: false,
      });
    }

    try {
      await issueVerificationOtp(email);
    } catch (emailError) {
      console.error("OTP Email Error:", emailError.message);
      return res.status(502).json({
        message: "User registered, but the OTP email could not be sent",
      });
    }

    return res.status(201).json({
      message: "User registered successfully. OTP sent to email.",
      email: registeredUser.email,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = req.body.password;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const existingUser = await user.findOne({ email });
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isPasswordValid = await bcrypt.compare(password, existingUser.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid password" });
    }

    if (!existingUser.isVerified && existingUser.role === "user") {
      try {
        await issueVerificationOtp(email);
      } catch (emailError) {
        console.error("OTP Email Error:", emailError.message);
        return res.status(502).json({
          message: "Account not verified, and the OTP email could not be sent",
        });
      }
      return res.status(403).json({
        message: "Account not verified. OTP sent to email.",
        needsVerification: true,
      });
    }

    return res.status(200).json({
      message: "User logged in successfully",
      id: existingUser._id,
      name: existingUser.username,
      email: existingUser.email,
      role: existingUser.role,
      token: generateToken(existingUser._id, existingUser.role),
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const otp = req.body.otp !== undefined ? String(req.body.otp).trim() : "";
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const existingOtp = await otpModel.findOne({
      email,
      otp,
      action: "accountVerification",
    });
    if (!existingOtp) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    const verifiedUser = await user.findOneAndUpdate(
      { email },
      { isVerified: true },
      { new: true }
    );
    if (!verifiedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    await otpModel.deleteMany({ email, action: "accountVerification" });
    return res.status(200).json({
      message: "Account verified successfully",
      id: verifiedUser._id,
      name: verifiedUser.username,
      email: verifiedUser.email,
      role: verifiedUser.role,
      token: generateToken(verifiedUser._id, verifiedUser.role),
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const logoutUser = async (req, res) => {
  return res.status(200).json({ message: "Logout successful" });
};

module.exports = { registerUser, loginUser, verifyOtp, logoutUser };
