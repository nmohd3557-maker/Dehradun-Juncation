export function connectSSE(handlers, onStatus) {
  let es = null, retryTimer = null, attempt = 0, closed = false;
  function open() {
    if (closed) return;
    es = new EventSource('/api/events');
    es.addEventListener('connected', () => {
      attempt = 0;
      onStatus && onStatus(true);
    });
    for (const [evt, fn] of Object.entries(handlers)) {
      es.addEventListener(evt, (e) => {
        try { fn(JSON.parse(e.data)); } catch (err) { console.error('SSE parse error', evt, err); }
      });
    }
    es.onerror = () => {
      onStatus && onStatus(false);
      es.close();
      clearTimeout(retryTimer);
      attempt = Math.min(attempt + 1, 6);
      const delayMs = Math.min(20000, Math.round(1500 * Math.pow(1.6, attempt - 1) + Math.random() * 500));
      retryTimer = setTimeout(open, delayMs);
    };
  }
  const onVis = () => {
    if (document.visibilityState === 'visible' && (!es || es.readyState === 2)) {
      clearTimeout(retryTimer);
      attempt = 0;
      open();
    }
  };
  document.addEventListener('visibilitychange', onVis);
  open();
  return () => {
    closed = true;
    clearTimeout(retryTimer);
    document.removeEventListener('visibilitychange', onVis);
    if (es) es.close();
  };
}
