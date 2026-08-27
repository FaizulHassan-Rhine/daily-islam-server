import admin from "firebase-admin";
import { env } from "./env.js";

let initialized = false;

export function getFirebaseAdmin() {
  if (initialized) return admin;

  if (admin.apps.length) {
    initialized = true;
    return admin;
  }

  if (env.firebaseProjectId && env.firebaseClientEmail && env.firebasePrivateKey) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.firebaseProjectId,
        clientEmail: env.firebaseClientEmail,
        privateKey: env.firebasePrivateKey,
      }),
    });
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  } else if (!env.isProd) {
    console.warn(
      "[firebase] Admin credentials are not configured. Protected routes will reject tokens until you add them to server/.env."
    );
  } else {
    throw new Error("Firebase Admin credentials are required in production.");
  }

  initialized = true;
  return admin;
}

export function isFirebaseReady() {
  getFirebaseAdmin();
  return admin.apps.length > 0;
}
