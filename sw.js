/* 건강 길잡이 키오스크: 푸시 알림을 받아 화면에 띄우는 서비스 워커 */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let p = {};
  try { p = e.data ? e.data.json() : {}; } catch (x) { p = {}; }
  const n = p.notification || {};
  const d = p.data || {};
  const title = n.title || d.title || "건강 길잡이";
  const body = n.body || d.body || "새 요청이 있어요.";
  const tag = d.tag || "req-" + Date.now();
  e.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      renotify: true,
      icon: "icon-192.png",
      badge: "icon-192.png",
      requireInteraction: tag === "sos",
      data: { link: d.link || self.registration.scope }
    })
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || self.registration.scope;
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
      for (const c of cs) {
        if (c.url.startsWith(self.registration.scope) && "focus" in c) return c.focus();
      }
      return self.clients.openWindow(link);
    })
  );
});
