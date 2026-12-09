import jwt from "jsonwebtoken";
import { User } from "../models/user.js";
import { ApiError } from "../errors.js";




export async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) throw new ApiError(401, "Session absente ou expirée : connexion requise.");
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) throw new ApiError(401, "Compte introuvable.");
    req.user = user;
    next();
  } catch (err) {
    if (err instanceof ApiError) return next(err);
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError")
      return next(new ApiError(401, "Session absente ou expirée : connexion requise."));
    next(err);
  }
}

export function requireRole(role) {
  return (req, _res, next) => {
    if (req.user?.role !== role) return next(new ApiError(403, "Accès refusé pour ce rôle."));
    next();
  };
}