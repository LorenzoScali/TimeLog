if (['http:', 'https:'].includes(location.protocol) && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    notify(tr('offlineError'));
  });
}
