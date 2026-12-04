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

const sourceHTML = readFileSync(source, "utf8");
// The source lives one level below the two generated pages.
const webHTML = sourceHTML.replace(/\b(src|href)="\.\.\//g, '$1="');

let standaloneHTML = sourceHTML
  .replace(/<link rel="preload"[^>]*>/g, "")
  .replace(/<a\b[^>]*\bdata-web-only\b[^>]*>[\s\S]*?<\/a>/g, "")
  .replace('name="robots" content="index, follow"', 'name="robots" content="noindex, follow"');
standaloneHTML = standaloneHTML.replace(
  /<link rel="stylesheet" href="([^"]+)">/g,
  (_, name) => `<style>${inlineCSS(resolve(dirname(source), name))}</style>`,
);
standaloneHTML = standaloneHTML.replace(
  /<script src="([^"]+)"><\/script>/g,
  (_, name) => `<script>${readFileSync(resolve(dirname(source), name), "utf8")}</script>`,
);
standaloneHTML = standaloneHTML.replace(
  /\b(src|href)="(\.\.\/[^"]+)"/g,
  (_, attr, asset) => `${attr}="${dataURL(resolve(dirname(source), asset))}"`,
);
const options = {
  caseSensitive: true,
  collapseWhitespace: true,
  removeComments: true,
  removeRedundantAttributes: true,
  minifyCSS: true,
  minifyJS: true,
};
const [web, standalone] = await Promise.all([
  minify(webHTML, options),
  minify(standaloneHTML, options),
]);
for (const [name, html] of [
  ["portfolio-standalone.html", standalone],
  ["index.html", web],
]) {
  const destination = resolve(root, name);
  const temporary = destination + "." + process.pid + ".tmp";
  writeFileSync(temporary, html + "\n");
  renameSync(temporary, destination);
  console.log(`Built ${name} (${Math.ceil(Buffer.byteLength(html) / 1024)} KiB).`);
}
