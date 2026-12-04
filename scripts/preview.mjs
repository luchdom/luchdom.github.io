import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { extname } from "node:path";
import { networkInterfaces } from "node:os";

const root = new URL("../", import.meta.url);
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "0.0.0.0";
const routes = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/404.html", "404.html"],
  ["/404.md", "404.md"],
  ["/index.md", "index.md"],
  ["/llms.txt", "llms.txt"],
  ["/portfolio-standalone.html", "portfolio-standalone.html"],
  ["/design-system/", "src/design-system/index.html"],
  ["/favicon.ico", "favicon.ico"],
  ["/og-image.png", "og-image.png"],
  ["/robots.txt", "robots.txt"],
  ["/sitemap.xml", "sitemap.xml"],
]);
for (const page of ["about", "contact", "privacy"]) {
  routes.set(`/${page}/`, `${page}/index.html`);
  routes.set(`/${page}/index.html`, `${page}/index.html`);
}
const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

const server = createServer(async (req, res) => {
  if (!["GET", "HEAD"].includes(req.method)) {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  const requested = req.url || "/";
  const pathname = requested.split("?")[0];
  if (!routes.has(pathname) && routes.has(pathname + "/")) {
    res.writeHead(301, { Location: pathname + "/" + requested.slice(pathname.length) }).end();
    return;
  }
  const asset = /^\/(assets\/portfolio|fonts)\/[\w-]+\.(css|js|pdf|svg|webp|woff2)$/.test(pathname);
  const file = routes.get(pathname) || (asset && pathname.slice(1));
  try {
    let status = file ? 200 : 404;
    let served = file || "404.html";
    let body;
    try {
      body = await readFile(fileURLToPath(new URL(served, root)));
    } catch (error) {
      if (error.code !== "ENOENT" || !file) throw error;
      status = 404;
      served = "404.html";
      body = await readFile(fileURLToPath(new URL(served, root)));
    }
    res.writeHead(status, {
      "Content-Type": types[extname(served)],
      "Content-Length": body.length,
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(req.method === "HEAD" ? undefined : body);
  } catch {
    res.writeHead(500).end();
  }
});
server.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  if (host !== "0.0.0.0") {
    console.log(`http://${host}:${port}/`);
    return;
  }
  console.log(`http://localhost:${port}/`);
  for (const nic of Object.values(networkInterfaces()).flat()) {
    if (!nic.internal && nic.family === "IPv4") console.log(`http://${nic.address}:${port}/`);
  }
});
