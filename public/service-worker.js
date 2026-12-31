/* eslint-disable no-restricted-globals */

// Cleanup worker. The site has no offline mode, and no page registers this file.
//
// From August 2025 to March 2026 the site did register a service worker. Browsers
// that visited then still have it, and it shows them the site as it was that day.
// They keep checking this address for an update, so this file is how they get
// free: it replaces the old worker, deletes the saved copies, removes itself, and
// reloads any open tab from the network.
//
// Keep it here. If the file goes missing, a browser that hasn't been back yet
// stays on the old version.

self.addEventListener('install', () => {
  // Don't wait for old tabs to close
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.map((name) => caches.delete(name)));
      await self.registration.unregister();
      const tabs = await self.clients.matchAll({ type: 'window' });
      // Not awaited: a tab can't finish loading until this worker is done
      tabs.forEach((tab) => tab.navigate(tab.url).catch(() => {}));
    })()
  );
});
