import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

console.log("Firebase project:", process.env.FIREBASE_PROJECT_ID);
console.log("Firebase email:", process.env.FIREBASE_CLIENT_EMAIL);
console.log(
  "Firebase private key exists:",
  !!process.env.FIREBASE_PRIVATE_KEY
);
const app =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
        }),
      });

export const messaging = getMessaging(app);