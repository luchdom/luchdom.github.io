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
  ["/portfolio-standalone.html", "portfolio-standalone.html"],
  ["/design-system/", "src/design-system/index.html"],
  ["/favicon.ico", "favicon.ico"],
  ["/og-image.png", "og-image.png"],
  ["/robots.txt", "robots.txt"],
  ["/sitemap.xml", "sitemap.xml"],
]);
const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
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
  const pathname = (req.url || "/").split("?")[0];
  const asset = /^\/(assets\/portfolio|fonts)\/[\w-]+\.(css|js|pdf|svg|webp|woff2)$/.test(pathname);
  const file = routes.get(pathname) || (asset && pathname.slice(1));
  if (!file) {
    res.writeHead(404).end();
    return;
  }
  try {
    const body = await readFile(fileURLToPath(new URL(file, root)));
    res.writeHead(200, {
      "Content-Type": types[extname(file)],
      "Content-Length": body.length,
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(req.method === "HEAD" ? undefined : body);
  } catch (error) {
    res.writeHead(error.code === "ENOENT" ? 404 : 500).end();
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
