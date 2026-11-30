import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");
const pagePath = join(dist, "index.html");
const html = await readFile(pagePath, "utf8");
const script = html.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/);
const style = html.match(/<link rel="stylesheet" crossorigin href="([^"]+)">/);

if (!script || !style) {
  throw new Error("Vite asset tags were not found in dist/index.html");
}

const loader = `<script>
  (function () {
    const chunkSize = 8192;
    const loadByRanges = async (url) => {
      const first = await fetch(url, { headers: { Range: "bytes=0-" + (chunkSize - 1) } });
      const range = first.headers.get("content-range");
      if (!range) return new Uint8Array(await first.arrayBuffer());
      const total = Number(range.split("/")[1]);
      const parts = [new Uint8Array(await first.arrayBuffer())];
      for (let start = chunkSize; start < total; start += chunkSize) {
        const end = Math.min(total - 1, start + chunkSize - 1);
        const response = await fetch(url, { headers: { Range: "bytes=" + start + "-" + end } });
        if (!response.ok && response.status !== 206) throw new Error("Asset request failed: " + response.status);
        parts.push(new Uint8Array(await response.arrayBuffer()));
      }
      const output = new Uint8Array(total);
      let offset = 0;
      for (const part of parts) { output.set(part, offset); offset += part.length; }
      return output;
    };
    const showError = (error) => {
      document.getElementById("root").innerHTML = "<main style='min-height:100vh;padding:48px 24px;background:#091018;color:#edf4f4;font-family:Arial,sans-serif'><section style='max-width:680px;margin:0 auto;padding:28px;border:1px solid #405363;border-radius:12px;background:#121c27'><p style='color:#8ce4de;font-size:12px;font-weight:700;letter-spacing:.08em'>ASKWISE · ЗАГРУЗКА</p><h1>Не удалось загрузить интерфейс.</h1><pre style='white-space:pre-wrap;color:#ffc1ce'></pre></section></main>";
      document.querySelector("pre").textContent = String(error && error.message || error);
    };
    Promise.all([loadByRanges("${style[1]}"), loadByRanges("${script[1]}")])
      .then(([css, js]) => {
        const cssUrl = URL.createObjectURL(new Blob([css], { type: "text/css" }));
        const link = document.createElement("link");
        link.rel = "stylesheet"; link.href = cssUrl; document.head.append(link);
        return import(URL.createObjectURL(new Blob([js], { type: "text/javascript" })));
      })
      .catch(showError);
  })();
</script>`;

await writeFile(
  pagePath,
  html.replace(style[0], "").replace(script[0], loader),
  "utf8",
);
