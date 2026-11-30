import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";

const dist = join(process.cwd(), "dist");
const pagePath = join(dist, "index.html");
const chunkDirectory = join(dist, "askwise-chunks");
const maxChunkSize = 2 * 1024;
let html = await readFile(pagePath, "utf8");

const style = html.match(/<link rel="stylesheet" crossorigin href="([^"]+)">/);
const script = html.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/);

if (!style || !script) {
  throw new Error("Expected Vite CSS and JavaScript tags in dist/index.html");
}

await mkdir(chunkDirectory, { recursive: true });

const writeChunks = async (assetPath, extension) => {
  const content = await readFile(join(dist, assetPath));
  const prefix = basename(assetPath).replace(/[^a-zA-Z0-9._-]/g, "-");
  const urls = [];

  for (let offset = 0, index = 0; offset < content.length; offset += maxChunkSize, index += 1) {
    const filename = `${prefix}.${index}.${extension}`;
    await writeFile(join(chunkDirectory, filename), content.subarray(offset, offset + maxChunkSize));
    urls.push(`/askwise-chunks/${filename}`);
  }

  return urls;
};

const [cssUrls, jsUrls] = await Promise.all([
  writeChunks(style[1], "csspart"),
  writeChunks(script[1], "jspart"),
]);

const loader = `<script>
  (() => {
    const cssChunks = ${JSON.stringify(cssUrls)};
    const jsChunks = ${JSON.stringify(jsUrls)};
    const root = document.getElementById("root");
    const fail = (error) => {
      root.innerHTML = "<main style='min-height:100vh;padding:48px 24px;background:#252638;color:#fff;font:16px system-ui'><h1>Askwise не загрузился</h1><p>Повторите загрузку страницы.</p></main>";
      console.error("Askwise asset loader failed", error);
    };
    const getBytes = async (url) => {
      const response = await fetch(url, { cache: "force-cache" });
      if (!response.ok) throw new Error(url + ": " + response.status);
      return new Uint8Array(await response.arrayBuffer());
    };
    const join = (parts) => {
      const length = parts.reduce((total, part) => total + part.length, 0);
      const output = new Uint8Array(length);
      let offset = 0;
      for (const part of parts) { output.set(part, offset); offset += part.length; }
      return output;
    };
    const loadSequentially = async (urls) => {
      const parts = [];
      for (const url of urls) parts.push(await getBytes(url));
      return parts;
    };
    Promise.all([loadSequentially(cssChunks), loadSequentially(jsChunks)])
      .then(([css, js]) => {
        const style = document.createElement("style");
        style.textContent = new TextDecoder().decode(join(css));
        document.head.append(style);
        return import(URL.createObjectURL(new Blob([join(js)], { type: "text/javascript" })));
      })
      .catch(fail);
  })();
</script>`;

const replaceLast = (source, target, replacement) => {
  const index = source.lastIndexOf(target);
  if (index < 0) throw new Error(`Unable to replace ${target}`);
  return source.slice(0, index) + replacement + source.slice(index + target.length);
};

html = replaceLast(html, style[0], "");
html = replaceLast(html, script[0], loader);
await writeFile(pagePath, html, "utf8");
