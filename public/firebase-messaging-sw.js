/* global firebase */
importScripts("https://www.gstatic.com/firebasejs/12.18.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.18.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyD_bmfRLTPfHYx5knFxfEVu0MEXDK56wR8",
  authDomain: "hireflow-7fe02.firebaseapp.com",
  projectId: "hireflow-7fe02",
  storageBucket: "hireflow-7fe02.firebasestorage.app",
  messagingSenderId: "968469328507",
  appId: "1:968469328507:web:35a54c129c4747e511e8de",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  if (payload.notification) return;

  const title = payload.data?.title || "Jobspace update";
  const options = {
    body: payload.data?.body || "You have a new notification.",
    icon: "/favicon.ico",
    data: { link: payload.data?.link || "/candidate" },
  };
  self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = event.notification.data?.link || "/";
  event.waitUntil(clients.openWindow(link));
});
