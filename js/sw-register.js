(function () {
  'use strict';

  function markOfflineReady() {
    const badge = document.getElementById('offlineReadyBadge');
    if (badge) {
      badge.classList.remove('hidden');
      badge.setAttribute('data-offline-ready', 'true');
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;

    if (navigator.serviceWorker.controller) {
      markOfflineReady();
    }

    navigator.serviceWorker.register('./sw.js', { scope: './' })
      .then(registration => {
        if (registration.active) {
          markOfflineReady();
        }

        const watchWorker = worker => {
          if (!worker) return;
          if (worker.state === 'activated') {
            markOfflineReady();
          }
          worker.addEventListener('statechange', () => {
            if (worker.state === 'activated') {
              markOfflineReady();
            }
          });
        };

        watchWorker(registration.installing);
        watchWorker(registration.waiting);

        registration.addEventListener('updatefound', () => {
          watchWorker(registration.installing);
        });

        return navigator.serviceWorker.ready;
      })
      .then(() => {
        markOfflineReady();
      })
      .catch(() => {
        // Service workers require HTTP(S) or localhost; keep badge hidden if unavailable
      });
  }

  if (document.readyState === 'complete') {
    registerServiceWorker();
  } else {
    window.addEventListener('load', registerServiceWorker, { once: true });
  }
})();
