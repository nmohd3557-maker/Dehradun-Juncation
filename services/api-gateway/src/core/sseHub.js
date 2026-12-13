class SSEHub {
  constructor() {
    this.clients = new Set();
    this.heartbeat = setInterval(() => {
      for (const res of this.clients) {
        try { res.write(': heartbeat\n\n'); } catch { this.clients.delete(res); }
      }
    }, 20000);
  }

  subscribe(req, res) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, time: Date.now(), clients: this.clients.size + 1 })}\n\n`);
    this.clients.add(res);
    req.on('close', () => this.clients.delete(res));
  }

  broadcast(event, payload) {
    if (this.clients.size === 0) return;
    const msg = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const res of this.clients) {
      try { res.write(msg); } catch { this.clients.delete(res); }
    }
  }

  count() { return this.clients.size; }

  close() {
    clearInterval(this.heartbeat);
    for (const res of this.clients) { try { res.end(); } catch {} }
    this.clients.clear();
  }
}

module.exports = { SSEHub };
