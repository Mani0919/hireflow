import "dotenv/config";

import "@/server/notifications/notification.worker";
import "@/helpers/outbox"

console.log("Notification worker started");