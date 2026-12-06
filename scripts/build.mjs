import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { minify } from "html-minifier-terser";

const root = fileURLToPath(new URL("../", import.meta.url));
const sourceURL = new URL("../src/index.html", import.meta.url);
const source = fileURLToPath(sourceURL);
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

function rewriteLocalAssets(markup, urlFor) {
  return markup
    .replace(/\b(src|href|data)="(\.\.\/[^"]+)"/g, (_, attr, path) => `${attr}="${urlFor(path)}"`)
    .replace(/\bsrcset="([^"]+)"/g, (_, candidates) => {
      const urls = candidates.replace(/(^|,\s*)(\.\.\/[^\s,]+)/g, (_, prefix, path) => prefix + urlFor(path));
      return `srcset="${urls}"`;
    });
}

const sourceHTML = readFileSync(source, "utf8");
// The source lives one level below the two generated pages.
const webHTML = rewriteLocalAssets(sourceHTML, path => path.slice(3));

let standaloneHTML = sourceHTML
  .replace(/<link rel="preload"[^>]*>/g, "")
  .replace('href="../assets/portfolio/Lucas_Domingues_Resume.pdf"', 'href="#resume-document"')
  .replace(/\bhref="\/(?!\/)/g, 'href="https://luchdom.com/')
  .replace("</body>", () => readFileSync(resolve(root, "src/pages/offline-resume.html"), "utf8") + "\n</body>")
  .replace('name="robots" content="index, follow"', 'name="robots" content="noindex, follow"');
standaloneHTML = standaloneHTML.replace(
  /<link rel="stylesheet" href="([^"]+)">/g,
  (_, name) => `<style>${inlineCSS(resolve(dirname(source), name))}</style>`,
);
standaloneHTML = standaloneHTML.replace(
  /<script src="([^"]+)"><\/script>/g,
  (_, name) => `<script>${readFileSync(resolve(dirname(source), name), "utf8")}</script>`,
);
standaloneHTML = rewriteLocalAssets(
  standaloneHTML,
  asset => dataURL(fileURLToPath(new URL(asset, sourceURL))),
);
const options = {
  caseSensitive: true,
  collapseWhitespace: true,
  removeComments: true,
  removeRedundantAttributes: true,
  minifyCSS: true,
  minifyJS: true,
};
const pageDetails = [
  ["about", "About", "Lucas Domingues on payments at Playlist, investments at Nubank, and the software he builds in São Paulo."],
  ["contact", "Contact", "Contact Lucas Domingues by email or LinkedIn about engineering work, collaborations, or a public project."],
  ["privacy", "Privacy", "How this portfolio is hosted, how its links work, and what happens when you contact Lucas Domingues."],
  ["404", "Page not found", "Find the portfolio, engineering case studies, contact details, or a text guide to the site."],
];
const layout = readFileSync(resolve(root, "src/pages/layout.html"), "utf8");
const pages = [["index.html", webHTML], ["portfolio-standalone.html", standaloneHTML]];
for (const [slug, title, description] of pageDetails) {
  const missing = slug === "404";
  const path = "/" + slug + "/";
  const discovery = missing
    ? '<meta name="robots" content="noindex, follow"><link rel="alternate" type="text/markdown" href="/404.md" title="Page not found in Markdown">'
    : '<link rel="canonical" href="https://luchdom.com' + path + '">';
  const content = readFileSync(resolve(root, "src/pages", slug + ".html"), "utf8");
  const fields = { title, description, discovery, content };
  const html = layout
    .replace('<a href="' + path + '">', '<a href="' + path + '" aria-current="page">')
    .replace(/\{\{(\w+)\}\}/g, (_, key) => fields[key]);
  pages.push([missing ? "404.html" : slug + "/index.html", html]);
}
const outputs = await Promise.all(pages.map(async ([name, markup]) => [name, await minify(markup, options)]));
for (const [name, html] of outputs) {
  const destination = resolve(root, name);
  mkdirSync(dirname(destination), { recursive: true });
  const temporary = destination + "." + process.pid + ".tmp";
  writeFileSync(temporary, html + "\n");
  renameSync(temporary, destination);
  console.log(`Built ${name} (${Math.ceil(Buffer.byteLength(html) / 1024)} KiB).`);
}
