import { getFirebaseAdmin, isFirebaseReady } from "../config/firebase.js";
import * as authService from "../services/authService.js";
import { AppError, asyncHandler, sendOk } from "../utils/asyncHandler.js";

export const sync = asyncHandler(async (req, res) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new AppError("Sign in is required.", 401, "UNAUTHENTICATED");
  if (!isFirebaseReady()) {
    throw new AppError("Authentication is not configured on the server.", 503, "AUTH_UNAVAILABLE");
  }
  const decoded = await getFirebaseAdmin().auth().verifyIdToken(token);
  const user = await authService.syncFirebaseUser(decoded);
  sendOk(res, { user });
});

export const me = asyncHandler(async (req, res) => {
  sendOk(res, { user: authService.publicUser(req.user) });
});
