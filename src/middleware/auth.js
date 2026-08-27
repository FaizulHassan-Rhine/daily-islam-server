import { getFirebaseAdmin, isFirebaseReady } from "../config/firebase.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/asyncHandler.js";

export async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) throw new AppError("Sign in is required.", 401, "UNAUTHENTICATED");

    if (!isFirebaseReady()) {
      throw new AppError("Authentication is not configured on the server.", 503, "AUTH_UNAVAILABLE");
    }

    const decoded = await getFirebaseAdmin().auth().verifyIdToken(token);
    const user = await User.findOne({ firebaseUid: decoded.uid, deletedAt: null });
    if (!user) {
      throw new AppError("Account not found. Please sign in again.", 401, "USER_NOT_FOUND");
    }

    req.firebase = decoded;
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    return next(new AppError("Invalid or expired session.", 401, "INVALID_TOKEN"));
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token || !isFirebaseReady()) return next();
    const decoded = await getFirebaseAdmin().auth().verifyIdToken(token);
    const user = await User.findOne({ firebaseUid: decoded.uid, deletedAt: null });
    req.firebase = decoded;
    req.user = user || null;
    next();
  } catch {
    next();
  }
}
