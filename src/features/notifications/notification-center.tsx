"use client";

import { useEffect, useRef, useState } from "react";
import type { Unsubscribe } from "firebase/messaging";
import {
  listenForForegroundNotifications,
  notificationSupport,
  requestNotificationToken,
} from "./notification-client";

type NotificationItem = { id: string; title: string; body: string; receivedAt: Date };

type ServiceWorkerNotificationMessage = {
  type: "FCM_BACKGROUND_MESSAGE";
  payload?: {
    messageId?: string;
    notification?: { title?: string; body?: string };
    data?: Record<string, string>;
  };
};

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [supported, setSupported] = useState<boolean>();
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [items, setItems] = useState<NotificationItem[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;

    function addNotification(payload: ServiceWorkerNotificationMessage["payload"]) {
      if (!payload) return;
      const title = payload.notification?.title ?? payload.data?.title ?? "New notification";
      const body = payload.notification?.body ?? payload.data?.body ?? "You have a new update.";

      console.log("[FCM] Notification received in browser:", payload);
      setItems((current) => [{
        id: payload.messageId ?? crypto.randomUUID(),
        title,
        body,
        receivedAt: new Date(),
      }, ...current].slice(0, 10));

      if (Notification.permission === "granted" && document.visibilityState === "visible") {
        new Notification(title, { body, icon: "/favicon.ico" });
      }
    }

    function handleServiceWorkerMessage(event: MessageEvent<ServiceWorkerNotificationMessage>) {
      if (event.data?.type !== "FCM_BACKGROUND_MESSAGE") return;
      console.log("[FCM] Message forwarded by service worker:", event.data.payload);
      addNotification(event.data.payload);
    }

    navigator.serviceWorker?.addEventListener("message", handleServiceWorkerMessage);
    notificationSupport().then((value) => {
      setSupported(value);
      if (!value) return;
      setPermission(Notification.permission);
      return listenForForegroundNotifications((payload) => {
        console.log("[FCM] Foreground message:", payload);
        addNotification(payload);
      });
    }).then((stop) => { unsubscribe = stop; }).catch(() => setSupported(false));
    return () => {
      unsubscribe?.();
      navigator.serviceWorker?.removeEventListener("message", handleServiceWorkerMessage);
    };
  }, []);

  useEffect(() => {
    function closeOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, []);

  async function enableNotifications() {
    setLoading(true); setError("");
    try { await requestNotificationToken(); setPermission("granted"); }
    catch (reason) { setPermission(Notification.permission); setError(reason instanceof Error ? reason.message : "Could not enable notifications"); }
    finally { setLoading(false); }
  }

  return <div className="notification-center" ref={panelRef}>
    <button aria-label="Open notifications" className="notification-bell" onClick={() => setOpen((value) => !value)} type="button">
      <span>♢</span>{items.length > 0 && <i>{items.length}</i>}
    </button>
    {open && <section className="notification-popover">
      <header><div><p>Updates</p><h2>Notifications</h2></div>{items.length > 0 && <button onClick={() => setItems([])} type="button">Clear all</button>}</header>
      {supported === false ? <div className="notification-empty"><strong>Notifications unavailable</strong><span>This browser does not support web push.</span></div>
        : permission !== "granted" ? <div className="notification-permission"><div>♢</div><strong>Never miss an update</strong><span>Get interview reminders and application updates instantly.</span><button disabled={loading || permission === "denied"} onClick={() => void enableNotifications()}>{permission === "denied" ? "Blocked in browser settings" : loading ? "Enabling…" : "Enable notifications"}</button>{error && <small>{error}</small>}</div>
        : items.length === 0 ? <div className="notification-empty"><strong>You’re all caught up</strong><span>New updates will appear here.</span></div>
        : <div className="notification-list">{items.map((item) => <article key={item.id}><i /><div><strong>{item.title}</strong><p>{item.body}</p><span>{item.receivedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></div></article>)}</div>}
    </section>}
  </div>;
}
