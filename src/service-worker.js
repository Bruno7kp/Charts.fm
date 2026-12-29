import { setCacheNameDetails } from 'workbox-core';
import { precacheAndRoute } from 'workbox-precaching';

setCacheNameDetails({ prefix: 'charts.fm' });

// A versão nova só assume quando todas as abas fecham. Assumir antes apagaria do cache os arquivos que uma aba
// aberta na versão antiga ainda vai pedir ao trocar de página.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// A lista é preenchida no build (vite.config.mjs).
precacheAndRoute(self.__WB_MANIFEST);
