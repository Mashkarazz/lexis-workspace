// Apple Liquid Glass lens engine for the web (Chrome / Edge get real refraction,
// other browsers degrade to frosted glass via CSS).
// Technique: padded displacement map (neutral grey margin) + SVG feDisplacementMap.

let initialized = false;

function makeDisplacementMap(size = 192, edgeExponent = 5.2) {
  const pad = Math.round(size * 0.2);
  const total = size + pad * 2;
  const canvas = document.createElement("canvas");
  canvas.width = total;
  canvas.height = total;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = "rgb(128,128,128)";
  ctx.fillRect(0, 0, total, total);

  const image = ctx.createImageData(size, size);
  const data = image.data;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const nx = (x / (size - 1)) * 2 - 1;
      const ny = (y / (size - 1)) * 2 - 1;
      // Squircle (superellipse n=4) falloff: clear centre, lens bends toward the rim.
      const t = Math.min(
        1,
        Math.pow(
          Math.pow(Math.abs(nx), 4) + Math.pow(Math.abs(ny), 4),
          0.25,
        ),
      );
      const e = Math.pow(t, edgeExponent);
      data[i] = 128 + nx * e * 127;
      data[i + 1] = 128 + ny * e * 127;
      data[i + 2] = 128;
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, pad, pad);
  return canvas.toDataURL("image/png");
}

function filterMarkup(id, href, scale, ref = "") {
  return `
    <filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
      <feImage href="${href}" x="-20%" y="-20%" width="140%" height="140%" preserveAspectRatio="none" result="map${ref}"/>
      <feDisplacementMap in="SourceGraphic" in2="map${ref}" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
}

function supportsBackdropLens() {
  try {
    return (
      typeof CSS !== "undefined" &&
      CSS.supports &&
      (CSS.supports("backdrop-filter", "url(#aw-lens-btn)") ||
        CSS.supports("-webkit-backdrop-filter", "url(#aw-lens-btn)"))
    );
  } catch {
    return false;
  }
}

export function initLiquidGlass() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  const root = document.documentElement;
  if (!supportsBackdropLens()) {
    root.classList.add("no-liquid-lens");
    return;
  }

  const map = makeDisplacementMap();
  if (!map) {
    root.classList.add("no-liquid-lens");
    return;
  }

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "liquid-lens-defs");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.innerHTML = `<defs>
    ${filterMarkup("aw-lens-btn", map, -58)}
    ${filterMarkup("aw-lens-strong", map, -112)}
    ${filterMarkup("aw-lens-cta", map, -112)}
    ${filterMarkup("aw-lens-badge", map, -34)}
  </defs>`;
  document.body.appendChild(svg);

  // Relative url(#id) in an external stylesheet resolves against the stylesheet URL,
  // so the lens rules are injected inline (document base URL) where filters resolve.
  const style = document.createElement("style");
  style.id = "liquid-lens-rules";
  style.textContent = `
    @media (prefers-reduced-transparency: no-preference) {
      html.has-liquid-lens .aw-final-cta {
        backdrop-filter: url(#aw-lens-cta) blur(0.9px) saturate(1.65) brightness(1.08) !important;
        -webkit-backdrop-filter: url(#aw-lens-cta) blur(0.9px) saturate(1.65) brightness(1.08) !important;
      }
      html.has-liquid-lens .nav-glass-lens {
        backdrop-filter: url(#aw-lens-strong) blur(1.6px) saturate(1.5) brightness(1.05) !important;
        -webkit-backdrop-filter: url(#aw-lens-strong) blur(1.6px) saturate(1.5) brightness(1.05) !important;
      }
      html.has-liquid-lens .hero-badge {
        backdrop-filter: url(#aw-lens-badge) blur(0.9px) saturate(1.4) brightness(1.04) !important;
        -webkit-backdrop-filter: url(#aw-lens-badge) blur(0.9px) saturate(1.4) brightness(1.04) !important;
      }
      html.has-liquid-lens .aw-glass-toast {
        backdrop-filter: url(#aw-lens-btn) blur(2px) saturate(1.5) brightness(1.05) !important;
        -webkit-backdrop-filter: url(#aw-lens-btn) blur(2px) saturate(1.5) brightness(1.05) !important;
      }
      html.has-liquid-lens .mobile-dock-glass {
        backdrop-filter: url(#aw-lens-strong) blur(2.5px) saturate(1.55) brightness(1.05) !important;
        -webkit-backdrop-filter: url(#aw-lens-strong) blur(2.5px) saturate(1.55) brightness(1.05) !important;
      }
      html.has-liquid-lens .liquid-lens-probe {
        backdrop-filter: url(#aw-lens-btn) blur(2px) !important;
      }
    }`;
  document.head.appendChild(style);
  root.classList.add("has-liquid-lens");

  // Probe the real computed value: Chromium accepts the syntax but may reject the filter,
  // while Firefox/Safari ignore url() in backdrop-filter and keep the frosted fallback.
  const probe = document.createElement("div");
  probe.className = "liquid-lens-probe";
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:8px;height:8px;pointer-events:none;";
  document.body.appendChild(probe);
  const applied = getComputedStyle(probe).backdropFilter || "";
  probe.remove();
  if (!applied.includes("url(")) {
    root.classList.remove("has-liquid-lens");
    root.classList.add("no-liquid-lens");
    style.remove();
  }
}
