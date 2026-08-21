import type { MessagePayload, Unsubscribe } from "firebase/messaging";

export const FCM_TOKEN_STORAGE_KEY = "firebase-messaging-token";

async function messagingModule() {
  const messagingSdk = await import("firebase/messaging");
  if (!(await messagingSdk.isSupported())) {
    throw new Error("Push notifications are not supported in this browser");
  }

  const { firebaseApp } = await import("@/lib/firebase/client");
  return { messagingSdk, messaging: messagingSdk.getMessaging(firebaseApp) };
}

export async function notificationSupport() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("Notification" in window)) return false;
  const { isSupported } = await import("firebase/messaging");
  return isSupported();
}

export async function requestNotificationToken() {
  if (!(await notificationSupport())) throw new Error("Push notifications are not supported in this browser");

  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Notification permission was not granted");

  const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js", { scope: "/" });
  await navigator.serviceWorker.ready;
  const { messagingSdk, messaging } = await messagingModule();
  const token = await messagingSdk.getToken(messaging, {
    serviceWorkerRegistration: registration,
    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
  });


  console.log("fcm:token",token)
  if (!token) throw new Error("Firebase did not return a messaging token");
  window.localStorage.setItem(FCM_TOKEN_STORAGE_KEY, token);
  return token;
}

export async function listenForForegroundNotifications(
  listener: (payload: MessagePayload) => void,
): Promise<Unsubscribe> {
  const { messagingSdk, messaging } = await messagingModule();
  return messagingSdk.onMessage(messaging, listener);
}
