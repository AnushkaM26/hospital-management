import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { Doctor } from "../models/Doctor.js";

// 🔐 Generate JWT token
function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      doctor_id: user.doctor_id ? user.doctor_id.toString() : null,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// 🟢 REGISTER
export async function register(req, res) {
  try {
    const { email, password, name, role, doctor_id } = req.body;

    // ✅ Validation
    if (!email || !password || !name) {
      return res.status(400).json({
        message: "email, password, and name are required",
      });
    }

    // ✅ Check existing user
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    // 🔐 Hash password
    const hashed = await bcrypt.hash(password, 10);

    // ✅ FIXED ROLE LOGIC
    const userRole = role || "patient";

    let docRef = null;

    // ✅ Only validate doctor_id if role is doctor
    if (userRole === "doctor") {
      if (!doctor_id) {
        return res.status(400).json({
          message: "doctor_id is required for doctor role",
        });
      }

      const doctor = await Doctor.findById(doctor_id);

      if (!doctor) {
        return res.status(400).json({
          message: "Invalid doctor_id",
        });
      }

      docRef = doctor._id;
    }

    // ✅ Create user
    const user = await User.create({
      email: email.toLowerCase().trim(),
      password: hashed,
      name,
      role: userRole,
      doctor_id: docRef,
    });

    // 🔐 Generate token
    const token = signToken(user);

    // ✅ Response
    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        doctor_id: user.doctor_id,
      },
    });
  } catch (e) {
    if (e.name === "ValidationError") {
      return res.status(400).json({
        message: Object.values(e.errors)
          .map((x) => x.message)
          .join(", "),
      });
    }

    res.status(500).json({
      message: e.message || "Registration failed",
    });
  }
}

// 🔵 LOGIN
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    // ✅ Validation
    if (!email || !password) {
      return res.status(400).json({
        message: "email and password are required",
      });
    }

    // 🔍 Find user
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    // ❌ Invalid credentials
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 🔐 Generate token
    const token = signToken(user);

    // ✅ Response
    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        doctor_id: user.doctor_id,
      },
    });
  } catch (e) {
    res.status(500).json({
      message: e.message || "Login failed",
    });
  }
}