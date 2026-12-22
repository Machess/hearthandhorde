const cache = "hearth-0.25.0",
  files = [
    "./","art/wanderer.webp","art/rangerM.webp","art/radiance.webp","art/arsenal.webp","art/skeld.webp","art/yggdrasil.webp","art/workshop.webp","art/implements.webp","art/craftAtlas.webp","art/guardians.webp","art/treeArch.webp","art/sacred.webp","art/districts.webp","art/shopfronts.webp","art/derelict.webp","art/seasons.webp","art/rescueKit.webp","art/town.webp","art/realms.webp","art/brews.webp","art/atlas.webp","art/rifts.webp","art/upgrades.webp","art/larder.webp","art/glass.webp","art/study.webp","art/hearth.webp","art/provisions.webp","art/tavern.webp","art/smithy.webp","art/stead.webp","art/valley.webp","art/pack0.webp","art/pack1.webp","art/pack2.webp","art/pack3.webp","art/warrior.webp","art/ranger.webp","art/wizard.webp","art/priest.webp","art/druid.webp","art/paving.webp","art/icons.webp","art/heroes.webp","art/title.webp","art/foes.webp","art/houses.webp","art/trees.webp","art/grass.webp",
    "index.html",
    "main.js","progression.js", "audio.js",
    "art.js",
    "data.js",
    "style.css",
    "manifest.webmanifest",
    "192.png",
    "512.png",
    "maskable.png",
    "fonts/0.woff2",
    "fonts/1.woff2",
    "fonts/2.woff2",
    "fonts/OFL.txt",
  ];
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(cache)
      .then((c) => c.addAll(files))
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("hearth-") && k !== cache)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
self.onfetch = (e) =>
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
