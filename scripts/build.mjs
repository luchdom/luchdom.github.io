import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { minify } from "html-minifier-terser";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = resolve(root, "src/index.html");
const types = {
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
const encoded = new Map();

function dataURL(file) {
  if (!encoded.has(file)) {
    const type = types[extname(file)];
    if (!type) throw new Error(`Unknown asset type: ${file}`);
    encoded.set(file, `data:${type};base64,${readFileSync(file).toString("base64")}`);
  }
  return encoded.get(file);
}

// Resolve CSS assets against their stylesheet, and HTML assets against the source page.
function inlineCSS(file) {
  return readFileSync(file, "utf8").replace(
    /url\("([^"]+)"\)/g,
    (_, asset) => `url("${dataURL(resolve(dirname(file), asset))}")`,
  );
}

let html = readFileSync(source, "utf8");
html = html.replace(
  /<link rel="stylesheet" href="([^"]+)">/g,
  (_, name) => `<style>${inlineCSS(resolve(dirname(source), name))}</style>`,
);
html = html.replace(
  /<script src="([^"]+)"><\/script>/g,
  (_, name) => `<script>${readFileSync(resolve(dirname(source), name), "utf8")}</script>`,
);
html = html.replace(
  /\b(src|href)="(\.\.\/[^"]+)"/g,
  (_, attr, asset) => `${attr}="${dataURL(resolve(dirname(source), asset))}"`,
);
const output = await minify(html, {
  caseSensitive: true,
  collapseWhitespace: true,
  removeComments: true,
  removeRedundantAttributes: true,
  minifyCSS: true,
  minifyJS: true,
});
const destination = resolve(root, "index.html");
writeFileSync(destination + ".tmp", output + "\n");
renameSync(destination + ".tmp", destination);
console.log(
  `Built index.html with ${encoded.size} embedded assets (${Math.ceil(Buffer.byteLength(output) / 1024)} KiB).`,
);
