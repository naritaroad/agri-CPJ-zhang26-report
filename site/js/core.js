// Shared runtime for the report page: settings, screen navigation, KaTeX, popovers, live values.
// Content-specific formulas live in screens.js; paper numbers come from data/facts.json.

const store = new Map();
const watchers = new Map();
let gloss = {};
let facts = {};

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- facts ---------- */

export function fact(id) {
  const f = facts[id];
  if (!f) { console.warn(`missing fact ${id}`); return NaN; }
  return f.value;
}

/* ---------- live values ---------- */

export function get(key) { return store.get(key); }

export function set(key, value) {
  if (store.get(key) === value) return;
  store.set(key, value);
  for (const out of $$(`[data-out="${key}"]`)) out.textContent = format(value, out.dataset.fmt);
  for (const input of $$(`input[data-bind="${key}"]`)) {
    if (input.type === "checkbox") input.checked = !!value;
    else if (String(input.value) !== String(value)) input.value = value;
  }
  for (const fn of watchers.get(key) || []) fn(value);
}

export function watch(keys, fn) {
  for (const k of keys) {
    if (!watchers.has(k)) watchers.set(k, []);
    watchers.get(k).push(fn);
  }
  fn();
}

export function format(v, fmt) {
  if (typeof v !== "number") return String(v ?? "");
  if (fmt === "pct") return `${(v * 100).toFixed(1)}%`;
  if (fmt && /^\d$/.test(fmt)) return v.toFixed(Number(fmt));
  return Number.isInteger(v) ? String(v) : v.toFixed(2);
}

function bindInputs() {
  for (const input of $$("input[data-bind]")) {
    const key = input.dataset.bind;
    const read = () => (input.type === "checkbox" ? input.checked
      : input.type === "range" || input.type === "number" ? Number(input.value) : input.value);
    if (!store.has(key)) store.set(key, read());
    input.addEventListener("input", () => set(key, read()));
  }
}

/* ---------- KaTeX ---------- */

const KATEX_OPTS = {
  displayMode: true,
  throwOnError: false,
  strict: "ignore",
  output: "htmlAndMathml",
  trust: (ctx) => ctx.command === "\\htmlClass",
};

export function tex(el, src, inline = false) {
  // eslint-disable-next-line no-undef
  katex.render(src, el, { ...KATEX_OPTS, displayMode: !inline });
  if (typeof makeSymbolsFocusable === "function" && Object.keys(gloss).length) makeSymbolsFocusable(el);
}

function renderMath() {
  for (const el of $$("[data-tex]")) tex(el, el.dataset.tex, el.hasAttribute("data-inline"));
}

/* ---------- zoom helpers ----------
   With root CSS zoom, browsers that implement standardised zoom (Chrome/Edge 128+) report
   getBoundingClientRect in zoomed (visual) px; older engines report unzoomed px. Positions written to
   style.left/top are always in unzoomed CSS px. */
export function zoomInfo() {
  const z = parseFloat(document.documentElement.style.zoom) || 1;
  const rootW = document.documentElement.getBoundingClientRect().width;
  const vis = document.documentElement.clientWidth;
  const rectsZoomed = Math.abs(rootW - vis) <= Math.abs(rootW - vis / z);
  return { z, toCss: rectsZoomed ? 1 / z : 1, toVisual: rectsZoomed ? 1 : z };
}

/* ---------- popovers ---------- */

let pop;

function kindLabel(kind) {
  const zh = { data: "資料", setting: "人設定", computed: "算出來的量", model: "模型", output: "模型輸出", metric: "評分指標" };
  const en = { data: "data", setting: "set by authors", computed: "computed", model: "model", output: "model output", metric: "metric" };
  return `<span class="en">${en[kind] || kind}</span><span class="zh">${zh[kind] || kind}</span>`;
}

function openPop(key, anchor) {
  const g = gloss[key];
  if (!g) return;
  closePop();
  pop = document.createElement("div");
  pop.className = "pop";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", g.title_en || key);
  pop.innerHTML = `
    <div class="pop-head"><span class="pop-title">${g.html || g.title_en}</span>
      ${g.kind ? `<span class="pop-kind">${kindLabel(g.kind)}</span>` : ""}</div>
    <p><span class="en">${g.def_en}</span><span class="zh">${g.def_zh}</span></p>
    ${g.from_en ? `<p class="pop-from"><span class="en">From: ${g.from_en}</span><span class="zh">從哪來：${g.from_zh}</span></p>` : ""}
    ${g.value ? `<p class="pop-val"><span class="en">Value</span><span class="zh">值</span>: <b>${g.value}</b></p>` : ""}
    <p class="pop-src">${g.tag ? `<span class="tag" data-tag="${g.tag}">${g.tag}</span>` : ""} ${g.where || ""}</p>
    <button type="button" class="pop-close" aria-label="Close">×</button>`;
  document.body.append(pop);
  const { z, toCss } = zoomInfo();
  const b = anchor.getBoundingClientRect();
  const r = { left: b.left * toCss, top: b.top * toCss, bottom: b.bottom * toCss };
  const w = pop.getBoundingClientRect().width * toCss, h = pop.getBoundingClientRect().height * toCss;
  const vw = document.documentElement.clientWidth / z, vh = window.innerHeight / z;
  let x = Math.min(vw - w - 12, Math.max(12, r.left));
  let y = r.bottom + 8;
  if (y + h > vh - 12) y = Math.max(12, r.top - h - 8);
  pop.style.left = `${x}px`;
  pop.style.top = `${y}px`;
  pop.querySelector(".pop-close").addEventListener("click", closePop);
  pop.querySelector(".pop-close").focus({ preventScroll: true });
  pop._anchor = anchor;
}

export function closePop() {
  if (!pop) return;
  const a = pop._anchor;
  pop.remove();
  pop = null;
  if (a && a.focus) a.focus({ preventScroll: true });
}

function symKey(el) {
  for (const c of el.classList) if (c.startsWith("sym-")) return c.slice(4);
  return null;
}

function makeSymbolsFocusable(root = document) {
  for (const el of $$(".katex-html [class*='sym-']", root)) {
    if (!symKey(el)) continue;
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", (gloss[symKey(el)] || {}).title_en || symKey(el));
  }
}

function bindPops() {
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-term]");
    if (t) { e.preventDefault(); openPop(t.dataset.term, t); return; }
    const s = e.target.closest("[class*='sym-']");
    if (s && symKey(s)) { openPop(symKey(s), s); return; }
    if (pop && !e.target.closest(".pop")) closePop();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePop();
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-term]")) {
      e.preventDefault(); openPop(e.target.dataset.term, e.target);
    } else if ((e.key === "Enter" || e.key === " ") && e.target.matches("[class*='sym-']") && symKey(e.target)) {
      e.preventDefault(); openPop(symKey(e.target), e.target);
    }
  });
  for (const t of $$("[data-term]")) {
    if (!t.hasAttribute("tabindex") && t.tagName !== "BUTTON") t.tabIndex = 0;
    t.setAttribute("role", "button");
  }
}

/* ---------- settings ---------- */

const SETTINGS = { lang: "en", theme: "system", projector: "off", eqmode: "symbol" };

function applySettings() {
  const root = document.documentElement;
  root.dataset.lang = SETTINGS.lang;
  root.lang = SETTINGS.lang === "zh" ? "zh-Hant-TW" : "en";
  if (SETTINGS.theme === "system") delete root.dataset.theme; else root.dataset.theme = SETTINGS.theme;
  root.dataset.projector = SETTINGS.projector;
  root.dataset.eqmode = SETTINGS.eqmode;
  for (const b of $$("[data-setting]")) {
    b.setAttribute("aria-pressed", String(SETTINGS[b.dataset.setting] === b.dataset.value));
  }
}

function bindSettings() {
  try { Object.assign(SETTINGS, JSON.parse(localStorage.getItem("cpj-settings") || "{}")); } catch { /* ignore */ }
  const q = new URLSearchParams(location.search);
  for (const k of Object.keys(SETTINGS)) if (q.has(k)) SETTINGS[k] = q.get(k);
  applySettings();
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-setting]");
    if (!b) return;
    SETTINGS[b.dataset.setting] = b.dataset.value;
    localStorage.setItem("cpj-settings", JSON.stringify(SETTINGS));
    applySettings();
  });
  const panel = $("#settings");
  const toggle = $("#settings-toggle");
  if (panel && toggle) {
    toggle.addEventListener("click", () => {
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });
  }
}

/* ---------- screen navigation ---------- */

function bindNav() {
  const screens = $$("section.screen");
  const links = $$("nav.index a");
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const id = en.target.id;
      for (const a of links) a.toggleAttribute("aria-current", a.getAttribute("href") === `#${id}`);
      if (history.replaceState) history.replaceState(null, "", `#${id}`);
    }
  }, { threshold: 0.55 });
  for (const s of screens) io.observe(s);
  const current = () => {
    const { toVisual } = zoomInfo();
    const mid = window.innerHeight / 2;
    let best = 0;
    screens.forEach((s, i) => { if (s.getBoundingClientRect().top * toVisual <= mid) best = i; });
    return best;
  };
  const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select, [contenteditable]")) return;
    let d = 0;
    if (e.key === "ArrowRight" || e.key === "PageDown") d = 1;
    if (e.key === "ArrowLeft" || e.key === "PageUp") d = -1;
    if (!d) return;
    e.preventDefault();
    closePop();
    const i0 = current();
    const { toVisual } = zoomInfo();
    const rr = screens[i0].getBoundingClientRect();
    const top = rr.top * toVisual, bottom = rr.bottom * toVisual;
    const bar = document.querySelector(".topbar").getBoundingClientRect().bottom * toVisual;
    const H = window.innerHeight;
    // a screen taller than the window: scroll inside it first, then move on (amounts in visual px)
    if (d > 0 && bottom > H + 4) {
      window.scrollBy({ top: Math.min(bottom - H, (H - bar) * 0.85) / toVisual, behavior: smooth() });
      return;
    }
    if (d < 0 && top < bar - 4) {
      window.scrollBy({ top: Math.max(top - bar, -(H - bar) * 0.85) / toVisual, behavior: smooth() });
      return;
    }
    if (d > 0 && i0 === screens.length - 1) return;
    const i = Math.max(0, Math.min(screens.length - 1, i0 + d));
    screens[i].scrollIntoView({ behavior: smooth() });
  });
}

/* ---------- linked highlights (caption phrase <-> photo region) ---------- */

function bindLinks() {
  const on = (key, v) => { for (const el of $$(`[data-link="${key}"]`)) el.classList.toggle("lit", v); };
  for (const el of $$("[data-link]")) {
    if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
    const k = el.dataset.link;
    el.addEventListener("mouseenter", () => on(k, true));
    el.addEventListener("mouseleave", () => on(k, false));
    el.addEventListener("focus", () => on(k, true));
    el.addEventListener("blur", () => on(k, false));
  }
}

/* ---------- stage: lay out at 1920x1080 on desktop, scale to the window ---------- */

function fitStage() {
  const root = document.documentElement;
  root.style.zoom = "";
  const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
  const stage = w >= 1000 && h >= 560;
  root.classList.toggle("stage", stage);
  if (stage) root.style.zoom = String(Math.min(w / 1920, h / 1080));
}

/* ---------- boot ---------- */

export async function boot(initScreens) {
  fitStage();
  window.addEventListener("resize", fitStage);
  bindSettings();
  const [g, f] = await Promise.all([
    fetch("data/gloss.json").then((r) => r.json()).catch(() => ({})),
    fetch("data/facts.json").then((r) => r.json()).catch(() => ({})),
  ]);
  gloss = g; facts = f;
  renderMath();
  makeSymbolsFocusable();
  bindInputs();
  bindPops();
  bindNav();
  bindLinks();
  if (initScreens) initScreens();
  document.documentElement.classList.add("ready");
}
