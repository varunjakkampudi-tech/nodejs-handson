// 14 — Security Basics: headers, input sanitization, and a simple rate limiter.
// Run: node topics/14-security-basics.js, then curl http://localhost:4003 repeatedly

const http = require("http");

function securityHeaders(res) {
  // What helmet.js sets for you in Express — doing it manually here to show what it means
  res.setHeader("X-Content-Type-Options", "nosniff");   // stop MIME-sniffing attacks
  res.setHeader("X-Frame-Options", "DENY");              // stop clickjacking via iframes
  res.setHeader("Strict-Transport-Security", "max-age=63072000"); // force HTTPS
  res.setHeader("Content-Security-Policy", "default-src 'self'"); // mitigate XSS
}

// Naive fixed-window rate limiter: N requests per IP per window
const hits = new Map();
function rateLimited(ip, max = 5, windowMs = 10000) {
  const now = Date.now();
  const entry = hits.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) { entry.count = 0; entry.resetAt = now + windowMs; }
  entry.count++;
  hits.set(ip, entry);
  return entry.count > max;
}

function sanitize(input) {
  // Never trust input — escape HTML-significant characters before rendering anywhere
  return String(input).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const server = http.createServer((req, res) => {
  securityHeaders(res);
  const ip = req.socket.remoteAddress;
  if (rateLimited(ip)) {
    res.writeHead(429, { "Content-Type": "text/plain" });
    return res.end("Too many requests — slow down.");
  }
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end(`OK. Try: /?name=<script>alert(1)</script> — sanitized: ${sanitize("<script>alert(1)</script>")}`);
});

server.listen(4003, () => console.log("Security demo server on http://localhost:4003 (5 req / 10s per IP)"));
