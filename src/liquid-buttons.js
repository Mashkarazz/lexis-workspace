// Lightweight pointer/proximity animation for Apple-style liquid buttons.
// Uses one global delegated listener; updates CSS variables only.

const SELECTOR = [
  ".cta",
  ".mini",
  ".ghost",
  ".login",
  ".secondary-page-link",
  ".landing-link",
  ".back-link",
  ".text-button",
  ".pricing-dialog-close",
  "footer .footer-brand > button:not(.logo)",
  ".home-workspace-tabs button",
  ".pricing-audience button",
  ".home-pricing-audience button",
  ".calculator-pills button",
  '[role="tab"]:not(.aw-product-tab)',
  ".aw-audience button",
  ".aw-final-cta",
  ".hamb",
  ".lang",
  ".auth-text",
  ".auth-back",
  ".demo-workspace-button",
].join(",");

const active = new Map();
let hovered = null;
let raf = 0;
let initialized = false;

function isEnabledButton(element) {
  if (!element || element.tagName !== "BUTTON") return false;
  if (element.disabled || element.getAttribute("aria-disabled") === "true") return false;
  return Boolean(element.closest(".public-theme, .auth-page"));
}

function targetFromEvent(event) {
  const raw = event.target instanceof Element ? event.target : null;
  if (!raw) return null;
  const button = raw.closest("button");
  if (!button || !isEnabledButton(button)) return null;
  if (!button.matches(SELECTOR)) return null;
  // Checkbox labels and FAQ summaries are not liquid buttons.
  if (button.closest(".calculator-extras, .faq")) return null;
  return button;
}

function setHighlight(button, event) {
  if (!button) return;
  const rect = button.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
  const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
  button.style.setProperty("--liquid-x", `${x.toFixed(1)}px`);
  button.style.setProperty("--liquid-y", `${y.toFixed(1)}px`);
}

function resetHover() {
  if (!hovered) return;
  hovered.style.setProperty("--liquid-x", "50%");
  hovered.style.setProperty("--liquid-y", "0%");
  hovered = null;
}

function schedule() {
  if (raf) return;
  raf = window.requestAnimationFrame(() => {
    raf = 0;
    const now = performance.now();
    for (const [button, state] of active) {
      const elapsed = Math.min(1, (now - state.startedAt) / 140);
      const dx = state.lastX - state.startX;
      const dy = state.lastY - state.startY;
      const maxShift = state.pointerType === "mouse" ? 5 : 2;
      const tx = maxShift * Math.tanh(dx / 95) * elapsed;
      const ty = (maxShift * 0.7) * Math.tanh(dy / 95) * elapsed;
      const scale = state.pointerType === "mouse" ? 0.972 : 0.965;
      button.style.setProperty("--liquid-tx", `${tx.toFixed(2)}px`);
      button.style.setProperty("--liquid-ty", `${ty.toFixed(2)}px`);
      button.style.setProperty("--liquid-scale", String(scale));
    }
    if (active.size && [...active.values()].some((state) => state.needsAnimation)) {
      for (const state of active.values()) state.needsAnimation = false;
    }
  });
}

function release(button, pointerId) {
  if (!button) return;
  const state = active.get(button);
  if (!state) return;
  if (pointerId !== undefined && state.pointerId !== pointerId) return;
  active.delete(button);
  button.removeAttribute("data-liquid-pressed");
  try {
    if (state.pointerId !== undefined && button.hasPointerCapture?.(state.pointerId)) {
      button.releasePointerCapture(state.pointerId);
    }
  } catch {}
  button.style.setProperty("--liquid-tx", "0px");
  button.style.setProperty("--liquid-ty", "0px");
  button.style.setProperty("--liquid-scale", "1");
  button.style.setProperty("--liquid-x", "50%");
  button.style.setProperty("--liquid-y", "0%");
}

function onPointerMove(event) {
  if (active.size) {
    const button = targetFromEvent(event) || [...active.keys()].find((item) => item.hasPointerCapture?.(event.pointerId));
    const state = button ? active.get(button) : null;
    if (button && state) {
      state.lastX = event.clientX;
      state.lastY = event.clientY;
      setHighlight(button, event);
      schedule();
      return;
    }
  }
  if (event.pointerType === "touch") return;
  const button = targetFromEvent(event);
  if (button !== hovered) {
    resetHover();
    hovered = button;
  }
  if (button) setHighlight(button, event);
}

function onPointerDown(event) {
  if (event.button !== undefined && event.button !== 0) return;
  const button = targetFromEvent(event);
  if (!button) return;
  const rect = button.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  active.set(button, {
    pointerId: event.pointerId,
    pointerType: event.pointerType || "mouse",
    startX: event.clientX,
    startY: event.clientY,
    lastX: event.clientX,
    lastY: event.clientY,
    startedAt: performance.now(),
    needsAnimation: true,
  });
  button.setAttribute("data-liquid-pressed", "true");
  setHighlight(button, event);
  try {
    button.setPointerCapture(event.pointerId);
  } catch {}
  // Apply the initial press scale immediately.
  button.style.setProperty("--liquid-scale", event.pointerType === "touch" ? "0.965" : "0.972");
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  schedule();
}

function onPointerUp(event) {
  const buttons = [...active.keys()].filter((button) => {
    const state = active.get(button);
    return state && (state.pointerId === event.pointerId || event.pointerType === "touch");
  });
  if (!buttons.length && event.pointerId !== undefined) {
    for (const button of active.keys()) buttons.push(button);
  }
  for (const button of buttons) release(button, event.pointerId);
}

function onPointerCancel(event) {
  for (const button of [...active.keys()]) release(button, event.pointerId);
}

function onPointerLeave(event) {
  const button = targetFromEvent(event);
  if (button && button === hovered) resetHover();
}

export function initLiquidButtons() {
  if (initialized || typeof window === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  initialized = true;
  document.addEventListener("pointerdown", onPointerDown, { passive: true });
  document.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerup", onPointerUp, { passive: true });
  document.addEventListener("pointercancel", onPointerCancel, { passive: true });
  document.addEventListener("pointerout", onPointerLeave, { passive: true });
  window.addEventListener("blur", () => {
    for (const button of [...active.keys()]) release(button);
    resetHover();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      for (const button of [...active.keys()]) release(button);
      resetHover();
    }
  });
}
