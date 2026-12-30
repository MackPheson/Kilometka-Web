const prefix = "km-web-" + self.registration.scope + "-",
  cacheName = prefix + "0.2.1-1";
const assets = [
  "./",
  "./index.html",
  "./style.css",
  "./Manrope-OFL.txt",
  "./app.js",
  "./data.js",
  "./backup.js",
  "./ui.js",
  "./app.webmanifest",
  "./manrope500.ttf",
  "./manrope800.ttf",
  "./icon.png",
  "./small.png",
  "./outlander3.png",
  "./outlander_panther.png",
  "./astra.png",
  "./avenir.png",
  "./cx5.png",
  "./covered.png",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches.open(cacheName).then((cache) =>
      cache.addAll(assets.map((path) => {
        const url = new URL(path, self.registration.scope);
        url.searchParams.set("build", "0.2.1-1");
        return new Request(url, { cache: "reload" });
      })),
    ),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  if (
    event.request.method !== "GET" ||
    !event.request.url.startsWith(self.registration.scope)
  )
    return;
  event.respondWith(
    caches
      .open(cacheName)
      .then(
        async (cache) =>
          (await cache.match(event.request, { ignoreSearch: true })) ||
          fetch(event.request),
      ),
  );
});
