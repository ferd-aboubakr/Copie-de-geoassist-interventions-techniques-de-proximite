import { Router } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/user.js";
import { ApiError } from "../errors.js";
import { requireAuth } from "../middleware/auth.js";


const router = Router();

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) throw new ApiError(400, "Email et mot de passe requis.");
    const user = await User.findOne({
      email: String(email).toLowerCase().trim(),
    }).select("+passwordHash");
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, "Identifiants invalides.");
    }
    const token = jwt.sign(
      { sub: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "24h" }
    );
    res.json({
      token,
      user: {
        id: user._id, name: user.name, email: user.email, role: user.role,
        isAvailable: user.isAvailable, locationUpdatedAt: user.locationUpdatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, (req, res) => {
  const u = req.user;
  res.json({
    id: u._id, name: u.name, email: u.email, role: u.role,
    isAvailable: u.isAvailable, location: u.location,
    locationUpdatedAt: u.locationUpdatedAt,
  });
});

export const authRouter = router;