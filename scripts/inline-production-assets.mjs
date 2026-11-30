import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");
const pagePath = join(dist, "index.html");
let html = await readFile(pagePath, "utf8");

const style = html.match(/<link rel="stylesheet" crossorigin href="([^"]+)">/);
const script = html.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/);

if (!style || !script) {
  throw new Error("Expected Vite CSS and JavaScript tags in dist/index.html");
}

const css = await readFile(join(dist, style[1]), "utf8");
const js = await readFile(join(dist, script[1]), "utf8");

const replaceLast = (source, target, replacement) => {
  const index = source.lastIndexOf(target);
  if (index < 0) throw new Error(`Unable to replace ${target}`);
  return source.slice(0, index) + replacement + source.slice(index + target.length);
};

html = replaceLast(html, style[0], `<style>${css}</style>`);
html = replaceLast(html, script[0], `<script type="module">${js}</script>`);

await writeFile(pagePath, html, "utf8");
