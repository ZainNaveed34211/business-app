const state = { countries: [], country: "pakistan", cities: [], places: [], businesses: [], posts: [], city: null, area: null, category: "All", query: "", selected: null, zoom: 1, panX: 0, panY: 0, camX: 205, camY: 262, camK: 0, view: "map", feedTab: "foryou", following: new Set(), liked: new Set(), openComments: new Set(), openShare: null, commentSheetPostId: null, likedComments: new Set(), expandedReplies: new Set(), pendingPlot: null, pickerStyle: "shop", pickerHeight: 124, pickerAccent: "#d97706", plotByBusiness: {}, postCity: "all", postCategory: "All", session: null, authMode: "login", appStarted: false, pendingAction: null, mode: (() => { const q = new URLSearchParams(location.search).get("mode"); if (q === "day" || q === "night") return q; try { return localStorage.getItem("kb-mode") === "night" ? "night" : "day"; } catch { return "day"; } })(), orbit: 0, boardLogo: null, postImage: null, modalPostImage: null };

const UI_STATE_KEY = "kb-ui-state-v1";
let __savedUi = null;
try { __savedUi = JSON.parse(sessionStorage.getItem(UI_STATE_KEY) || localStorage.getItem(UI_STATE_KEY) || "null"); } catch { __savedUi = null; }
let __uiRestored = false;
let __saveTimer = 0;
function saveUiState(immediate) {
  const write = () => {
    __saveTimer = 0;
    try {
      const data = {
        view: state.view, feedTab: state.feedTab, postCity: state.postCity, postCategory: state.postCategory,
        profileTab: state.profileTab || "posts", city: state.city, area: state.area, selected: state.selected,
        camX: state.camX, camY: state.camY, camRatio: state.camK ? camRatio() : (__savedUi && __savedUi.camRatio) || 1,
        orbit: state.orbit || 0, mode: state.mode,
        scrollY: state.__restoreScrollY != null ? state.__restoreScrollY : (state.view === "map" ? ((__savedUi && __savedUi.scrollY) || 0) : window.scrollY),
        mapStarted: !!state.__mapStarted
      };
      __savedUi = data;
      const raw = JSON.stringify(data);
      try { sessionStorage.setItem(UI_STATE_KEY, raw); } catch {}
      try { localStorage.setItem(UI_STATE_KEY, raw); } catch {}
    } catch {}
  };
  if (immediate) { clearTimeout(__saveTimer); write(); return; }
  if (__saveTimer) return;
  __saveTimer = setTimeout(write, 180);
}
window.addEventListener("pagehide", () => saveUiState(true));
window.addEventListener("beforeunload", () => saveUiState(true));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveUiState(true); });
let __scrollSaveRaf = 0;
window.addEventListener("scroll", () => {
  if (__scrollSaveRaf) return;
  __scrollSaveRaf = requestAnimationFrame(() => { __scrollSaveRaf = 0; saveUiState(); });
}, { passive: true });
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const cityById = (id) => state.cities.find((c) => c.id === id) || (state.places || []).find((c) => c.id === id);
const allPlaces = () => state.cities.concat(state.places || []);
const sanitizePlaceText = (v) => String(v || "").replace(/[<>"'`\\/;{}()\[\]]/g, " ").replace(/[^\p{L}\p{N} .,&-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 40);
function fillPlaceSelect(select, withOther) {
  const items = allPlaces().map((c) => ({ value: c.id, label: c.name + (c.province ? " — " + c.province : "") }));
  if (withOther) items.push({ value: "__other", label: "Other — apni jagah likho" });
  fillSelect(select, items);
}
function fillAreaSelect(select, place) {
  const areas = place ? place.areas.slice() : ["Main Bazaar"];
  fillSelect(select, areas.map((a) => ({ value: a, label: a })).concat([{ value: "__other", label: "Other — apna area likho" }]));
}
function wireCustomPlaceArea(form) {
  if (!form) return;
  const sync = () => {
    const pw = form.customPlace ? form.customPlace.closest(".custom-place") : null;
    if (pw) pw.hidden = !(form.city && form.city.value === "__other");
    const aw = form.customArea ? form.customArea.closest(".custom-area") : null;
    if (aw) aw.hidden = !(form.area && form.area.value === "__other");
  };
  if (form.city) form.city.addEventListener("change", sync);
  if (form.area) form.area.addEventListener("change", sync);
  sync();
}
function resolvePlace(form, errEl) {
  if (!form || !form.city) return { id: state.city || "sialkot", name: "" };
  if (form.city.value !== "__other") { const c = cityById(form.city.value); return { id: form.city.value, name: c ? c.name : form.city.value }; }
  const custom = sanitizePlaceText(form.customPlace ? form.customPlace.value : "");
  if (custom.length < 2) { if (errEl) errEl.textContent = "Other chuna hai to apni jagah / sheher ka naam likho."; if (form.customPlace) form.customPlace.focus(); return null; }
  return { id: "other-" + custom.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), name: custom };
}
function resolveArea(form, errEl) {
  if (!form || !form.area) return "";
  if (form.area.value !== "__other") return form.area.value;
  const custom = sanitizePlaceText(form.customArea ? form.customArea.value : "");
  if (custom.length < 2) { if (errEl) errEl.textContent = "Other chuna hai to apna area likho."; if (form.customArea) form.customArea.focus(); return null; }
  return custom;
}
const countFor = (cityId) => state.businesses.filter((b) => b.city === cityId).length;

function filteredBusinesses() {
  return state.businesses.filter((b) => {
    if (state.city && b.city !== state.city) return false;
    if (state.category !== "All" && b.category !== state.category) return false;
    if (state.query) {
      const q = state.query.toLowerCase();
      const city = cityById(b.city);
      const hay = [b.name, b.category, b.area, city ? city.name : ""].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

const statShown = {};
function countUp(id, target) {
  const node = $(id); if (!node) return;
  const from = statShown[id] || 0;
  statShown[id] = target;
  if (from === target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    node.textContent = String(target); return;
  }
  const t0 = performance.now(), dur = 900;
  const tick = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    const eased = 1 - Math.pow(1 - k, 3);
    node.textContent = String(Math.round(from + (target - from) * eased));
    if (k < 1 && statShown[id] === target) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function renderStats() {
  countUp("statBusinesses", state.businesses.length);
  countUp("statCities", state.cities.filter((c) => countFor(c.id) > 0).length);
  countUp("statPosts", state.posts.length);
  countUp("liveCount", filteredBusinesses().length);
}
function renderCountries() {
  const wrap = $("countryRow"); if (!wrap) return;
  wrap.textContent = "";
  state.countries.forEach((c) => {
    const btn = el("button", "country-chip" + (c.active ? " active" : " soon"));
    btn.type = "button";
    btn.disabled = !c.active;
    btn.setAttribute("aria-label", c.active ? c.name + " — selected" : c.name + " — jald aa raha hai");
    btn.append(el("span", null, c.name));
    if (!c.active) btn.append(el("span", "soon-tag", "Jald aa raha hai"));
    wrap.appendChild(btn);
  });
}

function renderCityList() {
  const wrap = $("cityList"); wrap.textContent = "";
  state.cities.forEach((c) => {
    const n = countFor(c.id);
    const btn = el("button", "city-item" + (state.city === c.id ? " active" : ""));
    btn.type = "button";
    btn.setAttribute("aria-label", "Explore " + c.name + ", " + n + " buildings" + (n > 0 ? ", roshan" : ""));
    const badge = el("span", "city-badge", c.name[0]); badge.style.background = c.color;
    const mid = el("span", "cmid");
    mid.append(el("span", "cname", c.name),
      el("span", "clit" + (n > 0 ? " on" : ""), n > 0 ? "● Roshan" : "○ Abhi khaali"));
    btn.append(badge, mid, el("span", "ccount", n + " buildings"));
    btn.addEventListener("click", () => selectCity(c.id));
    wrap.appendChild(btn);
  });
}

function renderPopular() {
  const wrap = $("popularPlaces"); if (!wrap) return;
  wrap.textContent = "";
  state.cities.slice()
    .sort((a, b) => countFor(b.id) - countFor(a.id) || a.name.localeCompare(b.name))
    .slice(0, 5)
    .forEach((c) => {
      const n = countFor(c.id);
      const btn = el("button", "popular-item" + (state.city === c.id ? " active" : ""));
      btn.type = "button";
      const badge = el("span", "city-badge small", c.name[0]); badge.style.background = c.color;
      btn.append(badge, el("span", "cname", c.name),
        el("span", "ccount", n + (n === 1 ? " building" : " buildings")));
      btn.addEventListener("click", () => selectCity(c.id));
      wrap.appendChild(btn);
    });
}

function renderCategories() {
  const wrap = $("categoryList"); wrap.textContent = "";
  ["All"].concat(CATEGORIES).forEach((cat) => {
    const chip = el("button", "chip" + (state.category === cat ? " active" : ""), cat === "All" ? "All" : categoryIcon(cat) + " " + cat);
    chip.type = "button";
    chip.addEventListener("click", () => { state.category = cat; renderAll(); });
    wrap.appendChild(chip);
  });
}

const PK_PATH = "M356.3 109.3 L357.0 114.8 L354.5 117.8 L355.0 119.9 L358.7 121.3 L360.4 125.7 L369.0 123.3 L369.4 127.1 L374.0 129.8 L380.0 143.5 L379.2 146.7 L373.5 148.5 L373.2 151.0 L370.9 153.0 L366.4 152.4 L360.1 155.0 L357.2 154.6 L351.7 159.1 L342.2 157.7 L339.2 155.5 L334.9 155.8 L318.6 152.3 L310.5 155.5 L310.6 157.5 L307.4 161.8 L312.1 166.4 L309.9 169.1 L310.4 171.3 L317.3 171.7 L318.3 173.0 L311.5 178.8 L311.7 181.0 L315.8 185.0 L314.4 189.2 L312.1 191.2 L312.3 193.1 L315.7 196.6 L319.2 197.8 L320.0 203.6 L325.0 204.0 L327.5 202.0 L326.3 208.2 L327.6 211.2 L335.0 211.3 L342.5 216.6 L341.0 219.5 L330.7 222.6 L324.3 228.2 L323.1 230.7 L326.0 237.2 L323.5 244.5 L326.9 246.8 L321.2 251.7 L319.4 251.7 L313.5 261.0 L309.0 265.0 L311.0 269.8 L306.5 273.4 L298.3 276.5 L295.2 286.5 L288.5 299.0 L275.7 306.2 L271.2 316.8 L265.8 322.4 L265.0 326.9 L250.6 329.9 L241.9 333.6 L239.2 332.6 L235.3 325.5 L231.0 325.6 L225.7 330.7 L223.3 336.9 L213.1 348.3 L211.5 356.5 L212.4 358.4 L219.3 362.3 L224.6 362.1 L226.9 363.6 L226.7 371.6 L224.8 377.7 L228.9 384.7 L237.9 385.6 L237.9 392.7 L242.3 398.7 L247.0 411.0 L244.6 413.5 L245.1 416.6 L247.2 418.2 L240.2 422.6 L236.4 421.9 L236.2 418.3 L235.0 417.6 L225.8 420.7 L222.8 424.3 L217.1 424.2 L213.7 421.4 L200.4 421.9 L199.1 420.3 L197.6 422.5 L195.6 420.0 L195.1 429.4 L186.3 429.4 L183.0 432.6 L182.5 431.0 L182.3 436.4 L180.4 435.6 L181.2 433.3 L179.3 430.1 L180.2 432.9 L179.3 434.5 L175.8 430.8 L175.2 433.4 L170.9 433.6 L171.2 430.2 L170.4 432.4 L167.4 431.3 L168.8 430.1 L166.8 428.8 L168.6 426.7 L164.6 426.7 L163.4 423.7 L163.1 420.1 L164.8 419.7 L162.8 419.1 L160.8 413.4 L162.4 413.4 L160.1 412.2 L162.4 409.3 L156.0 406.9 L149.1 407.0 L150.9 398.2 L146.7 393.5 L147.7 392.6 L146.3 389.6 L142.9 386.8 L139.1 387.7 L136.6 390.7 L142.0 388.7 L145.5 390.5 L145.6 392.6 L140.1 390.7 L126.8 394.0 L121.1 392.8 L117.5 393.4 L115.8 395.3 L106.6 394.6 L105.0 396.3 L105.9 398.3 L104.7 398.6 L102.7 395.9 L99.9 396.9 L92.2 394.3 L92.0 391.9 L93.6 391.4 L91.1 391.3 L89.6 392.3 L91.2 392.2 L91.4 394.0 L80.6 393.5 L78.3 395.5 L79.0 397.9 L71.1 396.2 L68.5 397.2 L57.4 396.1 L53.3 398.9 L54.1 400.6 L51.4 400.3 L52.3 398.1 L48.9 397.3 L47.0 398.7 L47.8 400.1 L43.0 400.2 L42.3 401.9 L39.7 402.3 L40.9 398.0 L36.5 397.7 L38.1 383.1 L40.2 381.8 L42.0 371.4 L48.4 367.6 L51.6 368.0 L52.2 364.4 L55.0 362.8 L62.4 360.7 L71.0 361.2 L72.1 355.5 L73.7 354.9 L73.0 349.9 L75.0 348.6 L71.8 344.9 L65.5 346.1 L62.2 344.7 L63.8 338.9 L62.0 326.0 L62.6 319.6 L58.5 320.0 L53.7 315.2 L43.3 312.0 L36.0 303.6 L30.9 293.2 L31.0 290.7 L20.0 278.2 L56.3 289.8 L80.5 287.5 L92.0 290.3 L93.9 287.8 L100.7 285.6 L113.1 286.4 L138.9 278.8 L142.1 275.7 L139.4 273.1 L141.3 268.3 L140.5 259.2 L142.7 250.9 L146.8 249.5 L150.0 243.9 L155.5 240.9 L157.1 241.0 L157.5 242.9 L164.4 243.6 L173.7 240.4 L173.9 238.8 L170.3 238.4 L169.4 235.4 L172.2 235.6 L178.2 232.6 L182.0 227.8 L190.0 230.3 L191.0 229.4 L188.3 228.9 L190.2 227.9 L194.0 229.1 L196.8 233.5 L202.1 231.7 L207.8 224.9 L206.4 211.4 L210.6 206.5 L209.5 203.5 L211.8 201.3 L212.0 196.9 L223.3 194.4 L229.9 189.5 L226.8 184.7 L227.3 181.4 L226.0 179.3 L222.5 178.3 L220.0 173.9 L220.6 171.6 L223.5 170.9 L235.0 173.6 L242.6 172.9 L247.0 170.6 L248.3 162.8 L244.7 158.3 L247.1 157.7 L247.4 154.7 L252.0 149.5 L256.0 147.6 L259.8 141.5 L257.4 138.6 L259.4 135.3 L258.6 131.9 L256.4 130.3 L257.2 128.8 L255.9 126.0 L249.3 119.5 L258.0 112.3 L259.2 108.9 L263.0 110.5 L262.8 108.4 L271.6 103.9 L271.6 102.4 L280.4 99.6 L304.3 97.7 L313.0 99.8 L315.1 97.6 L321.9 95.0 L324.2 96.0 L324.3 94.5 L327.0 93.6 L330.6 95.2 L331.6 97.4 L332.8 95.8 L336.7 95.2 L342.3 97.2 L344.1 102.1 L347.2 101.0 L350.7 102.1 L356.3 109.3 Z"; // Natural Earth boundary, simplified

/* ===== Unified world map: ONE continuous transformable Pakistan =====
   World units = real outline coordinates. Camera = centre (camX,camY) + scale camK (px per world unit).
   City detail (plots/buildings) lives in the same world at each city's real position. */
const DETAIL_SCALE = 0.0030;
const PLOT_STEP = 2.35;
function stageSize() { const st = $("stage"); return { w: st ? st.clientWidth : 1200, h: st ? st.clientHeight : 700 }; }
function kFit() { const s = stageSize(); return Math.min(s.w / 470, s.h / 545); }
function camRatio() { return state.camK ? state.camK / kFit() : 1; }
function bandFor(r) { return r < 1.7 ? "Country" : r < 4.5 ? "Province" : r < 16 ? "City" : r < 55 ? "Area" : "Street"; }
function zoomLevelName() { return bandFor(camRatio()); }
function nearestCity() {
  let best = null, bd = 1e18;
  state.cities.forEach((c) => { const d = (c.x - state.camX) ** 2 + (c.y - state.camY) ** 2; if (d < bd) { bd = d; best = c; } });
  return best ? { city: best, dist: Math.sqrt(bd) } : null;
}
function clampCam() {
  const kf = kFit();
  state.camK = Math.max(kf * 0.82, Math.min(kf * 100000, state.camK || kf));
  state.camX = Math.max(-90, Math.min(500, state.camX));
  state.camY = Math.max(-30, Math.min(600, state.camY));
}
let camRaf = 0;
let __moveTimer = 0;
function scheduleCamera() {
  const st = $("stage");
  if (st && !st.classList.contains("moving")) st.classList.add("moving");
  clearTimeout(__moveTimer);
  __moveTimer = setTimeout(() => { const s2 = $("stage"); if (s2) s2.classList.remove("moving"); }, 160);
  if (camRaf) return;
  camRaf = requestAnimationFrame(() => { camRaf = 0; applyCamera(); });
}
let __nearCache = { x: 1e9, y: 1e9, val: null };
function nearestCityCached() {
  if (Math.abs(state.camX - __nearCache.x) < 0.4 && Math.abs(state.camY - __nearCache.y) < 0.4 && __nearCache.val) return __nearCache.val;
  const v = nearestCity();
  __nearCache = { x: state.camX, y: state.camY, val: v };
  return v;
}
let __focusTimer = 0;
function applyCamera() {
  const st = $("stage"); if (!st) return;
  if (!state.camK) { state.camK = kFit() * (state.__savedCamRatio || 1); if (!state.__savedCamRatio) { state.camX = 205; state.camY = 262; } }
  clampCam();
  const s = stageSize(), k = state.camK, r = camRatio(), band = bandFor(r);
  const svg = window.__worldSvg;
  if (svg) {
    const tilt = Math.max(5, Math.min(46, 5 + 5.6 * Math.log2(Math.max(0.82, r))));
    const tScale = 1.03 + tilt / 95;
    svg.style.transform = "rotateX(" + tilt.toFixed(2) + "deg) scale(" + tScale.toFixed(3) + ")";
    state.__tilt = tilt;
  }
  const g = document.getElementById("worldG");
  if (g) g.setAttribute("transform", "translate(" + (s.w / 2 - state.camX * k).toFixed(2) + " " + (s.h / 2 - state.camY * k).toFixed(2) + ") scale(" + k + ")");
  state.zoom = r;
  const lvl = $("zoomLevel"); if (lvl) lvl.textContent = Math.round(r * 100) + "%";
  ["country", "province", "city", "area", "street"].forEach((l) => st.classList.toggle("lvl-" + l, band.toLowerCase() === l));
  st.classList.toggle("detail", r >= 16);
  st.classList.toggle("zoomed", r > 1.05);
  // Counter-scaled labels/markers stay readable at every zoom (Google-Maps style).
  const inv = 1 / k;
  const invKey = Math.round(inv * 4000);
  (window.__counterScaled || []).forEach((m) => {
    if (m.fade) {
      const op = m.fade(r);
      if (op <= 0.01) { if (m._hidden !== true) { m._hidden = true; m.g.style.display = "none"; } return; }
      if (m._hidden) { m._hidden = false; m.g.style.display = ""; }
      const opKey = Math.round(op * 20);
      if (m._opKey !== opKey) { m._opKey = opKey; m.g.style.opacity = String(op); }
    }
    if (m._invKey !== invKey) {
      m._invKey = invKey;
      m.g.setAttribute("transform", "translate(" + m.x + " " + m.y + ") scale(" + inv + ")" + (m.rot ? " rotate(" + m.rot + ")" : ""));
    }
  });
  const hab = document.getElementById("habitationLayer");
  if (hab) {
    const op = r < 7 ? 1 : Math.max(0, 1 - (r - 7) / 6);
    hab.style.display = op <= 0.01 ? "none" : "";
    if (op > 0.01) hab.style.opacity = String(op);
  }
  const vil = document.getElementById("villageLayer");
  if (vil) {
    const op = r < 5 ? .85 : Math.max(0, .85 - (r - 5) / 5);
    vil.style.display = op <= 0.01 ? "none" : "";
    if (op > 0.01) vil.style.opacity = String(op);
  }
  const ownBtn = $("ownBuildingBtn");
  if (ownBtn) ownBtn.hidden = !(state.session && state.businesses.some((b) => b.ownerEmail === state.session.email));
  // City detail LOD: only when zoomed in and the city is near the viewport.
  const viewR = Math.hypot(s.w, s.h) / 2 / k;
  (window.__cityDetails || []).forEach((d) => {
    const dist = Math.hypot(d.city.x - state.camX, d.city.y - state.camY);
    const show = r >= 6 && dist < viewR + 26;
    d.g.style.display = show ? "" : "none";
    if (show && r >= 16) cullCityPlots(d, s);
  });
  // Focus city derives from camera position — roaming updates breadcrumb/title/feed.
  if (!state.__flying) {
    const near = nearestCityCached();
    const focus = ((state.places || []).some((c) => c.id === state.city) && r >= 4) ? state.city : ((r >= 6 && near && near.dist < 26) ? near.city.id : (r < 4 ? null : state.city));
    if (focus !== state.city) {
      state.city = focus;
      if (!focus) state.area = null;
      clearTimeout(__focusTimer);
      __focusTimer = setTimeout(() => { renderMapOverlay(); renderCityList(); renderPopular(); renderFeed(); syncMapSelects(); }, 180);
    }
  }
  const near0 = nearestCityCached();
  if (r >= 6 && near0 && near0.dist < 26 && !(window.__cityDetails || []).some((d) => d.city.id === near0.city.id) && !state.__buildingDetail) {
    state.__buildingDetail = true;
    requestAnimationFrame(() => { state.__buildingDetail = false; renderStage(); });
  }
  const showOv = !!(state.city && r >= 6);
  if (showOv !== state.__ovShown) renderMapOverlay();
  const ll = $("levelLabel");
  if (ll) { const near = nearestCityCached(); ll.textContent = band + (r >= 6 && near ? " · " + near.city.name : "") + (r >= 16 ? " · 360° " + Math.round(state.orbit || 0) + "°" : ""); }
  const lc = document.querySelector(".level-chip"); if (lc) lc.textContent = band;
  const cl = document.querySelector(".crumb-level"); if (cl) cl.textContent = band;
  if (__uiRestored) saveUiState();
}
function cullCityPlots(d, s) {
  // Render only plots/buildings inside (or near) the viewport; distant ones are display:none.
  const k = state.camK, margin = 260;
  d.items.forEach((it) => {
    const sx = s.w / 2 + (it.wx - state.camX) * k;
    const sy = s.h / 2 + (it.wy - state.camY) * k;
    const vis = sx > -margin && sx < s.w + margin && sy > -margin && sy < s.h + margin;
    if (it._vis !== vis) { it._vis = vis; it.node.style.display = vis ? "" : "none"; }
  });
}
function zoomAt(factor, sx, sy) {
  const s = stageSize();
  if (sx == null) { sx = s.w / 2; sy = s.h / 2; }
  const wx = state.camX + (sx - s.w / 2) / state.camK;
  const wy = state.camY + (sy - s.h / 2) / state.camK;
  state.camK = Math.max(kFit() * 0.82, Math.min(kFit() * 100000, state.camK * factor));
  state.camX = wx - (sx - s.w / 2) / state.camK;
  state.camY = wy - (sy - s.h / 2) / state.camK;
  scheduleCamera();
}
function flyTo(x, y, ratio, dur) {
  const kf = kFit();
  const from = { x: state.camX, y: state.camY, lk: Math.log(state.camK || kf) };
  const to = { x, y, lk: Math.log(kf * ratio) };
  const t0 = performance.now(), D = dur || 1100;
  state.__flying = true;
  const token = (state.__flyToken = (state.__flyToken || 0) + 1);
  const stEl = $("stage"); if (stEl) stEl.classList.add("moving");
  const step = (t) => {
    if (token !== state.__flyToken) { if (stEl) stEl.classList.remove("moving"); return; }
    const q = Math.min(1, (t - t0) / D), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
    state.camX = from.x + (to.x - from.x) * e;
    state.camY = from.y + (to.y - from.y) * e;
    state.camK = Math.exp(from.lk + (to.lk - from.lk) * e);
    applyCamera();
    if (q < 1) requestAnimationFrame(step);
    else { state.__flying = false; if (stEl) stEl.classList.remove("moving"); applyCamera(); }
  };
  requestAnimationFrame(step);
}
function resetZoom() { flyTo(205, 262, 1, 900); }
function worldOfLocal(city, lx, ly) {
  return [city.x + lx * DETAIL_SCALE, city.y + ly * DETAIL_SCALE];
}
function areaWorldPos(city, area) {
  const c = areaLocalCenter(city, area);
  const w = worldOfLocal(city, c[0], c[1]);
  return { x: w[0], y: w[1] };
}
function businessWorldPos(b) {
  const city = cityById(b.city); if (!city) return null;
  const slot = slotForBusiness(city, b);
  const local = iso(slot.gx, slot.gy);
  const w = worldOfLocal(city, local[0], local[1]);
  return { x: w[0], y: w[1] };
}

function renderUnified() {
  const stage = $("stage");
  stage.textContent = "";
  const sky = el("div", "sky-body " + (state.mode === "day" ? "sky-sun" : "sky-moon"));
  sky.setAttribute("aria-hidden", "true");
  stage.appendChild(sky);
  const svg = svgEl("svg", { class: "world-svg", role: "img", "aria-label": "Pakistan ka virtual business map — drag karke ghoomo, zoom karke sheher ke andar jao" });
  const defs = svgEl("defs", null, svg);
  const grad = svgEl("linearGradient", { id: "pkGrad", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
  (state.mode === "day" ? [["0%", "#4d7c0f"], ["55%", "#3f6212"], ["100%", "#1a2e05"]] : [["0%", "#2c4a34"], ["55%", "#1e3325"], ["100%", "#14231a"]])
    .forEach(([o, c]) => svgEl("stop", { offset: o, "stop-color": c }, grad));
  const glow = svgEl("radialGradient", { id: "lampGlow" }, defs);
  [["0%", "rgba(253,230,138,.55)"], ["100%", "rgba(253,230,138,0)"]].forEach(([o, c]) => svgEl("stop", { offset: o, "stop-color": c }, glow));
  const clip = svgEl("clipPath", { id: "pkClip" }, defs);
  svgEl("path", { d: PK_PATH }, clip);

  const world = svgEl("g", { id: "worldG" }, svg);
  window.__counterScaled = [];
  window.__cityDetails = [];
  const counter = (g, x, y, rot, fade) => { window.__counterScaled.push({ g, x, y, rot: rot || 0, fade }); return g; };
  const fadeBetween = (a, b, c, d) => (r) => r < a ? 0 : r < b ? (r - a) / (b - a) : r < c ? 1 : r < d ? 1 - (r - c) / (d - c) : 0;

  // Terrain + sea fill the whole world — no void, no cut edges at any zoom.
  svgEl("rect", { x: -500, y: -400, width: 1400, height: 1200, fill: state.mode === "day" ? "#c9c6b8" : "#101214" }, world);
  const sea = svgEl("g", { class: "sea-layer" }, world);
  svgEl("path", { d: "M-500 448 L900 448 L900 800 L-500 800 Z", fill: state.mode === "day" ? "#7dd3fc" : "#0b2536" }, sea);
  let wavePath = "";
  for (let i = 0; i < 26; i++) {
    const wx = -60 + (i * 53) % 560, wy = 462 + ((i * 37) % 70);
    wavePath += "M" + wx + " " + wy + " q10 -6 20 0 q10 6 20 0 ";
  }
  svgEl("path", { d: wavePath, class: "sea-wave" }, sea);
  const seaLabelG = counter(svgEl("g", null, sea), 150, 492, 0, fadeBetween(0, 0.1, 6, 10));
  const seaLabel = svgEl("text", { class: "sea-label", "text-anchor": "middle" }, seaLabelG);
  seaLabel.textContent = "ARABIAN SEA";
  [["AFGHANISTAN", 52, 196, -58], ["IRAN", 30, 338, -32], ["INDIA", 428, 286, 62], ["CHINA", 352, 66, 18]].forEach(([name, x, y, rot]) => {
    const g = counter(svgEl("g", null, world), x, y, rot, fadeBetween(0, 0.1, 4, 7));
    const t = svgEl("text", { class: "neighbour-label" }, g);
    t.textContent = name;
  });
  // Extruded slab sides + shadow (3D depth), then land.
  svgEl("path", { d: PK_PATH, transform: "translate(10 26)", fill: "rgba(0,0,0,.35)" }, world);
  for (let i = 6; i >= 1; i--) {
    svgEl("path", { d: PK_PATH, transform: "translate(0 " + i * 2.2 + ")", fill: i > 3 ? "#0c2e1a" : "#14532d" }, world);
  }
  svgEl("path", { d: PK_PATH, fill: "url(#pkGrad)", stroke: "rgba(74,222,128,.75)", "stroke-width": 1.6, "stroke-linejoin": "round", class: "land-path" }, world);
  const shade = svgEl("g", { "clip-path": "url(#pkClip)", class: "terrain-shade" }, world);
  [[120, 300, 150, "rgba(217,180,120,.13)"], [300, 210, 110, "rgba(74,222,128,.10)"], [290, 150, 90, "rgba(255,255,255,.10)"], [190, 390, 100, "rgba(217,180,120,.10)"]]
    .forEach(([x, y, r, c]) => svgEl("ellipse", { cx: x, cy: y, rx: r, ry: r * .62, fill: c }, shade));

  const geo = svgEl("g", { "clip-path": "url(#pkClip)", class: "geo-layer" }, world);
  ["M238 150 L268 196 L252 252 L232 300 L206 352", "M268 196 L306 214 L300 268 L272 316 L238 352", "M206 352 L238 352 L272 316", "M300 150 L316 196 L306 214", "M252 252 L196 268 L150 292"]
    .forEach((d) => svgEl("path", { d, class: "province-boundary" }, geo));
  // Real rivers: Natural Earth 10m river centerlines, projected + simplified, embedded (no runtime fetch).
  const RIVERS = {"Ravi": ["M374.6 214.1 L369.7 214.8 L366.5 211.0 L360.6 210.4 L357.8 206.6 L354.4 206.8 L352.5 209.7 L346.9 212.9 L341.0 218.6 L338.0 220.3 L334.7 220.1 L333.2 221.7 L330.4 221.9 L329.4 224.0 L327.5 223.8 L324.2 227.0 L322.6 230.2 L319.6 231.2 L316.5 235.4", "M316.6 235.4 L314.0 238.2 L313.0 237.5 L311.7 240.4 L310.7 239.9 L309.2 242.3 L307.4 241.6 L302.4 245.1 L301.9 244.1 L300.5 245.3 L298.9 245.1 L297.6 248.0 L292.9 250.6 L293.2 251.9 L292.1 251.8 L289.3 254.3 L287.3 254.3 L286.2 255.9 L284.6 255.5 L283.0 258.6 L278.7 257.8 L277.9 258.7 L271.6 259.1 L265.9 257.1 L262.7 258.1"], "Sutlej": ["M373.3 237.7 L372.6 240.3 L370.7 241.3 L366.0 237.4", "M366.0 237.4 L364.4 237.9 L364.7 239.5 L368.6 243.8 L369.3 246.2 L367.5 248.8 L354.6 247.6 L342.9 248.6 L338.6 246.9 L334.9 243.5 L330.6 244.1 L325.3 246.8 L320.9 251.0 L319.1 251.0 L315.6 256.8 L313.5 258.2 L313.3 260.3 L308.6 264.7 L302.9 265.6 L297.4 268.4 L296.1 270.6 L295.0 269.5 L293.0 271.7 L291.1 271.5 L288.4 274.4 L287.4 273.8 L281.8 276.7 L281.4 278.4 L275.7 278.1 L271.0 282.7 L271.4 284.7 L267.4 287.0 L261.5 288.2 L260.4 287.4 L258.8 289.7 L256.5 289.1 L255.9 290.2 L255.3 289.1 L254.2 290.2 L251.6 288.6 L250.4 289.7 L249.7 288.8 L246.1 290.2", "M391.3 238.1 L390.0 239.2 L386.6 239.0 L385.3 241.1 L381.5 242.1 L375.9 238.7 L375.9 237.6 L373.3 237.7"], "Chenab": ["M388.1 215.0 L378.3 209.3 L375.7 206.1 L369.8 203.2 L366.2 202.8 L365.8 195.6 L358.5 188.9 L350.8 187.1 L350.2 188.2 L351.9 192.7 L347.5 193.2 L342.2 193.2 L337.3 189.8 L335.5 192.6 L329.8 192.2 L329.3 199.1 L324.0 202.2 L319.5 206.8 L311.8 211.7 L304.9 213.6 L301.4 216.3 L298.7 216.7 L294.6 221.6 L292.3 226.9 L288.1 230.0 L282.3 231.1 L275.7 235.7 L273.3 238.9 L272.9 242.6 L270.8 243.5", "M270.8 243.5 L270.8 245.8 L264.6 254.1 L264.1 256.9 L259.9 259.2 L253.6 265.8 L249.4 277.1 L250.1 279.2 L249.4 281.9 L245.7 286.0 L246.6 288.7 L245.7 292.1 L244.2 294.0 L241.8 293.8 L238.9 298.7 L237.6 298.7"], "Jhelum": ["M325.2 161.4 L324.2 161.1 L323.8 163.4", "M303.1 188.6 L304.7 192.0 L304.1 193.2", "M323.8 163.4 L318.0 166.6 L310.1 168.5 L303.8 165.9 L299.9 162.5 L301.3 170.9 L302.7 173.4 L302.5 180.6 L303.8 182.5 L302.5 186.9 L303.1 188.6", "M342.3 185.4 L338.4 181.8 L333.8 172.4 L332.3 172.0 L325.9 164.7 L325.2 161.4", "M304.1 193.2 L304.0 194.2 L306.7 195.7 L306.9 197.4 L301.7 204.4 L288.4 208.6 L284.0 211.2 L281.3 211.3 L276.0 215.1 L273.0 222.4 L273.2 227.3 L271.4 230.3 L270.2 238.4 L270.8 243.5"], "Indus": ["M285.0 155.1 L286.6 163.7 L286.2 166.8 L283.4 168.9", "M283.4 168.9 L281.8 170.8 L278.1 170.6 L273.0 172.7 L272.9 177.1 L269.7 176.5 L268.2 177.6 L265.0 185.9 L261.6 187.7 L261.1 189.8 L262.3 192.1 L261.5 196.1 L255.5 199.7 L254.7 203.9 L252.8 206.2 L253.1 211.9 L243.3 230.0 L241.0 237.3 L240.4 241.8 L241.9 249.6 L240.0 254.0 L242.2 260.0 L240.6 265.8 L242.1 276.5 L237.5 284.2 L239.4 289.4 L237.8 294.1 L238.0 298.1 L233.7 301.8 L231.7 301.8 L229.5 305.0 L224.4 308.4 L224.1 310.0 L218.2 312.2 L214.0 318.9 L210.6 319.3 L209.7 321.4 L207.7 321.0 L204.2 323.9 L202.0 323.7 L201.3 326.0 L199.6 325.7 L200.2 328.7 L198.2 330.3 L200.3 331.9 L199.8 332.8 L196.6 333.9 L194.1 330.7 L193.4 332.7 L186.9 335.1 L185.6 336.7 L186.4 341.4 L183.8 341.7 L182.4 343.8 L183.6 345.5 L181.2 346.2 L181.6 348.6 L178.6 351.8 L177.2 351.9 L176.4 360.2 L177.5 363.9 L176.7 366.8 L177.8 369.8 L181.6 372.4 L182.1 375.1 L187.8 381.2 L186.3 383.6 L188.6 385.4 L187.8 388.3 L186.1 389.6 L186.9 395.2 L185.8 397.1 L187.3 398.8 L185.7 399.1 L184.9 403.2 L183.5 402.3 L182.1 403.9 L182.2 405.7 L180.1 405.8 L178.5 411.3 L179.4 413.0 L178.2 414.6 L178.5 416.7 L175.7 417.5 L176.2 419.2 L174.4 419.5 L175.2 421.6 L174.0 421.2 L173.3 423.6 L171.5 424.0 L171.7 425.4", "M391.6 168.9 L375.0 162.6 L369.6 156.9 L363.7 154.2 L361.2 151.6 L361.1 146.6 L354.6 141.2 L352.9 136.6 L348.3 137.3 L342.2 132.9 L341.3 130.4 L336.1 130.0 L331.4 127.1 L328.5 126.8 L328.1 123.8 L326.0 124.3 L326.0 131.9 L321.0 134.7 L315.6 135.0 L306.6 131.9 L296.8 131.5 L295.8 138.7 L287.5 144.5 L286.9 147.8 L289.5 149.9 L286.0 151.6 L285.0 155.1", "M179.7 429.8 L179.4 427.9 L178.2 428.1", "M171.4 429.9 L173.2 429.0 L172.8 426.4"], "Beas": ["M360.8 225.4 L358.2 223.7 L354.9 223.4", "M382.8 215.9 L381.1 224.1 L382.9 229.7 L377.1 230.0 L376.9 228.4 L371.4 225.1 L369.5 225.0 L363.4 228.1 L360.8 225.4", "M354.9 223.4 L349.8 221.2 L349.4 219.7 L347.2 220.5 L346.2 222.2 L345.9 229.9 L339.2 236.5 L334.2 243.7"], "Kabul": ["M247.3 168.0 L253.3 169.8 L258.4 170.6 L264.4 171.1 L267.3 170.9 L271.0 172.4 L275.7 177.0"]};
  Object.keys(RIVERS).forEach((name) => {
    RIVERS[name].forEach((d) => svgEl("path", { d, class: "river" + (name === "Indus" ? " river-main" : "") }, geo));
  });
  [["River Indus", 214, 338, 62], ["Jhelum", 300, 196, 38], ["Chenab", 296, 238, 48], ["Ravi", 322, 230, 42], ["Sutlej", 282, 278, 50], ["Kabul River", 262, 168, -8]]
    .forEach(([name, x, y, rot]) => {
      const g = counter(svgEl("g", null, geo), x, y, rot, fadeBetween(0, 0.1, 5, 9));
      const t = svgEl("text", { class: "river-label", "text-anchor": "middle" }, g);
      t.textContent = name;
    });
  const deco = svgEl("g", { class: "geo-deco" }, geo);
  let mountainPath = "";
  for (let i = 0; i < 46; i++) {
    const mx = 58 + ((i * 61) % 250), my = 104 + ((i * 43) % 150);
    if (mx > 210 && my > 190) continue;
    mountainPath += "M" + (mx - 9) + " " + (my + 7) + " L" + mx + " " + (my - 8) + " L" + (mx + 9) + " " + (my + 7) + " Z ";
  }
  svgEl("path", { d: mountainPath, class: "mountain" }, deco);
  let desertPath = "";
  for (let i = 0; i < 70; i++) {
    const dx = 196 + ((i * 29) % 96), dy = 292 + ((i * 41) % 118);
    desertPath += "M" + (dx - 1.5) + " " + dy + " a1.5 1.5 0 1 0 3 0 a1.5 1.5 0 1 0 -3 0 ";
  }
  svgEl("path", { d: desertPath, class: "desert-dot" }, deco);
  [["GILGIT-BALTISTAN", 318, 104], ["AJK", 356, 150], ["KHYBER PAKHTUNKHWA", 232, 146], ["PUNJAB", 272, 262], ["BALOCHISTAN", 122, 306], ["SINDH", 182, 362]]
    .forEach(([name, x, y]) => {
      const g = counter(svgEl("g", null, geo), x, y, 0, fadeBetween(0, 0.1, 3.2, 6));
      const t = svgEl("text", { class: "province-label" + (name.length > 12 ? " province-label-long" : "") }, g);
      t.textContent = name;
    });

  // Real roads: dark asphalt, white edge lines, dashed centre lane, shields + names along the road.
  const ll2 = (lat, lng) => [157 + (lng - 67.0011) * 22.15, 406 - (lat - 24.8608) * 25.7];
  const cityPt = (id) => { const c = cityById(id); return c ? [c.x, c.y] : null; };
  const ROUTES = [
    ["GT Road (N-5)", [cityPt("karachi"), ll2(25.4,68.37), ll2(26.24,68.41), ll2(27.53,68.76), ll2(27.71,68.86), ll2(28.42,70.30), ll2(29.40,71.68), cityPt("multan"), ll2(30.67,73.11), cityPt("lahore"), cityPt("gujranwala"), ll2(32.57,74.08), ll2(32.93,73.73), cityPt("rawalpindi"), cityPt("islamabad"), ll2(33.99,72.93), ll2(34.01,71.98), cityPt("peshawar")]],
    ["Motorway M-2", [cityPt("lahore"), ll2(32.07,73.69), ll2(32.30,72.35), ll2(32.93,72.85), cityPt("islamabad")]],
    ["Motorway M-3 / M-4", [cityPt("lahore"), ll2(31.45,73.71), cityPt("faisalabad"), ll2(31.27,72.32), cityPt("multan")]],
    ["Indus Highway (N-55)", [ll2(27.71,68.86), ll2(28.28,68.45), ll2(29.10,70.33), ll2(30.05,70.63), ll2(31.83,70.90), ll2(32.99,70.60), cityPt("peshawar")]],
    ["Quetta Road (N-65)", [ll2(27.71,68.86), ll2(29.54,67.88), cityPt("quetta")]],
    ["RCD Highway (N-25)", [cityPt("karachi"), ll2(25.03,66.88), ll2(25.81,66.62), ll2(27.80,66.61), ll2(29.03,66.59), cityPt("quetta"), ll2(30.92,66.45)]],
    ["Makran Coastal (N-10)", [cityPt("karachi"), ll2(25.21,64.63), ll2(25.27,63.47), ll2(25.12,62.32)]],
    ["Karakoram Highway", [cityPt("islamabad"), ll2(34.15,73.22), ll2(35.42,74.10), ll2(35.92,74.31), ll2(36.32,74.65)]],
    ["Sialkot Road", [cityPt("gujranwala"), ll2(32.44,74.12), cityPt("sialkot"), ll2(32.10,74.87)]],
    ["Swat Expressway", [cityPt("peshawar"), ll2(34.20,72.05), ll2(34.77,72.36)]],
    ["Zhob Road (N-50)", [cityPt("quetta"), ll2(30.37,68.60), ll2(31.34,69.45), ll2(31.83,70.90)]],
    ["Multan–Quetta (N-70)", [cityPt("multan"), ll2(30.05,70.63), ll2(29.90,69.52), ll2(30.37,68.60), cityPt("quetta")]]
  ];
  ROUTES.forEach(([name, ptsArr]) => {
    const clean = ptsArr.filter(Boolean);
    if (clean.length < 2) return;
    const d = "M" + clean.map((pt) => pt[0].toFixed(1) + " " + pt[1].toFixed(1)).join(" L");
    svgEl("path", { d, class: "road-sidewalk" }, world);
    svgEl("path", { d, class: "road-asphalt" }, world);
    svgEl("path", { d, class: "road-centre" }, world);
    const mid = clean[Math.floor(clean.length / 2)], prev = clean[Math.max(0, Math.floor(clean.length / 2) - 1)];
    let ang = Math.atan2(mid[1] - prev[1], mid[0] - prev[0]) * 180 / Math.PI;
    if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    const g = counter(svgEl("g", { class: "road-name" }, world), mid[0], mid[1] - 4, ang, fadeBetween(1.6, 2.6, 9, 14));
    const t = svgEl("text", { "text-anchor": "middle" }, g);
    t.textContent = name;
  });
  [["M-2", 292, 200], ["N-5", 232, 330], ["M-9", 168, 398], ["N-25", 128, 352], ["KKH", 302, 142], ["M-3", 296, 248], ["N-55", 222, 292], ["N-10", 96, 402]].forEach(([name, x, y]) => {
    const g = counter(svgEl("g", { class: "highway-shield" }, world), x, y, 0, fadeBetween(1.1, 1.8, 8, 12));
    svgEl("rect", { x: -14, y: -8, width: 28, height: 15, rx: 4 }, g);
    const t = svgEl("text", { y: 3.5 }, g);
    t.textContent = name;
  });
  // Har konay mein abaadi: 96 real towns (real lat/lng projected) with 3D block clusters,
  // plus village scatter around towns and across the populated plains (clipped to Pakistan).
  const ll = (lat, lng) => [157 + (lng - 67.0011) * 22.15, 406 - (lat - 24.8608) * 25.7];
  const TOWNS = [["Bahawalpur", 29.4, 71.68, 2], ["Rahim Yar Khan", 28.42, 70.3, 2], ["Sahiwal", 30.67, 73.11, 2], ["Okara", 30.81, 73.45, 1], ["Sheikhupura", 31.71, 73.98, 2], ["Kasur", 31.12, 74.45, 2], ["Jhang", 31.27, 72.32, 2], ["Sargodha", 32.08, 72.67, 2], ["Gujrat", 32.57, 74.08, 2], ["Jhelum", 32.93, 73.73, 1], ["Attock", 33.77, 72.36, 1], ["Chakwal", 32.93, 72.85, 1], ["Mianwali", 32.58, 71.54, 1], ["Bhakkar", 31.63, 71.07, 1], ["Layyah", 30.96, 70.94, 1], ["Dera Ghazi Khan", 30.05, 70.63, 2], ["Rajanpur", 29.1, 70.33, 1], ["Khanewal", 30.3, 71.93, 1], ["Vehari", 30.04, 72.35, 1], ["Pakpattan", 30.34, 73.39, 1], ["Bahawalnagar", 29.99, 73.25, 1], ["Lodhran", 29.53, 71.63, 1], ["Muzaffargarh", 30.07, 71.19, 1], ["Toba Tek Singh", 30.97, 72.48, 1], ["Hafizabad", 32.07, 73.69, 1], ["Mandi Bahauddin", 32.59, 73.49, 1], ["Narowal", 32.1, 74.87, 1], ["Wazirabad", 32.44, 74.12, 1], ["Khushab", 32.3, 72.35, 1], ["Chiniot", 31.72, 72.98, 1], ["Nankana Sahib", 31.45, 73.71, 1], ["Murree", 33.91, 73.39, 1], ["Hyderabad", 25.4, 68.37, 3], ["Sukkur", 27.71, 68.86, 2], ["Larkana", 27.56, 68.22, 2], ["Nawabshah", 26.24, 68.41, 2], ["Mirpur Khas", 25.53, 69.01, 1], ["Jacobabad", 28.28, 68.45, 1], ["Shikarpur", 27.96, 68.64, 1], ["Khairpur", 27.53, 68.76, 1], ["Dadu", 26.73, 67.78, 1], ["Thatta", 24.75, 67.92, 1], ["Badin", 24.66, 68.84, 1], ["Sanghar", 26.05, 68.95, 1], ["Umerkot", 25.36, 69.74, 1], ["Mithi", 24.74, 69.8, 1], ["Ghotki", 28.0, 69.32, 1], ["Kashmore", 28.43, 69.58, 1], ["Tando Allahyar", 25.46, 68.72, 1], ["Kotri", 25.37, 68.31, 1], ["Mardan", 34.2, 72.05, 2], ["Mingora", 34.77, 72.36, 2], ["Abbottabad", 34.15, 73.22, 2], ["Mansehra", 34.33, 73.2, 1], ["Kohat", 33.59, 71.44, 2], ["Bannu", 32.99, 70.6, 1], ["Dera Ismail Khan", 31.83, 70.9, 2], ["Swabi", 34.12, 72.47, 1], ["Nowshera", 34.01, 71.98, 1], ["Charsadda", 34.15, 71.74, 1], ["Haripur", 33.99, 72.93, 1], ["Chitral", 35.85, 71.79, 1], ["Dir", 35.2, 71.87, 1], ["Tank", 32.22, 70.38, 1], ["Karak", 33.12, 71.1, 1], ["Hangu", 33.53, 71.06, 1], ["Gwadar", 25.12, 62.32, 2], ["Turbat", 26.0, 63.05, 1], ["Khuzdar", 27.8, 66.61, 1], ["Hub", 25.03, 66.88, 2], ["Chaman", 30.92, 66.45, 1], ["Zhob", 31.34, 69.45, 1], ["Loralai", 30.37, 68.6, 1], ["Sibi", 29.54, 67.88, 1], ["Mastung", 29.8, 66.85, 1], ["Kalat", 29.03, 66.59, 1], ["Panjgur", 26.97, 64.1, 1], ["Pasni", 25.27, 63.47, 1], ["Ormara", 25.21, 64.63, 1], ["Dera Bugti", 29.03, 69.16, 1], ["Nushki", 29.55, 66.02, 1], ["Dalbandin", 28.89, 64.41, 1], ["Kharan", 28.58, 65.42, 1], ["Uthal", 25.81, 66.62, 1], ["Barkhan", 29.9, 69.52, 1], ["Dera Allah Yar", 28.57, 68.21, 1], ["Dera Murad Jamali", 28.54, 68.23, 1], ["Gilgit", 35.92, 74.31, 2], ["Skardu", 35.3, 75.63, 1], ["Karimabad (Hunza)", 36.32, 74.65, 1], ["Chilas", 35.42, 74.1, 1], ["Muzaffarabad", 34.37, 73.47, 2], ["Mirpur", 33.15, 73.75, 2], ["Kotli", 33.51, 73.9, 1], ["Rawalakot", 33.86, 73.76, 1], ["Bagh", 33.98, 73.77, 1], ["Bhimber", 32.97, 74.07, 1]];
  const hab = svgEl("g", { id: "habitationLayer", "clip-path": "url(#pkClip)" }, world);
  const vil = svgEl("g", { id: "villageLayer", "clip-path": "url(#pkClip)" }, world);
  const vrand = rng(987654);
  let vpath = "";
  TOWNS.forEach(([name, lat, lng, tier]) => {
    const [x, y] = ll(lat, lng);
    const n = 26 + tier * 30;
    for (let i = 0; i < n; i++) {
      const a = vrand() * Math.PI * 2, rr = Math.pow(vrand(), 1.6) * (3.2 + tier * 2.4);
      const vx = x + Math.cos(a) * rr * 1.25, vy = y + Math.sin(a) * rr;
      vpath += "M" + vx.toFixed(1) + " " + vy.toFixed(1) + " l.55 .4 l-.55 .4 l-.55 -.4 Z ";
    }
  });
  // Plains villages: Punjab/Sindh/KP valley density (clipped to land).
  for (let i = 0; i < 900; i++) {
    const vx = 175 + vrand() * 185, vy = 150 + vrand() * 275;
    if (vx < 235 && vy > 300 && vrand() < .75) continue; // Thar / Cholistan sparse
    if (vx < 205 && vy < 250) continue;
    vpath += "M" + vx.toFixed(1) + " " + vy.toFixed(1) + " l.5 .36 l-.5 .36 l-.5 -.36 Z ";
  }
  for (let i = 0; i < 420; i++) {
    const vx = 42 + vrand() * 150, vy = 235 + vrand() * 180;
    vpath += "M" + vx.toFixed(1) + " " + vy.toFixed(1) + " l.55 .4 l-.55 .4 l-.55 -.4 Z ";
  }
  for (let i = 0; i < 260; i++) {
    const vx = 225 + vrand() * 140, vy = 96 + vrand() * 85;
    vpath += "M" + vx.toFixed(1) + " " + vy.toFixed(1) + " l.55 .4 l-.55 .4 l-.55 -.4 Z ";
  }
  svgEl("path", { d: vpath, class: "village-dots" }, vil);
  const townPaths = { l: "", r: "", t: "" };
  const polyPath = (arr) => "M" + arr.map((pt) => pt[0].toFixed(2) + " " + pt[1].toFixed(2)).join(" L") + " Z ";
  TOWNS.forEach(([name, lat, lng, tier]) => {
    const [x, y] = ll(lat, lng);
    const rand = rng(hashSeed(name));
    const blocks = 4 + tier * 3;
    for (let i = 0; i < blocks; i++) {
      const bx = x + (rand() - .5) * (3.4 + tier * 1.8), by = y + (rand() - .5) * (2.2 + tier);
      const w = .55 + rand() * .5, h = .7 + rand() * (0.8 + tier * .55);
      townPaths.l += polyPath([[bx - w, by], [bx, by + w * .5], [bx, by + w * .5 - h], [bx - w, by - h]]);
      townPaths.r += polyPath([[bx, by + w * .5], [bx + w, by], [bx + w, by - h], [bx, by + w * .5 - h]]);
      townPaths.t += polyPath([[bx, by - w * .5 - h], [bx + w, by - h], [bx, by + w * .5 - h], [bx - w, by - h]]);
    }
    const lg = counter(svgEl("g", { class: "town-marker" }, world), x, y, 0,
      tier >= 2 ? fadeBetween(0.9, 1.5, 15, 24) : fadeBetween(2.2, 3.4, 15, 24));
    svgEl("circle", { r: tier >= 3 ? 3.6 : 2.6, class: "town-core" }, lg);
    const t = svgEl("text", { x: 7, y: 3, class: "town-label" + (tier >= 2 ? " town-label-big" : "") }, lg);
    t.textContent = name;
  });

  svgEl("path", { d: townPaths.l, class: "town-block-l" }, hab);
  svgEl("path", { d: townPaths.r, class: "town-block-r" }, hab);
  svgEl("path", { d: townPaths.t, class: "town-block-t" }, hab);

  // City detail embedded in world space at each city's real location.
  state.cities.forEach((c) => {
    if (c.id === state.city) drawCityDetail(world, c);
  });
  const __town = (state.places || []).find((c) => c.id === state.city);
  if (__town) drawCityDetail(world, __town);

  // City markers on top, counter-scaled; click flies camera there (no scene switch).
  state.cities.forEach((c) => {
    const g = svgEl("g", { class: "city-marker", tabindex: "0", role: "button", "aria-label": c.name + ", " + countFor(c.id) + " buildings, " + cityCapacity(c) + " plots" }, world);
    counter(g, c.x, c.y, 0, fadeBetween(0, 0.1, 13, 22));
    svgEl("circle", { r: 13 + Math.min(10, countFor(c.id) * 2), class: "halo" }, g);
    svgEl("circle", { r: 6, class: "core" }, g);
    const label = svgEl("text", { x: c.dx || 12, y: 1 + (c.dy || 0), "text-anchor": c.anchor || "start" }, g);
    label.textContent = c.name;
    const count = svgEl("text", { x: c.dx || 12, y: 15 + (c.dy || 0), "text-anchor": c.anchor || "start", class: "count" }, g);
    count.textContent = countFor(c.id) + " buildings · " + cityCapacity(c) + " plots";
    g.addEventListener("click", () => selectCity(c.id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectCity(c.id); } });
  });

  stage.appendChild(svg);
  window.__worldSvg = svg;
}

const SVGNS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs, parent) {
  const n = document.createElementNS(SVGNS, tag);
  if (attrs) Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
  if (parent) parent.appendChild(n);
  return n;
}
function hashSeed(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
function rng(seed) { let s = seed || 1; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const ISO_C = [0, 0];
function rotGrid(gx, gy) {
  const a = (state.orbit || 0) * Math.PI / 180;
  const dx = gx - ISO_C[0], dy = gy - ISO_C[1];
  return [ISO_C[0] + dx * Math.cos(a) - dy * Math.sin(a), ISO_C[1] + dx * Math.sin(a) + dy * Math.cos(a)];
}
const iso = (gx, gy) => { const r = rotGrid(gx, gy); return [(r[0] - r[1]) * 74, (r[0] + r[1]) * 37]; };
const pts = (arr) => arr.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function drawTree(parent, x, y, s, rand) {
  const g = svgEl("g", { class: "tree" }, parent);
  svgEl("ellipse", { cx: x + 4 * s, cy: y + 2 * s, rx: 11 * s, ry: 4 * s, fill: "rgba(0,0,0,.35)" }, g);
  svgEl("line", { x1: x, y1: y, x2: x, y2: y - 13 * s, stroke: "#4a3a28", "stroke-width": 2.4 * s, "stroke-linecap": "round" }, g);
  const greens = ["#14532d", "#166534", "#1d7a43"];
  [[0, -22, 11], [-8, -15, 8], [8, -15, 8], [0, -13, 9]].forEach((c, i) => {
    svgEl("circle", { cx: x + c[0] * s, cy: y + c[1] * s, r: c[2] * s, fill: greens[(i + Math.floor(rand() * 3)) % 3], opacity: .95 }, g);
  });
  svgEl("circle", { cx: x - 3 * s, cy: y - 25 * s, r: 3.4 * s, fill: "rgba(74,222,128,.35)" }, g);
}

function drawStreetlight(parent, x, y, flip) {
  const g = svgEl("g", { class: "streetlight" }, parent);
  svgEl("circle", { cx: x + flip * 13, cy: y - 44, r: 17, fill: "url(#lampGlow)" }, g);
  svgEl("line", { x1: x, y1: y, x2: x, y2: y - 42, stroke: "#3f4346", "stroke-width": 2.6, "stroke-linecap": "round" }, g);
  svgEl("line", { x1: x, y1: y - 42, x2: x + flip * 13, y2: y - 45, stroke: "#3f4346", "stroke-width": 2.4, "stroke-linecap": "round" }, g);
  svgEl("circle", { cx: x + flip * 14, cy: y - 45, r: 3.2, fill: "#fde68a" }, g);
  svgEl("ellipse", { cx: x + flip * 8, cy: y + 2, rx: 15, ry: 4.5, fill: "rgba(251,191,36,.10)" }, g);
}

function drawCar(parent, x, y, color, flip) {
  const g = svgEl("g", { class: "car", transform: "translate(" + x + " " + y + ") scale(" + flip + " 1)" }, parent);
  svgEl("ellipse", { cx: 2, cy: 7, rx: 27, ry: 6, fill: "rgba(0,0,0,.4)" }, g);
  svgEl("polygon", { points: pts([[-24, 2], [-16, -6], [14, -6], [25, 1], [22, 6], [-20, 6]]), fill: color }, g);
  svgEl("polygon", { points: pts([[-11, -6], [-5, -13], [9, -13], [15, -6]]), fill: "#20262a" }, g);
  svgEl("polygon", { points: pts([[-4, -12], [1, -12], [1, -7], [-8, -7]]), fill: "rgba(186,230,253,.35)" }, g);
  svgEl("polygon", { points: pts([[3, -12], [8, -12], [12, -7], [3, -7]]), fill: "rgba(186,230,253,.28)" }, g);
  [[-14, 6], [15, 6]].forEach((w) => {
    svgEl("circle", { cx: w[0], cy: w[1], r: 4.6, fill: "#0b0c0d", stroke: "#3f4346", "stroke-width": 1.4 }, g);
  });
  svgEl("circle", { cx: 24, cy: 1, r: 2, fill: "#fde68a" }, g);
}

function faceWindows(parent, topA, topB, h, rand, litRatio, dim) {
  const floors = Math.max(2, Math.floor((h - 34) / 17));
  const cols = 3;
  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < cols; c++) {
      const u0 = 0.14 + c * 0.27, u1 = u0 + 0.16;
      const v0 = (12 + f * 17) / h, v1 = v0 + 9 / h;
      const q = [lerp(topA, topB, u0), lerp(topA, topB, u1), lerp(topA, topB, u1), lerp(topA, topB, u0)];
      q[0][1] += v0 * h; q[1][1] += v0 * h; q[2][1] += v1 * h; q[3][1] += v1 * h;
      const lit = rand() < litRatio;
      svgEl("polygon", {
        points: pts(q),
        fill: lit ? (rand() < .25 ? "#fde68a" : "#fbbf24") : "rgba(148,184,196,.20)",
        opacity: lit ? (dim ? .55 : .92) : .8
      }, parent);
    }
  }
}

function drawBuilding(parent, cx, cy, opt) {
  const rand = rng(opt.seed);
  const a = opt.a, b = a / 2, h = opt.h;
  const top = [cx, cy - b], right = [cx + a, cy], bottom = [cx, cy + b], left = [cx - a, cy];
  const tTop = [top[0], top[1] - h], tRight = [right[0], right[1] - h], tBottom = [bottom[0], bottom[1] - h], tLeft = [left[0], left[1] - h];
  const g = svgEl("g", { class: opt.cls || "" }, parent);

  const sh = state.mode === "day" ? [-30, 12, .30] : [14, 7, .38];
  svgEl("polygon", { points: pts([[left[0] + sh[0], left[1] + sh[1]], [bottom[0] + sh[0] + 8, bottom[1] + sh[1] + 2], [right[0] + sh[0] + 14, right[1] + sh[1] - 1], [bottom[0] + sh[0] + 16, bottom[1] + sh[1] - 9]]), fill: "rgba(0,0,0," + sh[2] + ")" }, g);

  const tone = opt.tone;
  svgEl("polygon", { points: pts([tLeft, tBottom, bottom, left]), fill: tone[0], stroke: "rgba(255,255,255,.10)", "stroke-width": .7 }, g);
  svgEl("polygon", { points: pts([tBottom, tRight, right, bottom]), fill: tone[1], stroke: "rgba(255,255,255,.12)", "stroke-width": .7 }, g);

  svgEl("polygon", { points: pts([tLeft, tBottom, [tBottom[0], tBottom[1] + h * .45], [tLeft[0], tLeft[1] + h * .45]]), fill: "rgba(255,255,255,.07)" }, g);
  svgEl("polygon", { points: pts([[tBottom[0], tBottom[1] + h * .62], [tRight[0], tRight[1] + h * .62], right, bottom]), fill: "rgba(0,0,0,.20)" }, g);
  svgEl("line", { x1: tBottom[0], y1: tBottom[1], x2: bottom[0], y2: bottom[1], stroke: "rgba(255,255,255,.30)", "stroke-width": 1.6 }, g);
  svgEl("line", { x1: tLeft[0], y1: tLeft[1], x2: left[0], y2: left[1], stroke: "rgba(0,0,0,.35)", "stroke-width": 1.2 }, g);
  faceWindows(g, tLeft, tBottom, h, rand, opt.lit, opt.dim);
  faceWindows(g, tBottom, tRight, h, rand, opt.lit, opt.dim);
  // Floor slab lines + corner columns: proper building structure.
  for (let fy = 34; fy < h - 8; fy += 34) {
    svgEl("line", { x1: tLeft[0], y1: tLeft[1] + fy, x2: tBottom[0], y2: tBottom[1] + fy, stroke: "rgba(255,255,255,.13)", "stroke-width": 1.6 }, g);
    svgEl("line", { x1: tBottom[0], y1: tBottom[1] + fy, x2: tRight[0], y2: tRight[1] + fy, stroke: "rgba(255,255,255,.10)", "stroke-width": 1.6 }, g);
  }
  [tLeft, tRight].forEach((tp) => svgEl("line", { x1: tp[0], y1: tp[1], x2: tp[0], y2: tp[1] + h, stroke: "rgba(0,0,0,.4)", "stroke-width": 3 }, g));
  // Entrance: steps + canopy at the front corner.
  svgEl("polygon", { points: pts([[bottom[0] - 30, bottom[1] + 4], [bottom[0] + 30, bottom[1] + 4], [bottom[0] + 40, bottom[1] + 14], [bottom[0] - 40, bottom[1] + 14]]), fill: "rgba(0,0,0,.45)" }, g);
  svgEl("polygon", { points: pts([[bottom[0] - 24, bottom[1] - 30], [bottom[0] + 24, bottom[1] - 30], [bottom[0] + 34, bottom[1] - 20], [bottom[0] - 34, bottom[1] - 20]]), fill: opt.accent || "#16a34a", opacity: .92 }, g);
  svgEl("rect", { x: bottom[0] - 11, y: bottom[1] - 30, width: 22, height: 30, fill: "#0d2b18", stroke: "rgba(74,222,128,.55)", "stroke-width": 1 }, g);

  if (opt.shop || ["shop","restaurant","salon","clinic"].includes(opt.style)) {
    const bandL = [lerp(tLeft, tBottom, .04), lerp(tLeft, tBottom, .96), lerp(tLeft, tBottom, .96), lerp(tLeft, tBottom, .04)];
    bandL[0][1] += h - 27; bandL[1][1] += h - 27; bandL[2][1] += h - 2; bandL[3][1] += h - 2;
    const bandR = [lerp(tBottom, tRight, .04), lerp(tBottom, tRight, .96), lerp(tBottom, tRight, .96), lerp(tBottom, tRight, .04)];
    bandR[0][1] += h - 27; bandR[1][1] += h - 27; bandR[2][1] += h - 2; bandR[3][1] += h - 2;
    svgEl("polygon", { points: pts(bandL), fill: "#14181a" }, g);
    svgEl("polygon", { points: pts(bandR), fill: "#1a1f22" }, g);
    [.12, .42, .72].forEach((u) => {
      const q = [lerp(tLeft, tBottom, u), lerp(tLeft, tBottom, u + .2), lerp(tLeft, tBottom, u + .2), lerp(tLeft, tBottom, u)];
      q[0][1] += h - 21; q[1][1] += h - 21; q[2][1] += h - 5; q[3][1] += h - 5;
      svgEl("polygon", { points: pts(q), fill: "rgba(167,243,208,.30)", stroke: "rgba(255,255,255,.18)", "stroke-width": .6 }, g);
    });
    const door = [lerp(tBottom, tRight, .4), lerp(tBottom, tRight, .62), lerp(tBottom, tRight, .62), lerp(tBottom, tRight, .4)];
    door[0][1] += h - 22; door[1][1] += h - 22; door[2][1] += h - 1; door[3][1] += h - 1;
    svgEl("polygon", { points: pts(door), fill: "#0d2b18", stroke: "rgba(74,222,128,.5)", "stroke-width": .8 }, g);
    const awnL = [lerp(tLeft, tBottom, .02), lerp(tLeft, tBottom, .98)];
    awnL[0][1] += h - 28; awnL[1][1] += h - 28;
    const awnL2 = [[awnL[1][0] - 9, awnL[1][1] + 6], [awnL[0][0] - 9, awnL[0][1] + 6]];
    svgEl("polygon", { points: pts([awnL[0], awnL[1], awnL2[0], awnL2[1]]), fill: opt.accent || opt.awning }, g);
    const awnR = [lerp(tBottom, tRight, .02), lerp(tBottom, tRight, .98)];
    awnR[0][1] += h - 28; awnR[1][1] += h - 28;
    const awnR2 = [[awnR[1][0] + 9, awnR[1][1] + 6], [awnR[0][0] + 9, awnR[0][1] + 6]];
    svgEl("polygon", { points: pts([awnR[0], awnR[1], awnR2[0], awnR2[1]]), fill: opt.accent || opt.awning, opacity: .88 }, g);
    for (let i = 1; i < 6; i++) {
      const p1 = lerp(awnL[0], awnL[1], i / 6), p2 = lerp(awnL2[1], awnL2[0], i / 6);
      svgEl("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: "rgba(255,255,255,.35)", "stroke-width": 2 }, g);
      const p3 = lerp(awnR[0], awnR[1], i / 6), p4 = lerp(awnR2[1], awnR2[0], i / 6);
      svgEl("line", { x1: p3[0], y1: p3[1], x2: p4[0], y2: p4[1], stroke: "rgba(255,255,255,.30)", "stroke-width": 2 }, g);
    }
  }

  svgEl("polygon", { points: pts([tTop, tRight, tBottom, tLeft]), fill: tone[2], stroke: "rgba(255,255,255,.20)", "stroke-width": .9 }, g);
  const par = [[cx, cy - b * .86 - h - 7], [cx + a * .86, cy - h - 7], [cx, cy + b * .86 - h - 7], [cx - a * .86, cy - h - 7]];
  svgEl("polygon", { points: pts([par[3], par[2], [par[2][0], par[2][1] + 7], [par[3][0], par[3][1] + 7]]), fill: "rgba(0,0,0,.30)" }, g);
  svgEl("polygon", { points: pts([par[2], par[1], [par[1][0], par[1][1] + 7], [par[2][0], par[2][1] + 7]]), fill: "rgba(0,0,0,.18)" }, g);
  svgEl("polygon", { points: pts(par), fill: tone[2], stroke: "rgba(255,255,255,.28)", "stroke-width": 1 }, g);
  const inner = [[cx, cy - b * .72 - h], [cx + a * .72, cy - h], [cx, cy + b * .72 - h], [cx - a * .72, cy - h]];
  svgEl("polygon", { points: pts(inner), fill: "none", stroke: "rgba(0,0,0,.28)", "stroke-width": 2 }, g);

  if (rand() < .8) {
    const tx = cx - a * .34, ty = cy - h - 2;
    svgEl("polygon", { points: pts([[tx - 8, ty - 13], [tx + 8, ty - 13], [tx + 8, ty], [tx - 8, ty]]), fill: "#26292c" }, g);
    svgEl("ellipse", { cx: tx, cy: ty - 13, rx: 8, ry: 3.4, fill: "#3a3e41" }, g);
    svgEl("line", { x1: tx - 8, y1: ty - 7, x2: tx + 8, y2: ty - 7, stroke: "rgba(255,255,255,.14)", "stroke-width": 1 }, g);
  }
  if (rand() < .85) {
    const ax = cx + a * .3, ay = cy - h + 2;
    svgEl("polygon", { points: pts([[ax - 9, ay], [ax, ay - 4.5], [ax + 9, ay], [ax, ay + 4.5]]), fill: "#43484c" }, g);
    svgEl("polygon", { points: pts([[ax - 9, ay], [ax, ay + 4.5], [ax, ay + 10], [ax - 9, ay + 5.5]]), fill: "#2c3033" }, g);
    svgEl("polygon", { points: pts([[ax, ay + 4.5], [ax + 9, ay], [ax + 9, ay + 5.5], [ax, ay + 10]]), fill: "#363b3f" }, g);
  }
  if (rand() < .4) {
    const px = cx + a * .08, py = cy - h - b * .3;
    svgEl("line", { x1: px, y1: py, x2: px, y2: py - 17, stroke: "#555b60", "stroke-width": 1.6 }, g);
    svgEl("circle", { cx: px, cy: py - 18, r: 2, fill: "#f87171", class: "beacon" }, g);
  }
  const accent = opt.accent || "#d97706";
  if (opt.boardName) {
    // Name board on BOTH visible faces — parha jaye har angle se, plus rooftop billboard.
    const label = opt.boardName.length > 22 ? opt.boardName.slice(0, 21) + "…" : opt.boardName;
    [[tLeft, tBottom, 26.565], [tBottom, tRight, -26.565]].forEach(([pA, pB, ang]) => {
      const mid = lerp(pA, pB, .5);
      const bg = svgEl("g", { transform: "translate(" + mid[0].toFixed(1) + " " + (mid[1] + 20).toFixed(1) + ") rotate(" + ang + ") scale(1 .62)" }, g);
      const bw = Math.min(150, Math.max(86, label.length * 7.4 + 18));
      svgEl("rect", { x: -bw / 2, y: -15, width: bw, height: 30, rx: 5, class: "facade-board-bg", stroke: accent }, bg);
      const bt = svgEl("text", { x: 0, y: 6, "text-anchor": "middle", class: "facade-board-text" }, bg);
      bt.textContent = label;
    });
  }
  if (opt.style === "clinic") {
    const bx = cx, by2 = cy - h * .58;
    svgEl("rect", { x: bx - 5, y: by2 - 16, width: 10, height: 32, rx: 2, fill: "#f4f4f5" }, g);
    svgEl("rect", { x: bx - 16, y: by2 - 5, width: 32, height: 10, rx: 2, fill: "#f4f4f5" }, g);
    svgEl("rect", { x: bx - 3, y: by2 - 13, width: 6, height: 26, fill: "#dc2626" }, g);
    svgEl("rect", { x: bx - 13, y: by2 - 3, width: 26, height: 6, fill: "#dc2626" }, g);
  } else if (opt.style === "restaurant") {
    [[-a - 16, 14], [a + 14, 18]].forEach((u) => {
      svgEl("line", { x1: cx + u[0], y1: cy + u[1], x2: cx + u[0], y2: cy + u[1] - 24, stroke: "#78716c", "stroke-width": 2 }, g);
      svgEl("path", { d: "M " + (cx + u[0] - 17) + " " + (cy + u[1] - 22) + " Q " + (cx + u[0]) + " " + (cy + u[1] - 40) + " " + (cx + u[0] + 17) + " " + (cy + u[1] - 22) + " Z", fill: accent, opacity: .92 }, g);
      svgEl("ellipse", { cx: cx + u[0], cy: cy + u[1] + 2, rx: 11, ry: 3.6, fill: "#e7e5e4", opacity: .85 }, g);
    });
    for (let i = 0; i < 5; i++) {
      const p1 = lerp(tLeft, tBottom, .08 + i * .21);
      svgEl("circle", { cx: p1[0], cy: p1[1] + h - 34, r: 2.6, fill: "#fde68a", class: "detail-only" }, g);
    }
  } else if (opt.style === "salon") {
    const stripe = [lerp(tBottom, tRight, .06), lerp(tBottom, tRight, .94)];
    svgEl("line", { x1: stripe[0][0], y1: stripe[0][1] + h * .42, x2: stripe[1][0], y2: stripe[1][1] + h * .42, stroke: accent, "stroke-width": 5, opacity: .9 }, g);
    const sc = svgEl("text", { x: cx + a * .48, y: cy - h * .55, "text-anchor": "middle", fill: "#f4f4f5", "font-size": 20 }, g);
    sc.textContent = "✂";
  } else if (opt.style === "office") {
    for (let i = 1; i < 4; i++) {
      const p1 = lerp(tLeft, tBottom, i / 4), p2 = lerp(tBottom, tRight, i / 4);
      svgEl("line", { x1: p1[0], y1: p1[1] + 6, x2: p1[0], y2: p1[1] + h - 8, stroke: "rgba(186,230,253,.28)", "stroke-width": 2 }, g);
      svgEl("line", { x1: p2[0], y1: p2[1] + 6, x2: p2[0], y2: p2[1] + h - 8, stroke: "rgba(186,230,253,.20)", "stroke-width": 2 }, g);
    }
    svgEl("rect", { x: cx - 22, y: cy - h - b - 12, width: 44, height: 9, rx: 3, fill: accent, opacity: .9 }, g);
  } else if (opt.style === "warehouse") {
    const door = [lerp(tBottom, tRight, .22), lerp(tBottom, tRight, .82), lerp(tBottom, tRight, .82), lerp(tBottom, tRight, .22)];
    door[0][1] += h - 44; door[1][1] += h - 44; door[2][1] += h - 1; door[3][1] += h - 1;
    svgEl("polygon", { points: pts(door), fill: "#2b2f33", stroke: "rgba(255,255,255,.25)" }, g);
    for (let i = 1; i < 5; i++) {
      const q1 = lerp(door[0], door[3], i / 5), q2 = lerp(door[1], door[2], i / 5);
      svgEl("line", { x1: q1[0], y1: q1[1], x2: q2[0], y2: q2[1], stroke: "rgba(255,255,255,.22)", "stroke-width": 1.6 }, g);
    }
    svgEl("polygon", { points: pts([[cx - a - 12, cy + 16], [cx - a + 8, cy + 6], [cx - a + 20, cy + 16], [cx - a, cy + 24]]), fill: accent, opacity: .85 }, g);
  }
  return { g, roofY: cy - b - h, cx };
}

function drawSignboard(parent, cx, roofY, name, selected, meta, accent, logo) {
  const g = svgEl("g", { class: "signboard" + (selected ? " selected" : "") }, parent);
  const label = name.length > 26 ? name.slice(0, 25) + "…" : name;
  const w = Math.min(430, Math.max(210, label.length * 16 + 88));
  const by = roofY - 72;
  svgEl("line", { x1: cx - w * .3, y1: roofY + 4, x2: cx - w * .3, y2: by + 48, stroke: "#4b5156", "stroke-width": 3 }, g);
  svgEl("line", { x1: cx + w * .3, y1: roofY + 4, x2: cx + w * .3, y2: by + 48, stroke: "#4b5156", "stroke-width": 2.6 }, g);
  svgEl("rect", { x: cx - w / 2, y: by - 8, width: w, height: 62, rx: 11, class: "board-bg", stroke: accent || "rgba(255,255,255,.75)" }, g);
  if (logo) {
    const im = svgEl("image", { x: cx - w / 2 + 7, y: by + 6, width: 38, height: 38, class: "board-logo" }, g);
    im.setAttribute("href", logo);
  } else {
    svgEl("circle", { cx: cx - w / 2 + 26, cy: by + 25, r: 17, fill: accent || "#16a34a", class: "board-letter-bg" }, g);
    const lt = svgEl("text", { x: cx - w / 2 + 26, y: by + 32, "text-anchor": "middle", class: "board-letter" }, g);
    lt.textContent = (name || "?").trim().charAt(0).toUpperCase();
  }
  const t = svgEl("text", { x: cx + 26, y: by + 34, "text-anchor": "middle", class: "board-text" }, g);
  t.textContent = label;
  if (meta) {
    const m = svgEl("text", { x: cx, y: by + 70, "text-anchor": "middle", class: "biz-meta" }, g);
    m.textContent = meta;
  }
}

const RETAIL = ["Restaurant/Food", "Electronics", "Salon/Beauty", "Clothing", "Grocery", "Education", "Automotive", "Retail/Shop", "Pharmacy", "Jewellery", "Furniture"];
const TONES = [
  ["#2c3033", "#3a3f42", "#4d5357"],
  ["#332c26", "#423a32", "#574d42"],
  ["#28313a", "#36424c", "#48565f"],
  ["#2f2f31", "#3d3d40", "#515154"],
  ["#2b332a", "#394236", "#4d594a"]
];
const AWNINGS = ["#15803d", "#0f766e", "#b45309", "#334155", "#7f1d1d"];

function drawCrane(parent, x, y) {
  const g = svgEl("g", { class: "crane" }, parent);
  svgEl("ellipse", { cx: x + 6, cy: y + 3, rx: 34, ry: 7, fill: "rgba(0,0,0,.4)" }, g);
  svgEl("rect", { x: x - 9, y: y - 6, width: 18, height: 7, rx: 2, fill: "#3a3e41" }, g);
  for (let i = 0; i < 7; i++) {
    const yy = y - 6 - i * 19;
    svgEl("line", { x1: x - 5, y1: yy, x2: x - 5, y2: yy - 19, stroke: "#d97706", "stroke-width": 2.4 }, g);
    svgEl("line", { x1: x + 5, y1: yy, x2: x + 5, y2: yy - 19, stroke: "#d97706", "stroke-width": 2.4 }, g);
    svgEl("line", { x1: x - 5, y1: yy, x2: x + 5, y2: yy - 19, stroke: "#b45309", "stroke-width": 1.4 }, g);
    svgEl("line", { x1: x + 5, y1: yy, x2: x - 5, y2: yy - 19, stroke: "#b45309", "stroke-width": 1.4 }, g);
  }
  const topY = y - 139;
  svgEl("polygon", { points: pts([[x - 8, topY], [x + 8, topY], [x, topY - 15]]), fill: "#d97706" }, g);
  svgEl("line", { x1: x - 34, y1: topY + 2, x2: x + 74, y2: topY + 2, stroke: "#f59e0b", "stroke-width": 3.4, "stroke-linecap": "round" }, g);
  for (let i = 0; i < 6; i++) {
    svgEl("line", { x1: x + 6 + i * 12, y1: topY + 2, x2: x + 12 + i * 12, y2: topY - 5, stroke: "#b45309", "stroke-width": 1.3 }, g);
  }
  svgEl("line", { x1: x, y1: topY - 14, x2: x + 70, y2: topY + 2, stroke: "rgba(255,255,255,.45)", "stroke-width": 1.1 }, g);
  svgEl("line", { x1: x, y1: topY - 14, x2: x - 32, y2: topY + 2, stroke: "rgba(255,255,255,.45)", "stroke-width": 1.1 }, g);
  svgEl("rect", { x: x - 40, y: topY + 2, width: 13, height: 17, rx: 2, fill: "#57534e" }, g);
  svgEl("rect", { x: x + 2, y: topY + 4, width: 15, height: 13, rx: 2, fill: "#292524", stroke: "rgba(255,255,255,.2)" }, g);
  svgEl("rect", { x: x + 5, y: topY + 7, width: 9, height: 6, fill: "rgba(167,243,208,.5)" }, g);
  svgEl("line", { x1: x + 62, y1: topY + 2, x2: x + 62, y2: topY + 52, stroke: "rgba(255,255,255,.65)", "stroke-width": 1.2, "stroke-dasharray": "3 2" }, g);
  svgEl("polygon", { points: pts([[x + 50, topY + 52], [x + 74, topY + 52], [x + 74, topY + 60], [x + 50, topY + 60]]), fill: "#78716c" }, g);
  svgEl("line", { x1: x + 50, y1: topY + 56, x2: x + 74, y2: topY + 56, stroke: "#57534e", "stroke-width": 1.4 }, g);
  svgEl("circle", { cx: x, cy: topY - 16, r: 2.2, fill: "#f87171", class: "beacon" }, g);
}

function drawEmptyPlot(parent, cx, cy, opt) {
  const g = svgEl("g", {
    class: "plot3d", tabindex: "0", role: "button",
    "aria-label": "Khaali plot, " + opt.area + ", " + opt.cityName + " — apna business yahan add karo"
  }, parent);
  svgEl("polygon", { points: pts([[cx - 84, cy], [cx, cy + 42], [cx, cy + 54], [cx - 84, cy + 12]]), fill: state.mode === "day" ? "#8a9a7d" : "#11161a" }, g);
  svgEl("polygon", { points: pts([[cx, cy + 42], [cx + 84, cy], [cx + 84, cy + 12], [cx, cy + 54]]), fill: state.mode === "day" ? "#9db08e" : "#161d20" }, g);
  svgEl("polygon", { points: pts([[cx, cy - 42], [cx + 84, cy], [cx, cy + 42], [cx - 84, cy]]), fill: state.mode === "day" ? (opt.crane ? "#d6c7a8" : "#bbd3ae") : (opt.crane ? "#2a241c" : "#1c2420"), stroke: "rgba(255,255,255,.45)", "stroke-width": 1.1, "stroke-dasharray": "5 3" }, g);
  svgEl("polygon", { points: pts([[cx, cy - 32], [cx + 64, cy], [cx, cy + 32], [cx - 64, cy]]), fill: state.mode === "day" ? (opt.crane ? "#e2d3b3" : "#cde0c0") : (opt.crane ? "#33291d" : "#232d28"), opacity: .85 }, g);
  const fence = [[cx - 84, cy], [cx, cy + 42], [cx + 84, cy]];
  for (let seg = 0; seg < 2; seg++) {
    for (let i = 0; i <= 4; i++) {
      const p = lerp(fence[seg], fence[seg + 1], i / 4);
      svgEl("line", { x1: p[0], y1: p[1], x2: p[0], y2: p[1] - 13, stroke: "#6b7280", "stroke-width": 2, "stroke-linecap": "round" }, g);
    }
    [6, 12].forEach((hh) => {
      svgEl("line", { x1: fence[seg][0], y1: fence[seg][1] - hh, x2: fence[seg + 1][0], y2: fence[seg + 1][1] - hh, stroke: "rgba(156,163,175,.65)", "stroke-width": 1.2 }, g);
    });
  }
  if (opt.crane) {
    drawCrane(g, cx - 46, cy + 10);
    [[18, 12], [30, 6], [8, 16]].forEach((b) => {
      svgEl("polygon", { points: pts([[cx + b[0] - 8, cy + b[1]], [cx + b[0], cy + b[1] - 4], [cx + b[0] + 8, cy + b[1]], [cx + b[0], cy + b[1] + 4]]), fill: "#57534e" }, g);
    });
    svgEl("polygon", { points: pts([[cx + 26, cy + 18], [cx + 38, cy + 6], [cx + 50, cy + 18]]), fill: "#44403c" }, g);
  } else {
    const rp = rng(opt.seed);
    drawTree(g, cx - 30, cy + 6, .8, rp);
    drawTree(g, cx + 34, cy + 2, .62, rp);
    [[-12, 14], [10, 18], [22, 12]].forEach((t) => {
      svgEl("circle", { cx: cx + t[0], cy: cy + t[1], r: 3, fill: "#22c55e", opacity: .5 }, g);
    });
  }
  if (!opt.fullBoard) {
    svgEl("circle", { cx, cy: cy - 34, r: 17, class: "plot-plus-bg" }, g);
    const plus = svgEl("text", { x: cx, y: cy - 27, "text-anchor": "middle", class: "plot-plus" }, g);
    plus.textContent = "+";
    const openSmall = () => openModal("business", { city: opt.cityId, area: opt.area, plot: opt.plotKey });
    g.addEventListener("click", openSmall);
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSmall(); } });
    return g;
  }
  const by = cy - (opt.crane ? 128 : 104);
  const bx = cx + (opt.crane ? 34 : 0);
  svgEl("line", { x1: bx - 42, y1: cy - 8, x2: bx - 42, y2: by + 46, stroke: "#4b5156", "stroke-width": 2.8 }, g);
  svgEl("line", { x1: bx + 42, y1: cy - 8, x2: bx + 42, y2: by + 46, stroke: "#4b5156", "stroke-width": 2.8 }, g);
  svgEl("rect", { x: bx - 96, y: by, width: 192, height: 52, rx: 10, class: "plot-board-bg" }, g);
  const t1 = svgEl("text", { x: bx, y: by + 24, "text-anchor": "middle", class: "plot-board-title" }, g);
  t1.textContent = "Your Business Here";
  const t2 = svgEl("text", { x: bx, y: by + 43, "text-anchor": "middle", class: "plot-board-sub" }, g);
  t2.textContent = opt.area + " · Add karo →";
  const open = () => openModal("business", { city: opt.cityId, area: opt.area, plot: opt.plotKey });
  g.addEventListener("click", open);
  g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  return g;
}

function drawCityGate(parent, cityName, gx, gy) {
  const g = svgEl("g", { class: "city-gate", "aria-hidden": "true" }, parent);
  const cx = gx == null ? 500 : gx, baseY = gy == null ? 502 : gy, topY = baseY - 94, half = 132;
  svgEl("ellipse", { cx, cy: baseY + 2, rx: half + 34, ry: 12, fill: "rgba(0,0,0,.45)" }, g);
  [-1, 1].forEach((side) => {
    const px = cx + side * half;
    svgEl("polygon", { points: pts([[px - 17, baseY], [px - 13, topY + 16], [px + 13, topY + 16], [px + 17, baseY]]), fill: "#232628", stroke: "rgba(255,255,255,.16)" }, g);
    svgEl("polygon", { points: pts([[px - 13, topY + 16], [px, topY + 8], [px + 13, topY + 16], [px, topY + 24]]), fill: "#34383b" }, g);
    svgEl("rect", { x: px - 4, y: topY + 44, width: 8, height: 34, rx: 4, fill: "rgba(74,222,128,.85)", class: "gate-light" }, g);
    svgEl("circle", { cx: px, cy: topY + 4, r: 5, fill: "#22c55e" }, g);
    svgEl("circle", { cx: px, cy: topY + 4, r: 11, fill: "rgba(34,197,94,.22)" }, g);
  });
  svgEl("path", { d: "M " + (cx - half) + " " + (topY + 26) + " Q " + cx + " " + (topY - 22) + " " + (cx + half) + " " + (topY + 26), fill: "none", stroke: "#2c3033", "stroke-width": 13, "stroke-linecap": "round" }, g);
  svgEl("path", { d: "M " + (cx - half) + " " + (topY + 26) + " Q " + cx + " " + (topY - 22) + " " + (cx + half) + " " + (topY + 26), fill: "none", stroke: "rgba(74,222,128,.55)", "stroke-width": 2, "stroke-linecap": "round" }, g);
  const label = cityName.toUpperCase() + " — BUSINESS CITY";
  const w = Math.max(210, label.length * 11.5 + 44);
  svgEl("rect", { x: cx - w / 2, y: topY - 34, width: w, height: 40, rx: 10, class: "gate-board-bg" }, g);
  const t = svgEl("text", { x: cx, y: topY - 8, "text-anchor": "middle", class: "gate-board-text" }, g);
  t.textContent = label;
}

const STYLE_DIMS = {
  shop: { a: 72, hMul: 1.35 }, restaurant: { a: 78, hMul: 1.1 }, salon: { a: 68, hMul: 1.4 },
  clinic: { a: 74, hMul: 1.5 }, office: { a: 64, hMul: 1.95 }, warehouse: { a: 92, hMul: .75 }
};
/* Procedural unlimited city grid: base capacity 132–208 plots per major city,
   expanding outward automatically as plots fill. Slots generated on demand. */
function cityBaseGrid(city) {
  if (city.id === "karachi" || city.id === "lahore") return { cols: 16, rows: 13 };
  if (["islamabad", "rawalpindi", "faisalabad", "multan", "peshawar"].includes(city.id)) return { cols: 14, rows: 12 };
  return { cols: 12, rows: 11 };
}
function cityGrid(city) {
  const base = cityBaseGrid(city);
  let cols = base.cols, rows = base.rows;
  const need = countFor(city.id) + 36;
  let turn = 0;
  while (cols * rows < need) { if (turn++ % 2 === 0) cols++; else rows++; }
  return { cols, rows, capacity: cols * rows };
}
function cityCapacity(city) { return cityGrid(city).capacity; }
const plotKey = (gx, gy) => gx.toFixed(2) + "," + gy.toFixed(2);
function citySlots(city) {
  const { cols, rows } = cityGrid(city);
  const slots = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const gx = (col - (cols - 1) / 2) * PLOT_STEP;
    const gy = (row - (rows - 1) / 2) * PLOT_STEP;
    slots.push({ gx, gy, col, row, key: plotKey(gx, gy) });
  }
  return slots;
}
function businessSlotMap(city, list) {
  const slots = citySlots(city);
  const byKey = new Map(slots.map((s) => [s.key, s]));
  const centreFirst = slots.slice().sort((a, b) => (a.gx * a.gx + a.gy * a.gy) - (b.gx * b.gx + b.gy * b.gy));
  const map = new Map();
  list.forEach((b) => {
    let key = b.plot || state.plotByBusiness[b.id];
    if (!key || !byKey.has(key) || map.has(key)) {
      const free = centreFirst.find((s) => !map.has(s.key));
      key = free ? free.key : null;
    }
    if (key) map.set(key, b);
  });
  return map;
}
function slotForBusiness(city, b) {
  const list = state.businesses.filter((x) => x.city === city.id);
  const map = businessSlotMap(city, list);
  let found = null;
  map.forEach((biz, key) => { if (biz.id === b.id) { const [gx, gy] = key.split(",").map(Number); found = { gx, gy, key }; } });
  return found || { gx: 0, gy: 0, key: plotKey(0, 0) };
}

/* Real famous areas at approx real relative positions (east/north km from centre)
   with the real main road connecting them. Positions are approximate, not surveyed. */
const AREA_GEO = {
  sialkot: { "Cantt": [2.6, 2.2, "Khawaja Safdar Road"], "Paris Road": [0.7, -0.2, "Paris Road"], "Saddar": [0, 0.4, "Saddar Bazaar Road"], "Kashmir Road": [-1.6, 1.2, "Kashmir Road"], "Daska Road": [-2.2, -2.6, "Daska Road"], "Model Town": [-2.4, 0.2, "Model Town Road"] },
  lahore: { "Walled City": [-4.2, 3.2, "Circular Road"], "Gulberg": [1.2, 0.2, "Main Boulevard Gulberg"], "Model Town": [-0.6, -4.2, "Model Town Link Road"], "Johar Town": [-3.4, -4.4, "Khayaban-e-Firdousi"], "DHA": [5.2, -3.0, "DHA Main Boulevard"], "Bahria Town": [6.8, -6.2, "Bahria Town Boulevard"] },
  karachi: { "Saddar": [0, 0.4, "M.A. Jinnah Road"], "Clifton": [-3.2, -3.0, "Khayaban-e-Iqbal"], "DHA": [2.2, -4.2, "Khayaban-e-Ittehad"], "Gulshan-e-Iqbal": [4.4, 3.2, "University Road"], "North Nazimabad": [-1.2, 5.2, "Shahrah-e-Noor Jahan"], "Korangi": [7.2, -1.2, "Korangi Road"] },
  islamabad: { "Blue Area": [0.4, 0, "Jinnah Avenue"], "F-7": [-2.2, 1.6, "Margalla Road"], "F-10": [-4.4, 0.2, "Khayaban-e-Iqbal"], "G-9": [-3.2, -2.2, "Ibn-e-Sina Road"], "G-11": [-6.2, -1.2, "Srinagar Highway"], "I-8": [3.2, -2.2, "Faizabad Interchange"], "DHA Phase 2": [6.2, -5.2, "Islamabad Expressway"] },
  rawalpindi: { "Saddar": [0, 0, "Mall Road"], "Satellite Town": [-1.2, 3.2, "Murree Road"], "Chaklala": [3.4, 1.2, "Airport Road"], "Bahria Town": [4.4, -5.2, "GT Road"], "Adiala Road": [-1.2, -4.2, "Adiala Road"], "Raja Bazaar": [-2.2, 1.2, "Raja Bazaar Road"] },
  faisalabad: { "D Ground": [0.2, -0.6, "D Ground Main Road"], "Kohinoor City": [2.4, 0.2, "Jaranwala Road"], "Madina Town": [2.2, 2.4, "Susan Road"], "Jinnah Colony": [-2.4, 0.2, "Jinnah Colony Road"], "Peoples Colony": [-0.4, 2.2, "Peoples Colony Road"], "Canal Road": [3.4, -2.2, "Canal Road"] },
  multan: { "Cantt": [2.4, 2.2, "Cantt Road"], "Gulgasht": [0.2, 3.2, "Gulgasht Avenue"], "Bosan Road": [-2.4, 2.2, "Bosan Road"], "Shah Rukn-e-Alam": [0.2, -3.4, "Shah Rukn-e-Alam Road"], "Old City": [-0.6, 0.2, "Hussain Agahi Road"] },
  peshawar: { "Saddar": [0.4, -0.4, "Saddar Road"], "University Town": [-3.2, 1.2, "University Road"], "Hayatabad": [-6.4, 0.2, "Ring Road"], "Gulbahar": [2.6, 1.6, "Gulbahar Road"], "Ring Road": [0.4, -3.2, "Ring Road"] },
  quetta: { "Cantt": [2.6, 1.2, "Cantt Road"], "Jinnah Road": [0, 0.2, "Jinnah Road"], "Brewery Road": [-3.2, 0.4, "Brewery Road"], "Sariab Road": [-0.6, -3.2, "Sariab Road"] },
  gujranwala: { "Satellite Town": [2.6, 0.6, "Satellite Town Road"], "GT Road": [0, 1.2, "GT Road"], "Model Town": [-2.6, 0.2, "Model Town Road"], "Wapda Town": [0.4, -3.2, "Wapda Town Road"], "Civil Lines": [-1.2, 2.2, "Civil Lines Road"] }
};
function areaGeo(city, area) {
  const m = AREA_GEO[city.id];
  if (m && m[area]) return m[area];
  const i = Math.max(0, city.areas.indexOf(area));
  const a = i * 1.047;
  return [Math.cos(a) * 3, Math.sin(a) * 3, ""];
}

function areaSector(city, area) {
  const { cols, rows } = cityGrid(city);
  const n = city.areas.length;
  const sCols = n <= 4 ? 2 : 3, sRows = Math.ceil(n / sCols);
  const i = Math.max(0, city.areas.indexOf(area));
  const gxMin = -(cols - 1) / 2 * PLOT_STEP, gyMin = -(rows - 1) / 2 * PLOT_STEP;
  const gw = cols * PLOT_STEP / sCols, gh = rows * PLOT_STEP / sRows;
  return { gx: gxMin + (i % sCols) * gw, gy: gyMin + Math.floor(i / sCols) * gh, gw, gh, index: i };
}
function areaLocalCenter(city, area) {
  const g = areaGeo(city, area);
  return [g[0] * 430, -g[1] * 270];
}
function nearestArea(city, lx, ly) {
  let best = city.areas[0], bd = 1e18;
  city.areas.forEach((a) => {
    const c = areaLocalCenter(city, a);
    const d = (c[0] - lx) ** 2 + (c[1] - ly) ** 2;
    if (d < bd) { bd = d; best = a; }
  });
  return best;
}

function drawCityDetail(world, city) {
  const g = svgEl("g", { class: "city-detail", "data-city": city.id, transform: "translate(" + city.x + " " + city.y + ") scale(" + DETAIL_SCALE + ")" }, world);
  g.style.display = "none";
  const items = [];
  const { cols, rows, capacity } = cityGrid(city);
  const gxMin = -(cols - 1) / 2 * PLOT_STEP, gxMax = -gxMin;
  const gyMin = -(rows - 1) / 2 * PLOT_STEP, gyMax = -gyMin;
  const m = PLOT_STEP * 1.15;
  const corners = [iso(gxMin - m, gyMin - m), iso(gxMax + m, gyMin - m), iso(gxMax + m, gyMax + m), iso(gxMin - m, gyMax + m)];
  svgEl("polygon", { points: pts([corners[3], corners[2], [corners[2][0], corners[2][1] + 110], [corners[3][0], corners[3][1] + 110]]), fill: state.mode === "day" ? "#a8a499" : "#0b0c0d" }, g);
  svgEl("polygon", { points: pts([corners[1], corners[2], [corners[2][0], corners[2][1] + 110], [corners[1][0], corners[1][1] + 110]]), fill: state.mode === "day" ? "#b8b4a8" : "#101214" }, g);
  svgEl("polygon", { points: pts(corners), fill: state.mode === "day" ? "#d6d3c8" : "#232a2e", stroke: "rgba(255,255,255,.16)", "stroke-width": 3 }, g);

  // Streets: one path for the minor grid, avenues every 3 blocks.
  let minor = "", avenue = "";
  for (let col = 0; col <= cols; col++) {
    const gx = gxMin - PLOT_STEP / 2 + col * PLOT_STEP;
    const a = iso(gx, gyMin - m), b = iso(gx, gyMax + m);
    const seg = "M" + a[0].toFixed(0) + " " + a[1].toFixed(0) + "L" + b[0].toFixed(0) + " " + b[1].toFixed(0);
    if (col % 3 === 0) avenue += seg; else minor += seg;
  }
  for (let row = 0; row <= rows; row++) {
    const gy = gyMin - PLOT_STEP / 2 + row * PLOT_STEP;
    const a = iso(gxMin - m, gy), b = iso(gxMax + m, gy);
    const seg = "M" + a[0].toFixed(0) + " " + a[1].toFixed(0) + "L" + b[0].toFixed(0) + " " + b[1].toFixed(0);
    if (row % 3 === 0) avenue += seg; else minor += seg;
  }
  svgEl("path", { d: minor, class: "street-sidewalk" }, g);
  svgEl("path", { d: avenue, class: "avenue-sidewalk" }, g);
  svgEl("path", { d: minor, class: "street-minor" }, g);
  svgEl("path", { d: avenue, class: "street-avenue" }, g);
  svgEl("path", { d: minor, class: "street-centre" }, g);
  svgEl("path", { d: avenue, class: "avenue-centre" }, g);
  // Zebra crossings at avenue intersections.
  let zebraPath = "";
  for (let col = 0; col <= cols; col += 3) for (let row = 0; row <= rows; row += 3) {
    const gx = gxMin - PLOT_STEP / 2 + col * PLOT_STEP, gy = gyMin - PLOT_STEP / 2 + row * PLOT_STEP;
    const c0 = iso(gx, gy);
    for (let i = -2; i <= 2; i++) {
      zebraPath += "M" + (c0[0] + i * 17 - 26) + " " + (c0[1] - 13) + " L" + (c0[0] + i * 17 + 26) + " " + (c0[1] + 13) + " ";
    }
  }
  svgEl("path", { d: zebraPath, class: "crosswalk" }, g);

  // Real main roads from city centre to each real area (approx positions).
  city.areas.forEach((area) => {
    const c = areaLocalCenter(city, area);
    const road = areaGeo(city, area)[2];
    if (Math.hypot(c[0], c[1]) > 60) {
      svgEl("line", { x1: 0, y1: 0, x2: c[0], y2: c[1], class: "main-road-sidewalk" }, g);
      svgEl("line", { x1: 0, y1: 0, x2: c[0], y2: c[1], class: "main-road-casing" }, g);
      svgEl("line", { x1: 0, y1: 0, x2: c[0], y2: c[1], class: "main-road" }, g);
      svgEl("line", { x1: 0, y1: 0, x2: c[0], y2: c[1], class: "main-road-dash" }, g);
      if (road) {
        let ang = Math.atan2(c[1], c[0]) * 180 / Math.PI;
        if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
        const rl = svgEl("text", { x: c[0] * .55, y: c[1] * .55 - 14, "text-anchor": "middle", class: "road-name-label", transform: "rotate(" + ang.toFixed(1) + " " + (c[0] * .55) + " " + (c[1] * .55 - 14) + ")" }, g);
        rl.textContent = road;
      }
    }
  });
  // Area districts at approx real positions.
  const tints = ["rgba(34,197,94,.10)", "rgba(245,158,11,.10)", "rgba(56,189,248,.10)", "rgba(244,114,182,.09)", "rgba(45,212,191,.10)", "rgba(250,204,21,.09)", "rgba(96,165,250,.10)"];
  city.areas.forEach((area, i) => {
    const center = areaLocalCenter(city, area);
    const dg = svgEl("g", { class: "area-district" + (state.area === area && state.city === city.id ? " active" : ""), "data-area": area, tabindex: "0", role: "button", "aria-label": area + " area dekho" }, g);
    svgEl("ellipse", { cx: center[0], cy: center[1], rx: 330, ry: 185, fill: tints[i % tints.length], class: "area-district-fill" }, dg);
    const cnt = state.businesses.filter((b) => b.city === city.id && b.area === area).length;
    const label = svgEl("text", { x: center[0], y: center[1] - 150, "text-anchor": "middle", class: "area-district-label" }, dg);
    label.textContent = area.toUpperCase();
    const sub = svgEl("text", { x: center[0], y: center[1] - 96, "text-anchor": "middle", class: "area-district-sub" }, dg);
    sub.textContent = cnt ? cnt + (cnt === 1 ? " building" : " buildings") : "khaali plots";
    dg.addEventListener("click", () => { state.city = city.id; selectArea(state.area === area ? null : area); });
    dg.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); state.city = city.id; selectArea(state.area === area ? null : area); } });
  });

  const q = state.query.toLowerCase();
  const list = state.businesses.filter((b) => b.city === city.id
    && (state.category === "All" || b.category === state.category)
    && (!q || [b.name, b.category, b.area, city.name].join(" ").toLowerCase().includes(q)));
  const bizSlots = businessSlotMap(city, list);
  const slots = citySlots(city);
  const parkKeys = new Set([plotKey(gxMin, gyMin), plotKey(gxMax, gyMax)]);
  let plotIndex = 0;
  const drawables = slots.slice().sort((p, qq) => { const rp = rotGrid(p.gx, p.gy), rq = rotGrid(qq.gx, qq.gy); return (rp[0] + rp[1]) - (rq[0] + rq[1]); });
  drawables.forEach((s) => {
    const c = iso(s.gx, s.gy);
    const w = worldOfLocal(city, c[0], c[1]);
    const b = bizSlots.get(s.key);
    let node;
    if (parkKeys.has(s.key) && !b) {
      node = svgEl("g", { class: "park-plot" }, g);
      svgEl("polygon", { points: pts([[c[0], c[1] - 40], [c[0] + 80, c[1]], [c[0], c[1] + 40], [c[0] - 80, c[1]]]), fill: state.mode === "day" ? "#a7c796" : "#15241b", stroke: "rgba(255,255,255,.10)" }, node);
      const rp = rng(hashSeed(city.id + "park" + s.key));
      [[-34, 4, 1.15], [0, -10, 1.35], [34, 5, 1.05], [-14, 16, .9], [18, 18, .85]].forEach((t) => drawTree(node, c[0] + t[0], c[1] + t[1], t[2], rp));
    } else if (b) {
      const seed = hashSeed(b.id + b.name);
      const style = b.buildingStyle || "shop";
      const dims = STYLE_DIMS[style] || STYLE_DIMS.shop;
      node = svgEl("g", {
        class: "biz3d" + (state.selected === b.id ? " selected" : "") + (state.area && state.city === city.id && b.area !== state.area ? " dimmed" : "") + (state.area && state.city === city.id && b.area === state.area ? " area-hit" : ""),
        tabindex: "0", role: "button", "data-business-id": b.id,
        "aria-label": b.name + ", " + b.area + ", " + b.category
      }, g);
      const built = drawBuilding(node, c[0], c[1], {
        seed, a: dims.a, h: Math.max(90, Math.min(340, (b.height || 118) * dims.hMul)),
        tone: TONES[seed % TONES.length], lit: .62, dim: false,
        shop: RETAIL.includes(b.category), awning: AWNINGS[seed % AWNINGS.length],
        style, accent: b.accent, boardName: b.boardName || b.name
      });
      drawSignboard(node, c[0], built.roofY, b.boardName || b.name, state.selected === b.id, b.area + " · " + b.category + (displayBadgeFor(b) ? " · " + displayBadgeFor(b).icon + " " + displayBadgeFor(b).label : ""), b.accent, b.logo);
      node.addEventListener("click", () => selectBusiness(b.id, true));
      node.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectBusiness(b.id, true); } });
    } else {
      // Empty plot: simple tile for most, full "Your Business Here" board occasionally.
      const area = nearestArea(city, c[0], c[1]);
      if (plotIndex % 14 === 0) {
        node = drawEmptyPlot(g, c[0], c[1], {
          cityId: city.id, cityName: city.name, area,
          crane: plotIndex === 14, fullBoard: true, seed: hashSeed(city.id + "plot" + s.key), plotKey: s.key
        });
      } else {
        node = svgEl("g", { class: "plot3d plot-simple", tabindex: "0", role: "button", "aria-label": "Khaali plot, " + area + ", " + city.name + " — apna business yahan add karo" }, g);
        svgEl("polygon", { points: pts([[c[0] - 84, c[1]], [c[0], c[1] + 42], [c[0], c[1] + 52], [c[0] - 84, c[1] + 10]]), fill: state.mode === "day" ? "#8a9a7d" : "#11161a" }, node);
        svgEl("polygon", { points: pts([[c[0], c[1] + 42], [c[0] + 84, c[1]], [c[0] + 84, c[1] + 10], [c[0], c[1] + 52]]), fill: state.mode === "day" ? "#9db08e" : "#161d20" }, node);
        svgEl("polygon", { points: pts([[c[0], c[1] - 42], [c[0] + 84, c[1]], [c[0], c[1] + 42], [c[0] - 84, c[1]]]), fill: state.mode === "day" ? "#cde0c0" : "#2a3830", stroke: "rgba(255,255,255,.35)", "stroke-width": 1.1, "stroke-dasharray": "5 3" }, node);
        svgEl("circle", { cx: c[0], cy: c[1] - 6, r: 15, class: "plot-plus-bg" }, node);
        const plus = svgEl("text", { x: c[0], y: c[1] + 1, "text-anchor": "middle", class: "plot-plus" }, node);
        plus.textContent = "+";
        const open = () => openModal("business", { city: city.id, area, plot: s.key });
        node.addEventListener("click", open);
        node.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
      }
      plotIndex++;
    }
    items.push({ node, wx: w[0], wy: w[1], _vis: true });
  });

  [[gxMin + 1, gyMax + .6, 1], [gxMax - 1, gyMax + .6, -1], [0, gyMin - .6, 1]].forEach((l) => {
    const p = iso(l[0], l[1]); drawStreetlight(g, p[0], p[1], l[2]);
  });
  const car1 = iso(gxMin + 3, gyMax + .55); drawCar(g, car1[0], car1[1] + 5, "#374151", 1);
  const car2 = iso(gxMax - 3, gyMax + .55); drawCar(g, car2[0], car2[1] + 4, "#7f1d1d", -1);
  const gatePos = iso(0, gyMax + 1.7);
  drawCityGate(g, city.name, gatePos[0], gatePos[1] + 26);
  const cap = svgEl("text", { x: 0, y: iso(0, gyMax + 2.6)[1] + 60, "text-anchor": "middle", class: "city-capacity-label" }, g);
  cap.textContent = capacity + " plots · " + countFor(city.id) + " buildings · plots unlimited — sheher barhta jayega";
  window.__cityDetails.push({ city, g, items });
  return g;
}

function renderStage() {
  renderUnified();
  applyCamera();
  renderMapOverlay();
}
function renderBreadcrumb() {
  const nav = $("breadcrumb"); if (!nav) return;
  nav.textContent = "";
  const band = zoomLevelName();
  const mk = (label, fn, current) => {
    const b = el("button", "crumb" + (current ? " current" : ""), label);
    b.type = "button";
    if (current) b.setAttribute("aria-current", "page");
    if (fn) b.addEventListener("click", fn);
    nav.appendChild(b);
  };
  const sep = () => nav.appendChild(el("span", "crumb-sep", "›"));
  mk("Pakistan", () => goCountry(), !state.city);
  if (state.city) {
    sep();
    const city = cityById(state.city);
    mk(city ? city.name : state.city, () => selectCity(state.city), !state.area);
    if (state.area) { sep(); mk(state.area, null, true); }
  }
  sep();
  const lvl = el("span", "crumb crumb-level", band);
  nav.appendChild(lvl);
}
function renderMapOverlay() {
  renderBreadcrumb();
  const city = state.city ? cityById(state.city) : null;
  const r = camRatio();
  $("stageTitle").textContent = city ? city.name + (state.area ? " — " + state.area : "") : "Pakistan";
  $("stageSub").textContent = city
    ? "Is sheher mein " + countFor(city.id) + " businesses · " + cityCapacity(city) + " plots (unlimited) · khaali plot lo ya board par click karo"
    : "Drag karke poora Pakistan ghoomo, zoom karke sheher ke andar jao — koi sheher select karna zaroori nahi.";
  const prog = $("cityProgress");
  if (prog) {
    prog.hidden = !city;
    if (city) {
      const n = countFor(city.id);
      const goal = Math.max(10, Math.ceil((n + 1) / 10) * 10);
      $("cityProgressFill").style.width = Math.min(100, Math.round(n / goal * 100)) + "%";
      $("cityProgressText").textContent = n + " / " + goal + " — sheher barh raha hai";
    }
  }
  $("feedTitle").textContent = city ? city.name + " feed" : "City feed";
  const stage = $("stage");
  stage.querySelectorAll(".area-zones,.empty-banner").forEach((n) => n.remove());
  state.__ovShown = !!(city && r >= 6);
  if (!city || r < 6) return;
  const zones = el("div", "area-zones");
  zones.setAttribute("aria-label", city.name + " areas");
  city.areas.forEach((a) => {
    const n = state.businesses.filter((b) => b.city === city.id && b.area === a).length;
    const chip = el("button", "area-zone" + (state.area === a ? " active" : ""), a + (n ? " · " + n : ""));
    chip.type = "button";
    chip.setAttribute("aria-pressed", state.area === a ? "true" : "false");
    chip.addEventListener("click", () => selectArea(state.area === a ? null : a));
    zones.appendChild(chip);
  });
  stage.appendChild(zones);
  if (!countFor(city.id)) {
    const empty = el("div", "empty-banner");
    empty.append(el("strong", null, "Is sheher mein abhi koi building nahi — "),
      el("span", null, cityCapacity(city) + " khaali plots tayyar hain, pehli building tumhari ho sakti hai."));
    const cta = el("button", "btn primary small", "+ Apna business list karo");
    cta.type = "button";
    cta.addEventListener("click", () => openModal("business", { city: city.id }));
    empty.appendChild(cta);
    stage.appendChild(empty);
  }
}


function safeUrl(u) {
  try { const url = new URL(u); return (url.protocol === "https:" || url.protocol === "http:") ? url.href : null; }
  catch { return null; }
}

function renderProfile() {
  const card = $("profileCard");
  const b = state.businesses.find((x) => x.id === state.selected);
  if (!b) { card.hidden = true; card.textContent = ""; return; }
  card.hidden = false; card.textContent = "";
  const city = cityById(b.city);
  const titleRow = el("div", "profile-title-row");
  titleRow.append(avatarFor(b.name, b.dp, { businessId: b.id, username: b.username, name: b.ownerName || b.name }), el("h3", null, b.name), badgeChips(b));
  card.append(titleRow,
    el("p", "meta", [handleOf(b), categoryIcon(b.category) + " " + b.category, b.area + ", " + (city ? city.name : ""), (b.followers || 0) + " followers", b.ownerName ? "Owner: " + b.ownerName : ""].filter(Boolean).join(" · ")));
  const followRow = el("div", "profile-follow");
  followRow.appendChild(followButton(b.id, false));
  card.appendChild(followRow);
  const actions = el("div", "profile-actions");
  if (b.showWebsite && b.website && safeUrl(b.website)) {
    const a = el("a", "btn block", "Website kholo");
    a.href = safeUrl(b.website); a.target = "_blank"; a.rel = "noopener noreferrer";
    actions.appendChild(a);
  }
  if (b.showWhatsapp && b.whatsapp) {
    const digits = b.whatsapp.replace(/[^\d]/g, "");
    const a = el("a", "btn block", "WhatsApp: " + b.whatsapp);
    a.href = "https://wa.me/" + digits; a.target = "_blank"; a.rel = "noopener noreferrer";
    actions.appendChild(a);
  }
  if (b.showPhone && b.phone) {
    const a = el("a", "btn block", "Call: " + b.phone);
    a.href = "tel:" + b.phone.replace(/[^\d+]/g, "");
    actions.appendChild(a);
  }
  if (!actions.children.length) actions.appendChild(el("p", "meta", "Is business ne contact info public nahi rakhi."));
  card.appendChild(actions);
}

/* Public profile: avatar/naam click -> user profile, About mein businesses + View in Map. */
function openPublicProfile(ref) {
  if (!ref) return;
  if (state.session && ref.username && state.session.username === ref.username) { setView("profile"); return; }
  const bizs = state.businesses.filter((b) =>
    (ref.businessId && b.id === ref.businessId) ||
    (ref.username && b.username === ref.username) ||
    (ref.name && (b.ownerName === ref.name || b.name === ref.name)));
  const main = bizs[0] || null;
  const name = ref.name || (main && (main.ownerName || main.name)) || "Business";
  const username = ref.username || (main && main.username) || "";
  const entity = { badges: ref.badges || (main && main.badges) || [], userNumber: ref.userNumber || (main && main.userNumber),
    displayBadge: main && main.displayBadge, website: main && main.website };
  const posts = state.posts.filter((pp) => (username && pp.username === username) || pp.business === name || bizs.some((b) => b.id === pp.businessId));
  const followers = bizs.reduce((n, b) => n + (b.followers || 0), 0);
  const city = main ? cityById(main.city) : null;
  const wrap = $("publicProfile"); if (!wrap) return;
  wrap.textContent = "";
  const sheet = el("div", "public-profile-sheet");
  sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-label", name + " ki profile");
  const close = el("button", "sheet-close public-close", "✕"); close.type = "button";
  close.setAttribute("aria-label", "Profile band karo");
  close.addEventListener("click", closePublicProfile);
  sheet.appendChild(close);
  const head = el("div", "public-head");
  const dpBox = el("div", "dp-box public-dp");
  dpBox.appendChild(avatarFor(name, ref.dp || (main && main.dp)));
  const who = el("div", "public-who");
  const nameRow = el("div", "profile-name-row");
  nameRow.append(el("h2", null, name), badgeChips(entity));
  who.append(nameRow);
  if (username) who.appendChild(el("p", "profile-handle", "@" + username));
  const stats = el("div", "my-stats public-stats");
  [[posts.length, "posts"], [followers, "followers"], [bizs.length, "buildings"]].forEach(([n, l]) => {
    const d = el("div"); d.append(el("strong", null, String(n)), el("span", null, l)); stats.appendChild(d);
  });
  who.appendChild(stats);
  head.append(dpBox, who);
  sheet.appendChild(head);
  if (main && main.bio) sheet.appendChild(el("p", "profile-bio", main.bio));
  if (city) {
    const chips = el("div", "profile-chips");
    chips.appendChild(el("span", "city-chip", "⌂ " + city.name + (main.area ? " · " + main.area : "")));
    sheet.appendChild(chips);
  }
  if (main) {
    const fr = el("div", "profile-actions");
    fr.appendChild(followButton(main.id, false));
    sheet.appendChild(fr);
  }
  const tabs = el("div", "profile-tabs public-tabs");
  const panels = {};
  [["posts", "Posts"], ["about", "About"]].forEach(([id, label], i) => {
    const t = el("button", "profile-tab public-tab" + (i === 0 ? " active" : ""), label);
    t.type = "button"; t.setAttribute("role", "tab"); t.setAttribute("aria-selected", i === 0 ? "true" : "false");
    t.addEventListener("click", () => {
      tabs.querySelectorAll(".public-tab").forEach((x) => { x.classList.remove("active"); x.setAttribute("aria-selected", "false"); });
      t.classList.add("active"); t.setAttribute("aria-selected", "true");
      Object.keys(panels).forEach((k) => { panels[k].hidden = k !== id; });
    });
    tabs.appendChild(t);
  });
  sheet.appendChild(tabs);
  const postsPanel = el("section", "profile-panel");
  if (!posts.length) postsPanel.appendChild(el("p", "sub public-empty", "Abhi koi post nahi."));
  else posts.slice(0, 6).forEach((pp) => postsPanel.appendChild(postCard(pp)));
  panels.posts = postsPanel;
  const aboutPanel = el("section", "profile-panel"); aboutPanel.hidden = true;
  if (!bizs.length) aboutPanel.appendChild(el("p", "sub public-empty", "Abhi koi business list nahi hua."));
  bizs.forEach((b) => {
    const bc = cityById(b.city);
    const card = el("article", "public-biz-card");
    const tRow = el("div", "profile-title-row");
    tRow.append(avatarFor(b.name, b.dp || b.logo), el("h3", null, b.name), badgeChips(b));
    card.appendChild(tRow);
    const styleName = (BUILDING_STYLES.find((x) => x.id === b.buildingStyle) || {}).name || b.buildingStyle || "";
    card.appendChild(el("p", "meta", [categoryIcon(b.category) + " " + b.category, b.area + ", " + (bc ? bc.name : ""),
      styleName ? styleName + " building" : "", (b.followers || 0) + " followers"].filter(Boolean).join(" · ")));
    if (b.bio) card.appendChild(el("p", "sub", b.bio));
    const acts = el("div", "profile-actions public-biz-actions");
    const viewBtn = el("button", "btn primary", "View in Map"); viewBtn.type = "button";
    viewBtn.addEventListener("click", () => { closePublicProfile(); setView("map"); selectBusiness(b.id, true); });
    acts.appendChild(viewBtn);
    if (b.showWebsite && b.website && safeUrl(b.website)) {
      const a = el("a", "btn", "Website"); a.href = safeUrl(b.website); a.target = "_blank"; a.rel = "noopener noreferrer"; acts.appendChild(a);
    }
    if (b.showWhatsapp && b.whatsapp) {
      const a = el("a", "btn", "WhatsApp: " + b.whatsapp);
      a.href = "https://wa.me/" + b.whatsapp.replace(/[^\d]/g, ""); a.target = "_blank"; a.rel = "noopener noreferrer"; acts.appendChild(a);
    }
    if (b.showPhone && b.phone) {
      const a = el("a", "btn", "Call: " + b.phone);
      a.href = "tel:" + b.phone.replace(/[^\d+]/g, ""); acts.appendChild(a);
    }
    card.appendChild(acts);
    aboutPanel.appendChild(card);
  });
  panels.about = aboutPanel;
  sheet.append(postsPanel, aboutPanel);
  wrap.appendChild(sheet);
  wrap.hidden = false;
  document.body.classList.add("sheet-open");
  wrap.addEventListener("click", (e) => { if (e.target === wrap) closePublicProfile(); });
  close.focus();
}
function closePublicProfile() {
  const wrap = $("publicProfile"); if (!wrap) return;
  wrap.hidden = true; wrap.textContent = "";
  document.body.classList.remove("sheet-open");
}
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePublicProfile(); });

function renderFeed() {
  const wrap = $("feed"); if (!wrap) return;
  wrap.textContent = "";
  const list = state.posts.filter((p) => !state.city || p.city === state.city);
  if (!list.length) { wrap.appendChild(el("p", "sub", "Abhi koi post nahi. Pehli post tumhari ho sakti hai.")); return; }
  list.slice(0, 4).forEach((p) => wrap.appendChild(postCard(p)));
  const more = el("button", "btn ghost small block", "Saari posts dekho");
  more.type = "button";
  more.addEventListener("click", () => setView("posts"));
  wrap.appendChild(more);
}


/* Social: posts page, likes, comments, shares, follow */
function badgesFor(entity) {
  if (!entity) return [];
  const out = [];
  const declared = entity.badges || [];
  if (declared.includes("founder")) out.push(BADGES.founder);
  if (declared.includes("first10") || (entity.userNumber && entity.userNumber <= 10)) out.push(BADGES.first10);
  if (declared.includes("website") || entity.website || entity.hasWebsite) out.push(BADGES.website);
  return out;
}
function displayBadgeFor(entity) {
  const earned = badgesFor(entity);
  if (!earned.length) return null;
  const choice = entity && entity.displayBadge;
  if (choice === "none") return null;
  if (choice) {
    const picked = earned.find((b) => b.id === choice);
    if (picked) return picked;
  }
  return earned[0];
}
function badgeChip(b) {
  const chip = el("span", "badge-chip badge-" + b.id, b.icon + " " + b.label);
  chip.title = b.title;
  chip.setAttribute("aria-label", b.label + " badge: " + b.title);
  return chip;
}
function badgeChips(entity) {
  const wrap = el("span", "badge-row");
  const shown = displayBadgeFor(entity);
  if (shown) wrap.appendChild(badgeChip(shown));
  return wrap;
}
function badgeChipsAll(entity) {
  const wrap = el("span", "badge-row");
  badgesFor(entity).forEach((b) => wrap.appendChild(badgeChip(b)));
  return wrap;
}
function nameWithBadges(name, entity) {
  const row = el("span", "name-badges");
  row.append(el("strong", null, name), badgeChips(entity));
  return row;
}

function businessById(id) { return state.businesses.find((b) => b.id === id); }
function postBusiness(p) { return businessById(p.businessId) || state.businesses.find((b) => b.name === p.business); }
function avatarFor(name, dp, ref) {
  const a = el("span", "avatar" + (ref ? " avatar-clickable" : ""));
  if (ref) {
    a.setAttribute("role", "button"); a.setAttribute("tabindex", "0");
    a.setAttribute("aria-label", (name || "User") + " ki profile dekho");
    a.addEventListener("click", (e) => { e.stopPropagation(); openPublicProfile(ref); });
    a.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPublicProfile(ref); } });
  }
  if (dp) {
    const img = el("img", "avatar-img");
    img.src = dp; img.alt = ""; img.loading = "lazy";
    img.addEventListener("error", () => { img.remove(); a.textContent = (name || "?").trim().charAt(0).toUpperCase(); });
    a.appendChild(img);
  } else {
    a.textContent = (name || "?").trim().charAt(0).toUpperCase();
  }
  if (!ref) a.setAttribute("aria-hidden", "true");
  return a;
}
function handleOf(entity) { return entity && entity.username ? "@" + entity.username : ""; }
function followButton(businessId, small) {
  const isFollowing = state.following.has(businessId);
  const btn = el("button", "btn follow-btn" + (isFollowing ? " following" : " primary") + (small ? " small" : ""), isFollowing ? "Following" : "Follow");
  btn.type = "button";
  btn.setAttribute("aria-pressed", isFollowing ? "true" : "false");
  btn.addEventListener("click", async () => {
    if (!requireLogin({ type: "follow", id: businessId })) return;
    const res = await Api.toggleFollow(businessId);
    if (!res) return;
    if (res.following) state.following.add(businessId); else state.following.delete(businessId);
    const b = businessById(businessId);
    if (b) b.followers = res.followers;
    renderAll();
  });
  return btn;
}

const MEDIA_GRADS = [
  "linear-gradient(160deg,#292524,#0c0a09)", "linear-gradient(160deg,#1e293b,#0b1120)",
  "linear-gradient(160deg,#3f1d2e,#160a10)", "linear-gradient(160deg,#14342b,#081711)",
  "linear-gradient(160deg,#3a2a12,#171006)", "linear-gradient(160deg,#26262b,#0e0e11)"
];
function postCard(p) {
  const biz = postBusiness(p);
  const city = cityById(p.city);
  const card = el("article", "post-card insta-card");
  card.dataset.postId = p.id;

  const head = el("div", "post-head");
  const ring = el("span", "story-ring head-ring");
  ring.appendChild(avatarFor(p.business, biz && biz.dp, biz ? { businessId: biz.id, username: biz.username, name: biz.ownerName || biz.name } : { name: p.business }));
  head.appendChild(ring);
  const who = el("div", "post-who");
  const nameRow = el("div", "post-name-row");
  const postName = el("strong", "profile-link", p.business);
  postName.setAttribute("role", "button"); postName.setAttribute("tabindex", "0");
  postName.addEventListener("click", () => openPublicProfile(biz ? { businessId: biz.id, username: biz.username, name: biz.ownerName || biz.name } : { name: p.business }));
  nameRow.append(postName);
  if (biz) nameRow.appendChild(badgeChips(biz));
  who.append(nameRow, el("span", "post-meta",
    [handleOf(biz), p.area, city ? city.name : ""].filter(Boolean).join(" · ")));
  head.appendChild(who);
  if (biz) head.appendChild(followButton(biz.id, true));
  card.appendChild(head);

  const media = el("div", "post-media");
  if (p.imageUrl) {
    media.classList.add("has-photo");
    const img = el("img", "post-media-img");
    img.src = p.imageUrl; img.alt = p.title || "Post image"; img.loading = "lazy";
    media.append(img, el("span", "post-media-label photo-label", (p.category || "") + (city ? " · " + city.name : "")));
  } else {
    media.style.background = MEDIA_GRADS[hashSeed(p.id + p.business) % MEDIA_GRADS.length];
    media.append(el("span", "post-media-mark", (p.business || "?").trim().charAt(0).toUpperCase()),
      el("span", "post-media-title", p.title),
      el("span", "post-media-label", (p.category || "") + (city ? " · " + city.name : "")));
  }
  card.appendChild(media);

  const actions = el("div", "post-actions");
  const liked = state.liked.has(p.id);
  const likeBtn = el("button", "action-btn like-btn" + (liked ? " liked" : ""));
  likeBtn.type = "button";
  likeBtn.setAttribute("aria-pressed", liked ? "true" : "false");
  likeBtn.setAttribute("aria-label", "Like post");
  likeBtn.append(el("span", "icon heart", liked ? "♥" : "♡"));
  const commentBtn = el("button", "action-btn");
  commentBtn.type = "button";
  commentBtn.setAttribute("aria-label", "Comments");
  commentBtn.setAttribute("aria-expanded", state.openComments.has(p.id) ? "true" : "false");
  commentBtn.append(el("span", "icon", "💬"));
  const shareBtn = el("button", "action-btn");
  shareBtn.type = "button";
  shareBtn.setAttribute("aria-label", "Share post");
  shareBtn.setAttribute("aria-expanded", state.openShare === p.id ? "true" : "false");
  shareBtn.append(el("span", "icon", "➤"));
  actions.append(likeBtn, commentBtn, shareBtn);
  if (biz) actions.append(el("span", "follower-note", (biz.followers || 0) + " followers"));
  card.appendChild(actions);

  const likesLine = el("p", "likes-line", (p.likes || 0) + " likes");
  card.appendChild(likesLine);
  const caption = el("p", "post-caption");
  caption.append(el("strong", null, p.business + "  "), document.createTextNode(p.title + (p.body ? " — " + p.body : "")));
  card.appendChild(caption);
  const nComments = countComments(p);
  const viewBtn = el("button", "view-comments", nComments ? "Saaray " + nComments + " comments dekho" : "Comment karo…");
  viewBtn.type = "button";
  card.appendChild(viewBtn);
  card.appendChild(el("p", "post-time", p.when || ""));

  likeBtn.addEventListener("click", async () => {
    if (!requireLogin({ type: "like", postId: p.id })) return;
    likeBtn.classList.remove("pop"); void likeBtn.offsetWidth; likeBtn.classList.add("pop");
    const res = await Api.toggleLike(p.id);
    if (!res) return;
    p.likes = res.likes;
    if (res.liked) state.liked.add(p.id); else state.liked.delete(p.id);
    likeBtn.classList.toggle("liked", res.liked);
    likeBtn.setAttribute("aria-pressed", res.liked ? "true" : "false");
    likeBtn.querySelector(".heart").textContent = res.liked ? "♥" : "♡";
    likesLine.textContent = res.likes + " likes";
  });
  const toggleComments = () => openCommentSheet(p.id);
  commentBtn.addEventListener("click", toggleComments);
  viewBtn.addEventListener("click", toggleComments);
  shareBtn.addEventListener("click", () => {
    state.openShare = state.openShare === p.id ? null : p.id;
    renderSocial(); renderFeed();
  });

  if (state.openShare === p.id) {
    const shareRow = el("div", "share-row");
    const link = location.origin + location.pathname + "#post-" + p.id;
    const copyBtn = el("button", "btn ghost small", "Link copy karo");
    copyBtn.type = "button";
    copyBtn.addEventListener("click", async () => {
      let copied = false;
      try { await navigator.clipboard.writeText(link); copied = true; } catch {}
      if (!copied) {
        const ta = el("textarea"); ta.value = link; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { copied = document.execCommand("copy"); } catch {}
        ta.remove();
      }
      copyBtn.textContent = copied ? "Copied ✓" : link;
      const res = await Api.sharePost(p.id);
      if (res) p.shares = res.shares;
    });
    const wa = el("a", "btn ghost small", "WhatsApp par share");
    wa.href = "https://wa.me/?text=" + encodeURIComponent(p.title + " — " + p.business + " (" + (city ? city.name : "") + ") " + link);
    wa.target = "_blank"; wa.rel = "noopener noreferrer";
    wa.addEventListener("click", async () => {
      const res = await Api.sharePost(p.id);
      if (res) p.shares = res.shares;
    });
    shareRow.append(copyBtn, wa);
    card.appendChild(shareRow);
  }

  return card;
}


/* ===== Attractive comments: Instagram-style bottom sheet ===== */
function countComments(p) {
  return (p.comments || []).reduce((n, c) => n + 1 + ((c.replies || []).length), 0);
}
function timeAgo(c) {
  const mins = typeof c.mins === "number" ? c.mins : null;
  if (mins == null) return c.when || "";
  if (mins < 1) return "abhi";
  if (mins < 60) return mins + "m";
  if (mins < 1440) return Math.floor(mins / 60) + "h";
  if (mins < 10080) return Math.floor(mins / 1440) + "d";
  return Math.floor(mins / 10080) + "w";
}
function mentionText(text) {
  const frag = document.createDocumentFragment();
  const parts = String(text || "").split(/(@[a-z][a-z0-9_.]{2,19})/g);
  parts.forEach((part) => {
    if (/^@[a-z][a-z0-9_.]{2,19}$/.test(part)) frag.appendChild(el("span", "mention", part));
    else if (part) frag.appendChild(document.createTextNode(part));
  });
  return frag;
}
function isPostOwner(p) {
  if (!state.session || isDemo()) return false;
  const biz = postBusiness(p);
  if (biz && biz.ownerEmail && biz.ownerEmail === state.session.email) return true;
  if (biz && biz.username && state.session.username === biz.username) return true;
  return state.session.username === "zain";
}
let sheetEls = null;
let replyTarget = null;
function ensureCommentSheet() {
  if (sheetEls) return sheetEls;
  const overlay = el("div", "comment-overlay"); overlay.hidden = true;
  const backdrop = el("div", "comment-backdrop");
  const panel = el("section", "comment-sheet");
  panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true"); panel.setAttribute("aria-label", "Comments");
  const handle = el("div", "sheet-handle");
  const head = el("div", "comment-sheet-head");
  const title = el("h3", null, "Comments");
  const count = el("span", "comment-count-pill", "0");
  const closeBtn = el("button", "sheet-close", "✕"); closeBtn.type = "button"; closeBtn.setAttribute("aria-label", "Comments band karo");
  head.append(title, count, closeBtn);
  const postMini = el("div", "comment-post-mini");
  const list = el("div", "comment-list");
  const composerWrap = el("div", "comment-composer-wrap");
  panel.append(handle, head, postMini, list, composerWrap);
  overlay.append(backdrop, panel);
  document.body.appendChild(overlay);
  backdrop.addEventListener("click", closeCommentSheet);
  closeBtn.addEventListener("click", closeCommentSheet);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !overlay.hidden) closeCommentSheet(); });
  let startY = null;
  handle.addEventListener("pointerdown", (e) => { startY = e.clientY; });
  handle.addEventListener("pointerup", (e) => { if (startY != null && e.clientY - startY > 50) closeCommentSheet(); startY = null; });
  sheetEls = { overlay, panel, list, postMini, composerWrap, count };
  return sheetEls;
}
function openCommentSheet(postId, focusInput) {
  const p = state.posts.find((x) => x.id === postId);
  if (!p) return;
  state.commentSheetPostId = postId;
  replyTarget = null;
  const els = ensureCommentSheet();
  els.overlay.hidden = false;
  requestAnimationFrame(() => els.overlay.classList.add("open"));
  document.body.classList.add("sheet-open");
  renderCommentSheet();
  if (focusInput) { const input = els.composerWrap.querySelector(".comment-input"); if (input) setTimeout(() => input.focus(), 320); }
}
function closeCommentSheet() {
  if (!sheetEls) return;
  sheetEls.overlay.classList.remove("open");
  document.body.classList.remove("sheet-open");
  state.commentSheetPostId = null;
  replyTarget = null;
  setTimeout(() => { if (sheetEls) sheetEls.overlay.hidden = true; }, 280);
}
function commentRow(p, c, isReply) {
  const biz = postBusiness(p);
  const row = el("div", "comment sheet-comment" + (isReply ? " is-reply" : "") + (c.pinned ? " is-pinned" : ""));
  row.dataset.commentId = c.id;
  const dpBiz = state.businesses.find((b) => b.username && c.username && b.username === c.username);
  row.appendChild(avatarFor(c.name, c.dp || (dpBiz && dpBiz.dp) || (biz && c.name === biz.name ? biz.dp : null), { username: c.username, name: c.name, dp: c.dp, badges: c.badges, userNumber: c.userNumber }));
  const mid = el("div", "comment-mid");
  const head = el("div", "comment-head");
  const cName = el("strong", "profile-link", c.name);
  cName.setAttribute("role", "button"); cName.setAttribute("tabindex", "0");
  cName.addEventListener("click", () => openPublicProfile({ username: c.username, name: c.name, dp: c.dp, badges: c.badges, userNumber: c.userNumber }));
  head.append(cName, badgeChips(c));
  if (c.username) head.appendChild(el("span", "comment-handle", "@" + c.username));
  head.appendChild(el("span", "comment-time", timeAgo(c)));
  if (c.pinned) head.appendChild(el("span", "pinned-tag", "📌 Pinned"));
  const body = el("p", "comment-text");
  body.appendChild(mentionText(c.text));
  const actions = el("div", "comment-actions");
  const liked = state.likedComments.has(c.id);
  const likeBtn = el("button", "comment-like" + (liked ? " liked" : ""));
  likeBtn.type = "button";
  likeBtn.setAttribute("aria-pressed", liked ? "true" : "false");
  likeBtn.setAttribute("aria-label", "Comment like karo");
  likeBtn.append(el("span", "heart", liked ? "♥" : "♡"), el("span", "comment-like-count", String(c.likes || 0)));
  likeBtn.addEventListener("click", async () => {
    if (isDemo()) { demoNote(); return; }
    if (!requireLogin({ type: "comment", postId: p.id })) return;
    likeBtn.classList.remove("pop"); void likeBtn.offsetWidth; likeBtn.classList.add("pop");
    const res = await Api.toggleCommentLike(p.id, c.id);
    if (!res) return;
    c.likes = res.likes;
    if (res.liked) state.likedComments.add(c.id); else state.likedComments.delete(c.id);
    likeBtn.classList.toggle("liked", res.liked);
    likeBtn.setAttribute("aria-pressed", res.liked ? "true" : "false");
    likeBtn.querySelector(".heart").textContent = res.liked ? "♥" : "♡";
    likeBtn.querySelector(".comment-like-count").textContent = String(res.likes);
  });
  actions.appendChild(likeBtn);
  if (!isReply) {
    const replyBtn = el("button", "comment-reply-btn", "Reply");
    replyBtn.type = "button";
    replyBtn.addEventListener("click", () => {
      if (isDemo()) { demoNote(); return; }
      if (!requireLogin({ type: "comment", postId: p.id })) return;
      replyTarget = { commentId: c.id, name: c.name, username: c.username || "" };
      renderCommentComposer(p);
      const input = sheetEls.composerWrap.querySelector(".comment-input");
      if (input) { input.value = c.username ? "@" + c.username + " " : ""; input.focus(); }
    });
    actions.appendChild(replyBtn);
  }
  if (!isReply && isPostOwner(p)) {
    const pinBtn = el("button", "comment-pin-btn", c.pinned ? "Unpin" : "Pin karo");
    pinBtn.type = "button";
    pinBtn.addEventListener("click", async () => {
      const res = await Api.pinComment(p.id, c.id);
      if (res) { p.comments = res.comments; renderCommentSheet(); }
    });
    actions.appendChild(pinBtn);
  }
  mid.append(head, body, actions);
  if (!isReply && (c.replies || []).length) {
    const expanded = state.expandedReplies.has(c.id);
    const toggle = el("button", "replies-toggle", expanded ? "— Replies chhupao" : "— " + c.replies.length + (c.replies.length === 1 ? " reply" : " replies") + " dekho");
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    toggle.addEventListener("click", () => {
      if (expanded) state.expandedReplies.delete(c.id); else state.expandedReplies.add(c.id);
      renderCommentSheet();
    });
    mid.appendChild(toggle);
    if (expanded) {
      const replies = el("div", "comment-replies");
      c.replies.forEach((r) => replies.appendChild(commentRow(p, r, true)));
      mid.appendChild(replies);
    }
  }
  row.appendChild(mid);
  return row;
}
function demoNote() {
  alert("Pehle login karo — phir comment, like aur reply sab milega.");
}
function renderCommentSheet() {
  const p = state.posts.find((x) => x.id === state.commentSheetPostId);
  if (!p || !sheetEls) return;
  const biz = postBusiness(p);
  sheetEls.count.textContent = String(countComments(p));
  sheetEls.postMini.textContent = "";
  const mini = el("div", "mini-row");
  mini.appendChild(avatarFor(p.business, biz && biz.dp));
  const miniMid = el("div", "mini-mid");
  const miniHead = el("div", "comment-head");
  miniHead.append(el("strong", null, p.business));
  if (biz) miniHead.appendChild(badgeChips(biz));
  if (biz && biz.username) miniHead.appendChild(el("span", "comment-handle", "@" + biz.username));
  miniMid.append(miniHead, el("p", "mini-caption", p.title));
  mini.appendChild(miniMid);
  sheetEls.postMini.appendChild(mini);
  const list = sheetEls.list;
  list.textContent = "";
  const comments = (p.comments || []).slice().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  if (!comments.length) {
    const empty = el("div", "comments-empty");
    empty.append(el("div", "empty-emoji", "💬"), el("strong", null, "Abhi koi comment nahi"), el("p", null, "Pehla comment tum karo — business ko khushi hogi!"));
    list.appendChild(empty);
  }
  comments.forEach((c) => list.appendChild(commentRow(p, c, false)));
  renderCommentComposer(p);
}
function renderCommentComposer(p) {
  const wrap = sheetEls.composerWrap;
  wrap.textContent = "";
  if (!state.session) {
    const gate = el("button", "btn primary block comment-login-gate", "Comment karne ke liye log in karo");
    gate.type = "button";
    gate.addEventListener("click", () => requireLogin({ type: "comment", postId: p.id }));
    wrap.appendChild(gate);
    return;
  }
  if (isDemo()) {
    wrap.appendChild(el("p", "comment-demo-note", "👀 Demo mode — sirf dekh sakte ho. Apna account banao, phir comment karo."));
    return;
  }
  if (replyTarget) {
    const chip = el("div", "replying-chip");
    chip.append(el("span", null, "↩ " + replyTarget.name + (replyTarget.username ? " (@" + replyTarget.username + ")" : "") + " ko reply"));
    const cancel = el("button", "reply-cancel", "✕"); cancel.type = "button"; cancel.setAttribute("aria-label", "Reply cancel karo");
    cancel.addEventListener("click", () => { replyTarget = null; renderCommentComposer(p); });
    chip.appendChild(cancel);
    wrap.appendChild(chip);
  }
  const emojiRow = el("div", "emoji-row");
  ["❤️", "🔥", "👏", "😂", "😮", "🙏", "😍", "💯"].forEach((e) => {
    const b = el("button", "emoji-btn", e); b.type = "button"; b.setAttribute("aria-label", "Emoji " + e + " lagao");
    b.addEventListener("click", () => {
      const input = wrap.querySelector(".comment-input");
      if (input) { input.value += e; input.focus(); syncPostBtn(); }
    });
    emojiRow.appendChild(b);
  });
  wrap.appendChild(emojiRow);
  const form = el("form", "comment-form sheet-composer");
  const myAv = avatarFor(state.session.name || "Tum", state.session.dp);
  const inputWrap = el("div", "comment-input-wrap");
  const input = el("input", "comment-input");
  input.placeholder = replyTarget ? "Reply likho…" : "Comment likho… @ likh kar mention karo";
  input.maxLength = 500;
  input.setAttribute("aria-label", "Comment likho");
  input.autocomplete = "off";
  const mentionBox = el("div", "mention-box"); mentionBox.hidden = true;
  inputWrap.append(input, mentionBox);
  const send = el("button", "btn primary small comment-send", "Post");
  send.type = "submit"; send.disabled = true;
  form.append(myAv, inputWrap, send);
  const syncPostBtn = () => { send.disabled = !input.value.trim(); };
  input.addEventListener("input", () => { syncPostBtn(); updateMentions(); });
  let mentionItems = [], mentionIndex = 0, mentionStart = -1;
  async function updateMentions() {
    const upto = input.value.slice(0, input.selectionStart || input.value.length);
    const m = upto.match(/@([a-z0-9_.]*)$/i);
    if (!m) { mentionBox.hidden = true; mentionItems = []; return; }
    mentionStart = upto.length - m[0].length;
    const results = await Api.listMentionables(m[1].toLowerCase());
    mentionItems = results; mentionIndex = 0;
    mentionBox.textContent = "";
    if (!results.length) { mentionBox.hidden = true; return; }
    results.forEach((u, i) => {
      const item = el("button", "mention-item" + (i === 0 ? " active" : ""));
      item.type = "button";
      item.appendChild(avatarFor(u.name, u.dp));
      const mid = el("span", "mention-mid");
      const h = el("span", "comment-head");
      h.append(el("strong", null, u.name), badgeChips(u));
      mid.append(h, el("span", "comment-handle", "@" + u.username));
      item.appendChild(mid);
      item.addEventListener("mousedown", (e) => { e.preventDefault(); pickMention(u); });
      mentionBox.appendChild(item);
    });
    mentionBox.hidden = false;
  }
  function pickMention(u) {
    const after = input.value.slice(input.selectionStart || input.value.length);
    input.value = input.value.slice(0, mentionStart) + "@" + u.username + " " + after;
    mentionBox.hidden = true; mentionItems = [];
    input.focus(); syncPostBtn();
  }
  input.addEventListener("keydown", (e) => {
    if (mentionBox.hidden || !mentionItems.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      mentionIndex = (mentionIndex + (e.key === "ArrowDown" ? 1 : -1) + mentionItems.length) % mentionItems.length;
      [...mentionBox.children].forEach((n, i) => n.classList.toggle("active", i === mentionIndex));
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault(); pickMention(mentionItems[mentionIndex]);
    } else if (e.key === "Escape") { mentionBox.hidden = true; }
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    send.disabled = true;
    const parentId = replyTarget ? replyTarget.commentId : null;
    const res = await Api.addComment(p.id, {
      name: state.session.name || "Tum", username: state.session.username || "",
      userNumber: state.session.userNumber, dp: state.session.dp, badges: state.session.badges || [], displayBadge: state.session.displayBadge,
      text, parentId
    });
    if (res) {
      p.comments = res.comments;
      if (parentId) state.expandedReplies.add(parentId);
      replyTarget = null;
      renderCommentSheet();
      renderSocial(); renderFeed();
      sheetEls.list.scrollTop = sheetEls.list.scrollHeight;
      const newRow = sheetEls.list.querySelector('[data-comment-id="' + res.comment.id + '"]');
      if (newRow) { newRow.classList.add("comment-new"); newRow.scrollIntoView({ block: "center", behavior: "smooth" }); }
    }
  });
  wrap.appendChild(form);
}

function visiblePosts() {
  let list = state.posts.slice();
  if (state.view === "posts") {
    if (state.postCity && state.postCity !== "all") list = list.filter((p) => p.city === state.postCity);
    if (state.postCategory && state.postCategory !== "All") list = list.filter((p) => p.category === state.postCategory);
    if (state.feedTab === "following") {
      list = list.filter((p) => { const b = postBusiness(p); return b && state.following.has(b.id); });
    }
  } else if (state.city) {
    list = list.filter((p) => p.city === state.city);
  }
  return list;
}
function renderPostCityFilter() {
  const wrap = $("postCityFilter");
  if (!wrap) return;
  wrap.textContent = "";
  const chip = (value, label, n) => {
    const b = el("button", "post-city-chip" + (state.postCity === value ? " active" : ""));
    b.type = "button";
    b.dataset.city = value;
    b.setAttribute("aria-pressed", state.postCity === value ? "true" : "false");
    b.append(document.createTextNode(label));
    if (n != null) b.append(el("span", "n", String(n)));
    b.addEventListener("click", () => setPostCity(value));
    return b;
  };
  wrap.appendChild(chip("all", "All Pakistan", state.posts.length));
  state.cities.forEach((c) => {
    const n = state.posts.filter((p) => p.city === c.id).length;
    wrap.appendChild(chip(c.id, c.name + " Posts", n));
  });
}
function setPostCity(value) {
  state.postCity = value;
  const composer = $("composerForm");
  if (composer && value !== "all" && cityById(value)) {
    composer.city.value = value;
    const city = cityById(value);
    fillAreaSelect(composer.area, city);
  }
  renderSocial();
  if (__uiRestored) saveUiState(true);
}
function renderStories() {
  const wrap = $("storiesRow");
  if (!wrap) return;
  wrap.textContent = "";
  const list = state.postCity && state.postCity !== "all"
    ? state.businesses.filter((b) => b.city === state.postCity)
    : state.businesses;
  (list.length ? list : state.businesses).slice(0, 10).forEach((b) => {
    const btn = el("button", "story");
    btn.type = "button";
    btn.setAttribute("aria-label", b.name + " map par dekho");
    const ring = el("span", "story-ring");
    ring.appendChild(avatarFor(b.name, b.dp));
    btn.append(ring, el("span", null, b.name));
    btn.addEventListener("click", () => { setView("map"); selectCity(b.city); selectBusiness(b.id, true); });
    wrap.appendChild(btn);
  });
}

function renderPostCategoryFilter() {
  let wrap = $("postCategoryFilter");
  if (!wrap) {
    const feed = $("postsFeed"); if (!feed) return;
    wrap = el("div", "post-category-filter"); wrap.id = "postCategoryFilter";
    wrap.setAttribute("aria-label", "Category se posts filter karo");
    feed.parentNode.insertBefore(wrap, feed);
  }
  wrap.textContent = "";
  ["All"].concat(CATEGORIES).forEach((cat) => {
    const n = cat === "All" ? state.posts.length : state.posts.filter((p) => p.category === cat).length;
    if (cat !== "All" && !n && state.postCategory !== cat) return;
    const b = el("button", "post-city-chip" + (state.postCategory === cat ? " active" : ""), cat === "All" ? "All categories" : categoryIcon(cat) + " " + cat);
    b.type = "button"; b.dataset.category = cat;
    b.setAttribute("aria-pressed", state.postCategory === cat ? "true" : "false");
    b.append(el("span", "n", String(n)));
    b.addEventListener("click", () => { state.postCategory = cat; renderSocial(); });
    wrap.appendChild(b);
  });
}
function renderSocial() {
  renderPostCityFilter();
  renderPostCategoryFilter();
  renderStories();
  const feed = $("postsFeed");
  if (feed) {
    feed.textContent = "";
    const list = visiblePosts();
    if (!list.length) {
      feed.appendChild(el("div", "empty-card",
        state.feedTab === "following"
          ? "Abhi tum kisi ko follow nahi kar rahe. Kisi business ko Follow karo, us ki posts yahan aayengi."
          : state.postCity && state.postCity !== "all"
            ? (cityById(state.postCity)?.name || "Is sheher") + " ki abhi koi post nahi. Pehli post tumhari ho sakti hai — upar composer mein sheher set hai."
            : "Abhi koi post nahi. Pehli post tumhari ho sakti hai."));
    }
    list.forEach((p) => feed.appendChild(postCard(p)));
  }
  renderFeed();
  renderSuggest();
}

function renderSuggest() {
  const wrap = $("suggestList");
  if (!wrap) return;
  wrap.textContent = "";
  if (!state.businesses.length) wrap.appendChild(el("p", "sub", "Abhi koi business list nahi hua. Pehli building tumhari ho sakti hai — map par khaali plot lo."));
  state.businesses.slice().sort((a, b) => (b.followers || 0) - (a.followers || 0)).slice(0, 5).forEach((b) => {
    const row = el("div", "suggest-item");
    row.append(avatarFor(b.name, b.dp, { businessId: b.id, username: b.username, name: b.ownerName || b.name }));
    const mid = el("div", "suggest-mid");
    const sHead = el("span", "name-badges");
    const sName = el("strong", "profile-link", b.name);
    sName.addEventListener("click", () => openPublicProfile({ businessId: b.id, username: b.username, name: b.ownerName || b.name }));
    sHead.append(sName, badgeChips(b));
    mid.append(sHead,
      el("span", "post-meta", [handleOf(b), categoryIcon(b.category) + " " + b.category, cityById(b.city)?.name || "", (b.followers || 0) + " followers"].filter(Boolean).join(" · ")));
    row.append(mid, followButton(b.id, true));
    wrap.appendChild(row);
  });
}

function myBusinesses() {
  if (!state.session) return [];
  return state.businesses.filter((b) => b.ownerEmail && b.ownerEmail === state.session.email);
}
function formatBytes(n) {
  if (!n && n !== 0) return "";
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB";
  return (n / 1048576).toFixed(2) + " MB";
}
const UPLOAD_RULES = {
  post: { maxDim: 1080, target: 180 * 1024, label: "Post image" },
  dp: { maxDim: 256, target: 30 * 1024, label: "DP", square: true },
  logo: { maxDim: 256, target: 30 * 1024, label: "Logo" }
};
async function compressImage(file, kind) {
  const rule = UPLOAD_RULES[kind];
  if (!file) throw new Error("Pehle image chuno.");
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error(rule.label + " sirf PNG, JPG ya WebP ho sakti hai.");
  if (file.size > 8 * 1024 * 1024) throw new Error(rule.label + " 8MB se bari hai — chhoti image chuno, storage bachana hai.");
  let bitmap = null;
  try { bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch { try { bitmap = await createImageBitmap(file); } catch { bitmap = null; } }
  if (!bitmap) {
    bitmap = await new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Image parhi nahi ja saki.")); };
      img.src = url;
    });
  }
  const srcW = bitmap.width, srcH = bitmap.height;
  let scale = Math.min(1, rule.maxDim / Math.max(srcW, srcH));
  let shrink = 1;
  const squareDim = Math.min(rule.maxDim, Math.min(srcW, srcH));
  const encode = (w, h, type, quality) => new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w)); canvas.height = Math.max(1, Math.round(h));
    const ctx = canvas.getContext("2d");
    if (rule.square) {
      const side = Math.min(srcW, srcH);
      ctx.drawImage(bitmap, (srcW - side) / 2, (srcH - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    }
    canvas.toBlob((blob) => resolve(blob ? { blob, width: canvas.width, height: canvas.height } : null), type, quality);
  });
  let best = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    const w = rule.square ? squareDim * shrink : srcW * scale;
    const h = rule.square ? squareDim * shrink : srcH * scale;
    for (const q of [0.72, 0.6, 0.5, 0.42]) {
      let out = await encode(w, h, "image/webp", q);
      if (!out || out.blob.type !== "image/webp") out = await encode(w, h, "image/jpeg", q);
      if (out && (!best || out.blob.size < best.blob.size)) best = out;
      if (out && out.blob.size <= rule.target) { best = out; attempt = 99; break; }
    }
    if (attempt > 90) break;
    scale *= 0.82; shrink *= 0.82;
  }
  if (bitmap.close) bitmap.close();
  if (!best) throw new Error("Image compress nahi ho saki.");
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Image parhi nahi ja saki."));
    reader.readAsDataURL(best.blob);
  });
  return { dataUrl, size: best.blob.size, originalSize: file.size, width: best.width, height: best.height, contentType: best.blob.type };
}
function wireUpload(input, kind, previewWrap, previewImg, infoEl, errEl, onDone) {
  if (!input) return;
  input.addEventListener("change", async () => {
    const file = input.files && input.files[0];
    if (errEl) errEl.textContent = "";
    if (!file) { onDone(null); if (previewWrap) previewWrap.hidden = true; return; }
    if (infoEl) infoEl.textContent = "Compress kar rahe hain…";
    try {
      const compressed = await compressImage(file, kind);
      const uploaded = await Api.uploadImage(kind, compressed);
      const result = Object.assign({}, compressed, { url: uploaded.url, key: uploaded.key });
      onDone(result);
      if (previewImg) previewImg.src = result.url;
      if (previewWrap) previewWrap.hidden = false;
      if (infoEl) infoEl.textContent = formatBytes(result.originalSize) + " → " + formatBytes(result.size) + " (" + result.width + "×" + result.height + ", " + (result.contentType === "image/webp" ? "WebP" : "JPEG") + ") — storage bach gaya ✓";
    } catch (ex) {
      onDone(null);
      if (previewWrap) previewWrap.hidden = true;
      if (infoEl) infoEl.textContent = "";
      if (errEl) errEl.textContent = ex.message;
      input.value = "";
    }
  });
}
function renderBadgeSettings() {
  const ach = $("achievementsList"), choiceWrap = $("badgeChoice");
  if (!ach || !choiceWrap || !state.session) return;
  if (!state.session.hasWebsite && myBusinesses().some((b) => b.website)) {
    state.session.hasWebsite = true;
    Api.updateSession({ hasWebsite: true }).catch(() => {});
  }
  const earned = badgesFor(state.session);
  const earnedIds = new Set(earned.map((b) => b.id));
  const shown = displayBadgeFor(state.session);
  ach.textContent = "";
  Object.values(BADGES).forEach((b) => {
    const row = el("div", "achievement" + (earnedIds.has(b.id) ? " earned" : " locked"));
    row.append(badgeChip(b), el("span", "achievement-note",
      earnedIds.has(b.id) ? b.title + (shown && shown.id === b.id ? " · naam ke saath yehi dikh raha hai" : "")
        : b.id === "founder" ? "Sirf founder ke liye" : b.id === "first10" ? "Pehle 10 users ko mila tha" : "Business ki website lagao, ye badge milega"));
    ach.appendChild(row);
  });
  choiceWrap.textContent = "";
  const current = state.session.displayBadge === "none" ? "none"
    : state.session.displayBadge && earnedIds.has(state.session.displayBadge) ? state.session.displayBadge
    : shown ? shown.id : "none";
  const options = earned.map((b) => ({ value: b.id, label: b.icon + " " + b.label }))
    .concat([{ value: "none", label: "Koi badge nahi" }]);
  options.forEach((opt) => {
    const label = el("label", "badge-choice-option" + (current === opt.value ? " active" : ""));
    const radio = el("input");
    radio.type = "radio"; radio.name = "displayBadge"; radio.value = opt.value;
    radio.checked = current === opt.value;
    radio.disabled = !!isDemo();
    radio.addEventListener("change", async () => {
      if (!radio.checked) return;
      try {
        state.session = await Api.setDisplayBadge(opt.value);
        myBusinesses().forEach((b) => { b.displayBadge = opt.value; Api.updateBusiness(b.id, { displayBadge: opt.value }); });
        renderAll(); renderMyProfile();
      } catch (ex) { alert(ex.message); }
    });
    label.append(radio, el("span", null, opt.label));
    choiceWrap.appendChild(label);
  });
  if (!earned.length) choiceWrap.appendChild(el("p", "sub", "Abhi koi badge nahi mila — website lagao ya pehle users mein aao."));
  const logoBiz = $("logoBizSelect");
  if (logoBiz) {
    const mine = myBusinesses();
    const prev = logoBiz.value;
    logoBiz.textContent = "";
    mine.forEach((b) => { const o = el("option", null, b.name); o.value = b.id; logoBiz.appendChild(o); });
    if (mine.some((b) => b.id === prev)) logoBiz.value = prev;
    logoBiz.disabled = !mine.length;
  }
}
function profileEmpty(icon, title, sub) {
  const wrap = el("div", "profile-empty");
  wrap.append(el("div", "profile-empty-ico", icon), el("strong", null, title), el("p", null, sub));
  return wrap;
}
function myCommentsList() {
  if (!state.session) return [];
  const uname = (state.session.username || "").toLowerCase();
  const name = (state.session.name || "").toLowerCase();
  const out = [];
  state.posts.forEach((post) => {
    (post.comments || []).forEach((c) => {
      if ((c.username || "").toLowerCase() === uname || (c.name || "").toLowerCase() === name) out.push({ post, comment: c });
      (c.replies || []).forEach((r) => {
        if ((r.username || "").toLowerCase() === uname || (r.name || "").toLowerCase() === name) out.push({ post, comment: r, reply: true });
      });
    });
  });
  return out;
}
function postTile(post) {
  const biz = businessById(post.businessId);
  const tile = el("button", "profile-post-tile");
  tile.type = "button";
  tile.setAttribute("aria-label", post.title || "Post");
  if (post.imageUrl) {
    const im = el("img", "profile-tile-img"); im.src = post.imageUrl; im.alt = ""; im.loading = "lazy";
    tile.appendChild(im);
  } else {
    tile.append(el("span", "profile-tile-mark", "▦"), el("span", "profile-tile-title", post.title || ""));
  }
  const meta = el("span", "profile-tile-meta", "♥ " + (post.likes || 0) + " · ◯ " + (post.comments || []).reduce((n, c) => n + 1 + ((c.replies || []).length), 0));
  tile.appendChild(meta);
  tile.addEventListener("click", () => setView("posts"));
  return tile;
}
function setProfileTab(tab) {
  state.profileTab = tab;
  document.querySelectorAll(".profile-tab").forEach((b) => {
    const on = b.dataset.ptab === tab;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on ? "true" : "false");
  });
  ["posts", "comments", "saved", "about"].forEach((t) => {
    const panel = $("ptab-" + t);
    if (panel) panel.hidden = t !== tab;
  });
  if (__uiRestored) saveUiState(true);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = el("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    ta.remove();
    return ok;
  }
}
function profileLink() {
  const u = state.session && state.session.username ? state.session.username : "";
  return "https://business.kluzar.com/u/" + u;
}
function wireProfileOnce() {
  const root = $("profileView");
  if (!root || root.dataset.wired) return;
  root.dataset.wired = "1";
  document.querySelectorAll(".profile-tab").forEach((b) =>
    b.addEventListener("click", () => setProfileTab(b.dataset.ptab)));
  document.querySelectorAll(".side-nav-item").forEach((b) =>
    b.addEventListener("click", () => {
      const nav = b.dataset.nav;
      if (nav === "map" || nav === "explore") setView("map");
      else if (nav === "posts") setView("posts");
      else if (nav === "following") { setView("posts"); setFeedTab("following"); }
      else if (nav === "settings") { setProfileTab("about"); const sc = $("profileSettings"); if (sc) sc.scrollIntoView({ behavior: "smooth", block: "start" }); }
      else setView("profile");
    }));
  const openSettings = () => {
    setProfileTab("about");
    const sc = $("profileSettings");
    if (sc) { sc.scrollIntoView({ behavior: "smooth", block: "start" }); const inp = $("profileNameInput"); if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 350); }
  };
  $("editProfileBtn").addEventListener("click", openSettings);
  $("profileMoreBtn").addEventListener("click", openSettings);
  $("shareProfileBtn").addEventListener("click", async () => {
    const ok = await copyText(profileLink());
    $("shareStatus").textContent = ok ? "Profile link copy ho gaya ✓ " + profileLink() : profileLink();
  });
  $("inviteBtn").addEventListener("click", async () => {
    const text = "Kluzar Business Map par apna plot lo, apni building khari karo: https://business.kluzar.com/";
    const ok = await copyText(text);
    $("shareStatus").textContent = ok ? "Invite link copy ho gaya — dost ko bhej do, Ambassador badge tumhara ✓" : text;
  });
  $("railListBtn").addEventListener("click", () => openModal("business"));
  $("saveProfileBtn").addEventListener("click", async () => {
    if (!state.session) return;
    if (isDemo()) { $("profileSaveStatus").textContent = "Pehle login karo."; return; }
    const name = $("profileNameInput").value.trim().slice(0, 60);
    const bio = $("profileBioInput").value.trim().slice(0, 160);
    const city = $("profileCitySelect").value;
    if (name.length < 2) { $("profileSaveStatus").textContent = "Naam kam az kam 2 harf ka likho."; return; }
    state.session = await Api.updateSession({ name, bio, city });
    applySession(state.session);
    renderMyProfile();
    setProfileTab("about");
    $("profileSaveStatus").textContent = "Profile save ho gayi ✓";
  });
  $("twoFactorToggle").addEventListener("change", async (e) => {
    if (!state.session) return;
    if (isDemo()) { e.target.checked = false; $("twoFactorStatus").textContent = "Pehle login karo."; return; }
    state.session = await Api.updateSession({ twoFactor: !!e.target.checked });
    $("twoFactorStatus").textContent = e.target.checked
      ? "2FA on hai — login par email OTP aayega (Brevo) ✓"
      : "2FA band hai — settings se kabhi bhi on kar sakte ho.";
  });
}
function renderMyProfile() {
  if (!state.session) return;
  wireProfileOnce();
  const myAv = $("myAvatar"); myAv.textContent = "";
  if (state.session.dp) { const im = el("img", "avatar-img"); im.src = state.session.dp; im.alt = ""; myAv.appendChild(im); }
  else myAv.textContent = (state.session.name || state.session.email || "D").trim().charAt(0).toUpperCase();
  $("myName").textContent = state.session.name || state.session.email;
  const myBadges = $("myBadges");
  if (myBadges) { myBadges.textContent = ""; myBadges.appendChild(badgeChips(state.session)); }
  const acctBadges = $("accountBadges");
  if (acctBadges) { acctBadges.textContent = ""; acctBadges.appendChild(badgeChips(state.session)); }
  renderBadgeSettings();
  $("myHandle").textContent = handleOf(state.session) || state.session.email;
  const mine = myBusinesses();
  const myIds = new Set(mine.map((b) => b.id));
  const myPosts = state.posts.filter((p) => myIds.has(p.businessId));
  const myComments = myCommentsList();
  const homeCity = cityById(state.session.city) || (mine[0] ? cityById(mine[0].city) : null);
  $("myBio").textContent = state.session.bio || "Apni building, apna board — Pakistan ke business map par.";
  $("myCityChip").textContent = homeCity ? "⌂ " + homeCity.name + " mein hai" : "⌂ Pakistan";
  $("myEmail").textContent = [state.session.email, state.session.userNumber ? "User #" + state.session.userNumber : ""].filter(Boolean).join(" · ");
  $("myBizCount").textContent = String(mine.length);
  $("myBuildingCount").textContent = String(mine.length);
  $("myPostCount").textContent = String(myPosts.length);
  $("myCommentCount").textContent = String(myComments.length);
  $("myFollowerCount").textContent = String(mine.reduce((n, b) => n + (b.followers || 0), 0));
  $("myFollowingCount").textContent = String(state.following.size);
  const nameInp = $("profileNameInput"), bioInp = $("profileBioInput"), citySel = $("profileCitySelect");
  if (nameInp && document.activeElement !== nameInp) nameInp.value = state.session.name || "";
  if (bioInp && document.activeElement !== bioInp) bioInp.value = state.session.bio || "";
  if (citySel) {
    const cur = state.session.city || (mine[0] ? mine[0].city : "sialkot");
    citySel.textContent = "";
    allPlaces().forEach((c) => { const o = el("option", null, c.name + (c.province ? " — " + c.province : "")); o.value = c.id; citySel.appendChild(o); });
    citySel.value = allPlaces().some((c) => c.id === cur) ? cur : "sialkot";
  }
  const tf = $("twoFactorToggle");
  if (tf) tf.checked = !!state.session.twoFactor;
  const rail = $("profilePopular");
  if (rail) {
    rail.textContent = "";
    state.cities.slice().sort((a, b) => countFor(b.id) - countFor(a.id) || a.name.localeCompare(b.name)).slice(0, 5).forEach((c) => {
      const n = countFor(c.id);
      const btn = el("button", "popular-item");
      btn.type = "button";
      const badge = el("span", "city-badge small", c.name[0]); badge.style.background = c.color;
      btn.append(badge, el("span", "cname", c.name), el("span", "ccount", n + (n === 1 ? " building" : " buildings")));
      btn.addEventListener("click", () => { setView("map"); selectCity(c.id); });
      rail.appendChild(btn);
    });
  }
  const postsWrap = $("myPosts");
  postsWrap.textContent = "";
  if (!myPosts.length) postsWrap.appendChild(profileEmpty("◯", "No posts yet", "Apni pehli post sheher walon ke saath share karo."));
  myPosts.forEach((p) => postsWrap.appendChild(postTile(p)));
  const commentsWrap = $("myComments");
  commentsWrap.textContent = "";
  if (!myComments.length) commentsWrap.appendChild(profileEmpty("◯", "No comments yet", "Kisi post par comment karo, yahan nazar aayega."));
  myComments.forEach(({ post, comment, reply }) => {
    const row = el("div", "profile-comment-row");
    row.appendChild(avatarFor(state.session.name || "D", state.session.dp));
    const mid = el("div", "profile-comment-mid");
    const head = el("div", "name-badges");
    head.append(el("strong", null, state.session.name || ""), badgeChips(state.session),
      el("span", "post-meta", handleOf(state.session) + " · " + (comment.when || "")));
    mid.append(head, el("p", "profile-comment-text", comment.text || ""),
      el("span", "post-meta", (reply ? "Reply · " : "") + "Post: " + (post.title || "")));
    row.append(mid, el("span", "profile-comment-likes", "♥ " + (comment.likes || 0)));
    commentsWrap.appendChild(row);
  });
  const savedWrap = $("mySaved");
  savedWrap.textContent = "";
  const savedPosts = state.posts.filter((p) => state.liked.has(p.id));
  if (!savedPosts.length) savedWrap.appendChild(profileEmpty("⚑", "No saved posts yet", "Jo post pasand aaye, like karo — yahan save ho jayegi."));
  savedPosts.forEach((p) => savedWrap.appendChild(postTile(p)));
  const wrap = $("myBusinesses");
  wrap.textContent = "";
  if (!mine.length) wrap.appendChild(profileEmpty("⌂", "Abhi koi building nahi", "Map par khaali plot lo aur apni building khari karo."));
  mine.forEach((b) => {
    const btn = el("button", "my-biz");
    btn.type = "button";
    btn.appendChild(avatarFor(b.name, b.dp || b.logo));
    const mid = el("span", "mid");
    const mHead = el("span", "name-badges");
    mHead.append(el("strong", null, b.name), badgeChips(b));
    const pub = [b.showWebsite !== false && b.website ? "🌐 Website public" : "Website chhupa",
      b.showWhatsapp !== false ? "WhatsApp public" : "WhatsApp chhupa",
      b.showPhone ? "Phone public" : "Phone chhupa"].join(" · ");
    mid.append(mHead,
      el("span", "post-meta", b.category + " · " + b.area + ", " + (cityById(b.city)?.name || "") + " · " + (b.followers || 0) + " followers"),
      el("span", "post-meta public-view", pub));
    btn.append(mid, el("span", "go", "Map par dekho →"));
    btn.addEventListener("click", () => { setView("map"); selectCity(b.city); selectBusiness(b.id, true); });
    wrap.appendChild(btn);
  });
  setProfileTab(state.profileTab || "posts");
}

function setView(view, opts) {
  state.view = view;
  document.body.classList.toggle("posts-mode", view === "posts");
  $("mapView").hidden = view !== "map";
  $("postsView").hidden = view !== "posts";
  $("profileView").hidden = view !== "profile";
  $("tabMap").classList.toggle("active", view === "map");
  $("tabPosts").classList.toggle("active", view === "posts");
  $("bottomMap").classList.toggle("active", view === "map");
  $("bottomPosts").classList.toggle("active", view === "posts");
  if (view === "map") {
    if (!state.__mapStarted && state.cities.length) {
      requestAnimationFrame(() => { if (!state.__mapStarted) { state.__mapStarted = true; startCamera(); } });
    } else if (state.__mapStarted) requestAnimationFrame(() => applyCamera());
  }
  if (view === "posts") renderSocial();
  if (view === "profile") renderMyProfile();
  if (opts && opts.restoreScroll != null) {
    requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, opts.restoreScroll)));
  } else if (!(opts && opts.keepScroll)) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (__uiRestored) saveUiState(true);
}
function setFeedTab(tab) {
  state.feedTab = tab;
  $("feedForYou").classList.toggle("active", tab === "foryou");
  $("feedFollowing").classList.toggle("active", tab === "following");
  $("feedForYou").setAttribute("aria-selected", tab === "foryou" ? "true" : "false");
  $("feedFollowing").setAttribute("aria-selected", tab === "following" ? "true" : "false");
  renderSocial();
  if (__uiRestored) saveUiState(true);
}

function updateCreateFab() {
  const wrap = document.querySelector(".create-fab-wrap");
  if (!wrap) return;
  const show = !!state.session && !isDemo() && myBusinesses().length > 0;
  wrap.hidden = !show;
  if (!show) { const m = $("createMenu"); if (m) m.hidden = true; }
}
function renderAll() { syncMapSelects(); updateCreateFab(); renderCountries(); renderStats(); renderCityList(); renderPopular(); renderCategories(); renderStage(); renderProfile(); renderFeed(); renderSuggest(); if (state.view === "posts") renderSocial(); }
function setExplore(open) {
  const d = $("exploreDrawer"), t = $("exploreToggle");
  if (d) d.classList.toggle("closed", !open);
  if (t) t.setAttribute("aria-expanded", open ? "true" : "false");
}
function focusBusiness(b) {
  if (!b) return;
  const pos = businessWorldPos(b);
  if (pos) flyTo(pos.x, pos.y - 0.32, 300, 1300);
}
function selectCity(id, area) {
  state.__mapStarted = true;
  const city = cityById(id);
  if (!city) return;
  state.city = id; state.area = area || null; state.selected = null;
  state.__flying = true;
  renderAll();
  setExplore(false);
  if (area) {
    const pos = areaWorldPos(city, area);
    flyTo(pos.x, pos.y, 95, 1500);
  } else {
    flyTo(city.x, city.y, 34, 1500);
  }
  if (__uiRestored) saveUiState(true);
}
function selectArea(area) {
  state.area = area;
  renderAll();
  const city = state.city ? cityById(state.city) : null;
  if (!city) return;
  if (area) {
    const pos = areaWorldPos(city, area);
    flyTo(pos.x, pos.y, 95, 1300);
  } else {
    flyTo(city.x, city.y, 34, 1300);
  }
  if (__uiRestored) saveUiState(true);
}
function goCountry() {
  state.city = null; state.area = null; state.selected = null;
  state.__flying = true;
  renderAll();
  flyTo(205, 262, 1, 1200);
  setExplore(true);
  if (__uiRestored) saveUiState(true);
}
function selectBusiness(id, focus) {
  state.__mapStarted = true;
  state.selected = id;
  const b = businessById(id);
  if (b) state.city = b.city;
  renderAll();
  if (focus) focusBusiness(b);
}
function startCamera() {
  if (state.__savedCamRatio) {
    state.__mapStarted = true;
    state.camK = kFit() * state.__savedCamRatio;
    clampCam(); renderAll(); applyCamera(); syncMapSelects();
    return;
  }
  // Default: apna sheher, Pakistan map nahi. Logged-in -> profile/business city.
  // Logged-out -> Sialkot (deterministic first impression). Zoom out = country.
  const hash = location.hash.replace("#", "");
  if (cityById(hash)) { selectCity(hash); return; }
  let startId = "sialkot";
  if (state.session) {
    const mine = state.businesses.find((b) => b.ownerEmail === state.session.email);
    if (cityById(state.session.city)) startId = state.session.city;
    else if (mine) startId = mine.city;
  }
  const city = cityById(startId) || state.cities[0];
  if (!city) return;
  state.city = city.id;
  state.__flying = true;
  setExplore(false);
  state.camX = 205; state.camY = 262; state.camK = kFit();
  renderAll();
  flyTo(city.x, city.y, 34, 1600);
}

function fillSelect(select, values) {
  select.textContent = "";
  values.forEach((v) => { const o = el("option", null, v.label); o.value = v.value; select.appendChild(o); });
}
function syncAreaOptions() {
  const form = $("businessForm");
  const city = cityById(form.city.value) || state.cities[0];
  fillAreaSelect(form.area, city);
  wireCustomPlaceArea(form);
}

function miniBuildingSvg(style, accent) {
  const svg = svgEl("svg", { viewBox: "0 0 160 130", "aria-hidden": "true" });
  const defs = svgEl("defs", null, svg);
  const glow = svgEl("radialGradient", { id: "lampGlow" }, defs);
  [["0%", "rgba(253,230,138,.55)"], ["100%", "rgba(253,230,138,0)"]].forEach(([o, c]) => svgEl("stop", { offset: o, "stop-color": c }, glow));
  svgEl("polygon", { points: "80,104 138,124 80,144 22,124", fill: "#242729" }, svg);
  const dims = STYLE_DIMS[style] || STYLE_DIMS.shop;
  drawBuilding(svg, 80, 112, {
    seed: hashSeed(style), a: Math.min(44, dims.a), h: Math.round(66 * dims.hMul),
    tone: TONES[1], lit: .65, dim: false, shop: true, awning: accent, style, accent
  });
  return svg;
}
function renderBuildingPicker() {
  const wrap = $("buildingPicker");
  if (!wrap) return;
  wrap.textContent = "";
  BUILDING_STYLES.forEach((st) => {
    const btn = el("button", "building-option" + (state.pickerStyle === st.id ? " active" : ""));
    btn.type = "button";
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", state.pickerStyle === st.id ? "true" : "false");
    btn.dataset.style = st.id;
    btn.appendChild(miniBuildingSvg(st.id, state.pickerAccent));
    btn.append(el("strong", null, st.name), el("span", null, st.desc));
    btn.addEventListener("click", () => { state.pickerStyle = st.id; renderBuildingPicker(); });
    wrap.appendChild(btn);
  });
  const hp = $("heightPicker");
  if (hp) hp.querySelectorAll("button").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.height) === state.pickerHeight);
    b.setAttribute("aria-checked", Number(b.dataset.height) === state.pickerHeight ? "true" : "false");
    b.onclick = () => { state.pickerHeight = Number(b.dataset.height); renderBuildingPicker(); };
  });
  const ap = $("accentPicker");
  if (ap) {
    ap.textContent = "";
    BUILDING_ACCENTS.forEach((c) => {
      const sw = el("button", "accent-swatch" + (state.pickerAccent === c ? " active" : ""));
      sw.type = "button";
      sw.style.background = c;
      sw.setAttribute("role", "radio");
      sw.setAttribute("aria-label", "Accent " + c);
      sw.setAttribute("aria-checked", state.pickerAccent === c ? "true" : "false");
      sw.addEventListener("click", () => { state.pickerAccent = c; renderBuildingPicker(); });
      ap.appendChild(sw);
    });
  }
}

function isDemo() { return false; }
function openModal(kind, preset) {
  if ((kind === "business" || kind === "post") && isDemo()) { alert("Pehle login karo — phir plot aur post dono milega."); return; }
  if ((kind === "business" || kind === "post") && !requireLogin({ type: "openModal", kind, preset })) return;
  $("modalBackdrop").hidden = false;
  $("businessForm").hidden = kind !== "business";
  $("postForm").hidden = kind !== "post";
  $("authForm").hidden = kind !== "auth";
  $("modalTitle").textContent = kind === "business" ? "List your business" : kind === "post" ? "Post karo" : "Log in";
  if (kind === "business") {
    const form = $("businessForm");
    const cityId = (preset && preset.city) || state.city;
    if (cityId) { form.city.value = cityId; syncAreaOptions(); }
    if (preset && preset.area) form.area.value = preset.area;
    state.pendingPlot = (preset && preset.plot) || null;
    const note = $("plotNote");
    if (note) {
      note.hidden = !state.pendingPlot;
      if (state.pendingPlot) {
        const cn = cityById(form.city.value);
        note.textContent = "Tum ne " + (cn ? cn.name : "") + " · " + form.area.value + " mein ye plot chuna hai. Building style chuno, register karo — building isi plot par khari hogi.";
      }
    }
    renderBuildingPicker();
    const mine = myBusinesses();
    const multi = $("multiBizWrap");
    if (multi) {
      multi.hidden = mine.length === 0;
      const cb = form.multiAgree;
      if (cb) cb.checked = false;
      const txt = $("multiBizText");
      if (txt && mine.length) txt.textContent = "Tumhara pehle se " + mine.length + " business list hai (" + mine.map((b) => b.name).join(", ") + "). Ye doosra / additional business add kar rahe ho.";
    }
  }
}
function closeModal() { $("modalBackdrop").hidden = true; }

async function startApp() {
  if (state.appStarted) { renderAll(); return; }
  state.appStarted = true;
  [state.countries, state.cities, state.places, state.businesses, state.posts] = await Promise.all([Api.listCountries(), Api.listCities(), Api.listPlaces ? Api.listPlaces() : Promise.resolve([]), Api.listBusinesses(), Api.listPosts()]);
  state.following = new Set(await Api.listFollowing());
  state.liked = new Set(await Api.listLiked());
  if (Api.listLikedComments) state.likedComments = new Set(await Api.listLikedComments());
  const form = $("businessForm");
  fillPlaceSelect(form.city, true); wireCustomPlaceArea(form);
  fillSelect(form.category, CATEGORIES.map((c) => ({ value: c, label: categoryIcon(c) + " " + c })));
  wireCustomCategory(form);
  syncAreaOptions();
  fillSocialSelects();
  const hash = location.hash.replace("#", "");
  const sv = (__savedUi && typeof __savedUi === "object") ? __savedUi : null;
  if (sv && !cityById(hash)) {
    if (["foryou", "following"].includes(sv.feedTab)) state.feedTab = sv.feedTab;
    if (sv.postCity === "all" || cityById(sv.postCity)) state.postCity = sv.postCity;
    if (typeof sv.postCategory === "string" && sv.postCategory.length <= 40) state.postCategory = sv.postCategory;
    if (["posts", "comments", "saved", "about"].includes(sv.profileTab)) state.profileTab = sv.profileTab;
    if (cityById(sv.city)) {
      state.city = sv.city;
      const c = cityById(sv.city);
      if (typeof sv.area === "string" && sv.area.length <= 40) state.area = sv.area;
    }
    if (sv.selected && businessById(sv.selected)) state.selected = sv.selected;
    if (Number.isFinite(sv.orbit)) state.orbit = ((sv.orbit % 360) + 360) % 360;
    if (sv.mode === "day" || sv.mode === "night") {
      state.mode = sv.mode;
      document.body.classList.toggle("day-mode", state.mode === "day");
      const btn = $("dayNightBtn");
      if (btn) { btn.textContent = state.mode === "day" ? "☾ Night" : "☀ Day"; btn.setAttribute("aria-pressed", state.mode === "day" ? "true" : "false"); }
    }
    if (Number.isFinite(sv.camX) && Number.isFinite(sv.camY) && Number.isFinite(sv.camRatio) && sv.camRatio > 0) {
      state.camX = sv.camX; state.camY = sv.camY;
      state.__savedCamRatio = sv.camRatio;
      state.__mapStarted = true;
    }
  }
  renderAll();
  __uiRestored = true;
  if (cityById(hash)) { state.__mapStarted = true; setView("map", { keepScroll: true }); startCamera(); }
  else if (sv && ["map", "posts", "profile"].includes(sv.view)) {
    if (sv.view === "map" && state.__savedCamRatio) {
      state.__mapStarted = true;
      setView("map", { keepScroll: true });
      requestAnimationFrame(() => {
        state.camK = kFit() * state.__savedCamRatio;
        clampCam(); renderStage(); applyCamera(); syncMapSelects();
      });
    } else {
      state.__restoreScrollY = Number.isFinite(sv.scrollY) ? sv.scrollY : 0;
      setView(sv.view, { restoreScroll: state.__restoreScrollY });
      setTimeout(() => { state.__restoreScrollY = null; saveUiState(true); }, 900);
      if (state.__savedCamRatio) {
        requestAnimationFrame(() => { state.camK = kFit() * state.__savedCamRatio; clampCam(); });
      }
    }
    if (state.feedTab) setFeedTab(state.feedTab);
  }
  else setView("posts");
  saveUiState(true);
}

const PENDING_TYPES = new Set(["openModal", "follow", "like", "comment", "view"]);
function validPending(a) {
  if (!a || !PENDING_TYPES.has(a.type)) return null;
  if (a.type === "openModal") {
    if (!["business", "post"].includes(a.kind)) return null;
    const preset = {};
    if (a.preset && cityById(a.preset.city)) preset.city = a.preset.city;
    if (a.preset && typeof a.preset.area === "string" && a.preset.area.length <= 40) preset.area = a.preset.area;
    if (a.preset && /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(a.preset.plot || "")) preset.plot = a.preset.plot;
    return { type: a.type, kind: a.kind, preset };
  }
  if (a.type === "follow") return businessById(a.id) ? { type: a.type, id: a.id } : null;
  if (a.type === "like" || a.type === "comment") {
    return state.posts.some((p) => p.id === a.postId) ? { type: a.type, postId: a.postId } : null;
  }
  if (a.type === "view") return ["map", "posts", "profile"].includes(a.view) ? { type: a.type, view: a.view } : null;
  return null;
}
function requireLogin(action) {
  if (state.session) return true;
  state.pendingAction = validPending(action);
  openAuth();
  return false;
}
async function resumePending() {
  const a = validPending(state.pendingAction);
  state.pendingAction = null;
  if (!a || !state.session) return;
  if (a.type === "openModal") openModal(a.kind, a.preset);
  else if (a.type === "view") setView(a.view);
  else if (a.type === "follow") {
    const res = await Api.toggleFollow(a.id);
    if (res) {
      if (res.following) state.following.add(a.id); else state.following.delete(a.id);
      const b = businessById(a.id); if (b) b.followers = res.followers;
      renderAll();
    }
  } else if (a.type === "like") {
    const res = await Api.toggleLike(a.postId);
    const post = state.posts.find((p) => p.id === a.postId);
    if (res && post) {
      post.likes = res.likes;
      if (res.liked) state.liked.add(a.postId); else state.liked.delete(a.postId);
      renderSocial(); renderFeed();
    }
  } else if (a.type === "comment") {
    setView("posts");
    renderSocial();
    openCommentSheet(a.postId, true);
  }
}
function openAuth() {
  document.body.classList.add("auth-open");
  $("authGate").hidden = false;
}
function closeAuth() {
  document.body.classList.remove("auth-open");
  $("authGate").hidden = true;
}
function applySession(session) {
  state.session = session;
  document.body.classList.toggle("locked", !session);
  if (session) closeAuth();
  updateCreateFab();
  const av = $("headerAvatar");
  if (av && session) { av.textContent = ""; if (session.dp) { const im = el("img", "avatar-img"); im.src = session.dp; im.alt = ""; av.appendChild(im); } else av.textContent = (session.name || session.email || "D").trim().charAt(0).toUpperCase(); }
  startApp();
}
function setAuthMode(mode) {
  state.authMode = mode;
  $("gateNameWrap").hidden = mode !== "signup";
  $("gateUsernameWrap").hidden = mode !== "signup";
  $("authTitle").textContent = mode === "signup" ? "Account banao" : "Wapas khush aamdeed";
  $("authSub").textContent = mode === "signup" ? "Ek minute mein account, phir wahi se shuru karo jahan chhoda tha." : "Login karo, wahi se shuru karo jahan chhoda tha.";
  $("gateSubmit").textContent = mode === "signup" ? "Create account" : "Log in";
  $("authSwitchText").textContent = mode === "signup" ? "Account pehle se hai?" : "Account nahi hai?";
  $("authSwitchBtn").textContent = mode === "signup" ? "Log in" : "Create an account";
  $("gateError").textContent = "";
  $("authNote").textContent = "";
}
$("authClose").addEventListener("click", closeAuth);
$("loginBtn").addEventListener("click", openAuth);
$("sidebarLoginBtn").addEventListener("click", openAuth);
$("authSwitchBtn").addEventListener("click", () => setAuthMode(state.authMode === "signup" ? "login" : "signup"));
let usernameTimer = null;
$("gateUsername").addEventListener("input", (e) => {
  const status = $("usernameStatus"), sugg = $("usernameSuggestions");
  const value = e.target.value.trim();
  sugg.textContent = "";
  if (!value) { status.textContent = ""; status.className = "username-status"; return; }
  status.textContent = "Check kar rahe hain…"; status.className = "username-status";
  clearTimeout(usernameTimer);
  usernameTimer = setTimeout(async () => {
    const res = await Api.checkUsername(value);
    if (e.target.value.trim() !== value) return;
    status.textContent = res.reason;
    status.className = "username-status " + (res.available ? "ok" : "bad");
    sugg.textContent = "";
    (res.suggestions || []).forEach((s) => {
      const b = el("button", "username-suggestion", "@" + s);
      b.type = "button";
      b.addEventListener("click", () => { e.target.value = s; e.target.dispatchEvent(new Event("input", { bubbles: true })); e.target.focus(); });
      sugg.appendChild(b);
    });
  }, 250);
});
$("showPassBtn").addEventListener("click", () => {
  const input = $("gatePassword"), btn = $("showPassBtn");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  btn.classList.toggle("showing", show);
  btn.setAttribute("aria-pressed", show ? "true" : "false");
  btn.setAttribute("aria-label", show ? "Password chhupao" : "Password dikhao");
  btn.title = show ? "Password chhupao" : "Password dikhao";
  input.focus();
});
$("forgotBtn").addEventListener("click", () => {
  $("authNote").textContent = "Password reset email wala system jald aa raha hai — abhi apna account istemal karo.";
});
$("googleBtn").addEventListener("click", () => {
  $("authNote").textContent = "Google login jald aa raha hai — abhi email se login karo.";
});
$("guestBtn").addEventListener("click", () => {
  state.pendingAction = null;
  closeAuth();
});
$("gateForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, err = $("gateError");
  err.textContent = "";
  try {
    const session = state.authMode === "signup"
      ? await Api.signup(f.name.value, f.username.value, f.email.value.trim(), f.password.value)
      : await Api.login(f.email.value.trim(), f.password.value);
    applySession(session);
    await startApp();
    resumePending();
  } catch (ex) {
    err.textContent = ex && ex.message ? ex.message : "Login nahi ho saka, dobara try karo.";
  }
});
$("logoutBtn").addEventListener("click", async () => {
  await Api.logout();
  state.selected = null;
  closeModal();
  setView("map");
  applySession(null);
});

let searchItems = [];
let searchActive = -1;

function searchIndex(q) {
  const needle = q.toLowerCase();
  const groups = [];
  const cities = allPlaces().filter((c) => c.name.toLowerCase().includes(needle) || (c.province || "").toLowerCase().includes(needle))
    .map((c) => ({ kind: "city", title: c.name, sub: countFor(c.id) + " buildings" + (countFor(c.id) ? " · Roshan" : ""), city: c.id }));
  if (cities.length) groups.push({ label: "Cities", items: cities });
  const areas = [];
  allPlaces().forEach((c) => c.areas.forEach((a) => {
    if (a.toLowerCase().includes(needle)) {
      const n = state.businesses.filter((b) => b.city === c.id && b.area === a).length;
      areas.push({ kind: "area", title: a, sub: c.name + (n ? " · " + n + " buildings" : ""), city: c.id, area: a });
    }
  }));
  if (areas.length) groups.push({ label: "Areas", items: areas.slice(0, 6) });
  const businesses = state.businesses.filter((b) =>
    [b.name, b.username ? "@" + b.username : "", b.category, b.area, cityById(b.city)?.name || ""].join(" ").toLowerCase().includes(needle))
    .map((b) => ({ kind: "business", businessRef: b, title: b.name, sub: [handleOf(b), categoryIcon(b.category) + " " + b.category, b.area + ", " + (cityById(b.city)?.name || "")].filter(Boolean).join(" · "), city: b.city, area: b.area, business: b.id }));
  if (businesses.length) groups.push({ label: "Businesses", items: businesses.slice(0, 6) });
  const cats = CATEGORIES.filter((c) => c.toLowerCase().includes(needle) || categoryIcon(c).includes(needle))
    .map((c) => ({ kind: "category", title: categoryIcon(c) + " " + c, sub: state.businesses.filter((b) => b.category === c).length + " businesses", category: c }));
  if (cats.length) groups.push({ label: "Categories", items: cats });
  return groups;
}

function highlighted(text, q) {
  const span = el("span", "sr-title");
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0 || !q) { span.textContent = text; return span; }
  span.append(document.createTextNode(text.slice(0, i)));
  const mark = el("mark", null, text.slice(i, i + q.length));
  span.append(mark, document.createTextNode(text.slice(i + q.length)));
  return span;
}

function closeSearch() {
  const box = $("searchResults");
  box.hidden = true; box.textContent = "";
  searchItems = []; searchActive = -1;
  $("searchInput").setAttribute("aria-expanded", "false");
  $("searchInput").removeAttribute("aria-activedescendant");
}

function pickSearch(item) {
  if (!item) return;
  closeSearch();
  $("searchInput").value = "";
  if (item.kind === "city") selectCity(item.city);
  else if (item.kind === "area") selectCity(item.city, item.area);
  else if (item.kind === "business") { selectCity(item.city, item.area); selectBusiness(item.business); }
  else if (item.kind === "category") { state.category = item.category; renderAll(); }
  $("stage").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function renderSearch(q) {
  const box = $("searchResults");
  box.textContent = ""; searchItems = []; searchActive = -1;
  if (!q) { closeSearch(); return; }
  const groups = searchIndex(q);
  if (!groups.length) {
    box.appendChild(el("p", "sr-empty", "Kuch nahi mila — sheher, area ya business ka naam try karo."));
  }
  groups.forEach((g) => {
    box.appendChild(el("p", "sr-group", g.label));
    g.items.forEach((item) => {
      const idx = searchItems.length;
      searchItems.push(item);
      const btn = el("button", "sr-item");
      btn.type = "button";
      btn.id = "sr-item-" + idx;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", "false");
      const icon = item.kind === "business" && item.businessRef ? avatarFor(item.businessRef.name, item.businessRef.dp) : el("span", "sr-icon", item.kind === "city" ? "⌖" : item.kind === "area" ? "◎" : item.kind === "business" ? "▦" : "☰");
      const mid = el("span", "sr-mid");
      const srHead = el("span", "name-badges");
      srHead.append(highlighted(item.title, q));
      if (item.businessRef) srHead.appendChild(badgeChips(item.businessRef));
      mid.append(srHead, el("span", "sr-sub", item.sub));
      btn.append(icon, mid);
      btn.addEventListener("mousedown", (e) => { e.preventDefault(); pickSearch(item); });
      btn.addEventListener("mouseenter", () => setSearchActive(idx));
      box.appendChild(btn);
    });
  });
  box.hidden = false;
  $("searchInput").setAttribute("aria-expanded", "true");
}

function setSearchActive(idx) {
  searchActive = idx;
  document.querySelectorAll(".sr-item").forEach((n, i) => {
    n.classList.toggle("active", i === idx);
    n.setAttribute("aria-selected", i === idx ? "true" : "false");
  });
  if (idx >= 0) $("searchInput").setAttribute("aria-activedescendant", "sr-item-" + idx);
}

$("searchInput").addEventListener("input", (e) => renderSearch(e.target.value.trim()));
$("searchInput").addEventListener("focus", (e) => { if (e.target.value.trim()) renderSearch(e.target.value.trim()); });
$("searchInput").addEventListener("blur", () => setTimeout(closeSearch, 120));
$("searchInput").addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if (!searchItems.length) return;
    const d = e.key === "ArrowDown" ? 1 : -1;
    setSearchActive((searchActive + d + searchItems.length) % searchItems.length);
  } else if (e.key === "Enter") {
    e.preventDefault();
    pickSearch(searchItems[searchActive >= 0 ? searchActive : 0]);
  } else if (e.key === "Escape") {
    closeSearch();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) {
    e.preventDefault(); $("searchInput").focus();
  }
});

$("zoomInBtn").addEventListener("click", () => { const st = $("stage"); zoomAt(1.6, st.clientWidth / 2, st.clientHeight / 2); });
$("zoomOutBtn").addEventListener("click", () => { const st = $("stage"); zoomAt(1 / 1.6, st.clientWidth / 2, st.clientHeight / 2); });
$("zoomResetBtn").addEventListener("click", resetZoom);
window.addEventListener("resize", () => scheduleCamera());

(function wireStageGestures() {
  const stage = $("stage");
  let drag = null, moved = false, vel = { x: 0, y: 0, t: 0 }, inertiaRaf = 0;
  const pointers = new Map();
  let pinchDist = 0, pinchMid = null;
  const stopInertia = () => { if (inertiaRaf) cancelAnimationFrame(inertiaRaf); inertiaRaf = 0; };
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    stopInertia();
    state.__flyToken = (state.__flyToken || 0) + 1; state.__flying = false;
    const r = stage.getBoundingClientRect();
    zoomAt(Math.exp(-e.deltaY * 0.0022), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  stage.addEventListener("pointerdown", (e) => {
    stopInertia();
    state.__flyToken = (state.__flyToken || 0) + 1; state.__flying = false;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const p = [...pointers.values()];
      pinchDist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      pinchMid = { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
      drag = null;
    } else {
      drag = { x: e.clientX, y: e.clientY, camX: state.camX, camY: state.camY, rotate: !!(e.shiftKey || e.button === 2) && camRatio() >= 14, orbit: state.orbit };
      moved = false;
      vel = { x: 0, y: 0, t: performance.now() };
    }
  });
  stage.addEventListener("pointermove", (e) => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2 && pinchDist > 0) {
      const p = [...pointers.values()];
      const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      const mid = { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
      const r = stage.getBoundingClientRect();
      if (pinchMid) {
        state.camX -= (mid.x - pinchMid.x) / state.camK;
        state.camY -= (mid.y - pinchMid.y) / state.camK;
      }
      zoomAt(d / pinchDist, mid.x - r.left, mid.y - r.top);
      pinchDist = d; pinchMid = mid;
      moved = true;
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    if (!moved) return;
    stage.classList.add("panning");
    if (drag.rotate) {
      setOrbit(drag.orbit + dx * 0.45);
    } else {
      const now = performance.now(), dt = Math.max(1, now - vel.t);
      vel = { x: (e.clientX - (vel.px ?? e.clientX)) / dt, y: (e.clientY - (vel.py ?? e.clientY)) / dt, t: now, px: e.clientX, py: e.clientY };
      state.camX = drag.camX - dx / state.camK;
      state.camY = drag.camY - dy / state.camK;
      scheduleCamera();
    }
  });
  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) { pinchDist = 0; pinchMid = null; }
    const wasDrag = drag && moved && !drag.rotate;
    drag = null;
    stage.classList.remove("panning");
    if (wasDrag && (Math.abs(vel.x) > 0.08 || Math.abs(vel.y) > 0.08)) {
      let vx = vel.x, vy = vel.y, last = performance.now();
      const glide = (t) => {
        const dt = Math.min(40, t - last); last = t;
        state.camX -= vx * dt / state.camK;
        state.camY -= vy * dt / state.camK;
        applyCamera();
        vx *= 0.92; vy *= 0.92;
        if (Math.abs(vx) > 0.02 || Math.abs(vy) > 0.02) inertiaRaf = requestAnimationFrame(glide);
      };
      inertiaRaf = requestAnimationFrame(glide);
    }
  };
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);
  stage.addEventListener("contextmenu", (e) => { if (camRatio() >= 14) e.preventDefault(); });
  stage.addEventListener("click", (e) => {
    if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; }
  }, true);
})();

$("addBtnTop").addEventListener("click", () => openModal("business"));
$("modalClose").addEventListener("click", closeModal);
$("modalBackdrop").addEventListener("click", (e) => { if (e.target === $("modalBackdrop")) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
$("businessForm").city.addEventListener("change", syncAreaOptions);

$("businessForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, err = $("formError");
  const name = f.name.value.trim(), whatsapp = f.whatsapp.value.trim(), website = f.website.value.trim();
  if (name.length < 2) { err.textContent = "Business ka naam likho."; return; }
  if (!/^\+?[\d\s-]{10,16}$/.test(whatsapp)) { err.textContent = "WhatsApp number theek likho, masalan +92 300 1234567."; return; }
  if (website && !safeUrl(website)) { err.textContent = "Website ka link https:// se shuru hona chahiye."; return; }
  if (!resolveCategory(f, err)) return;
  const place = resolvePlace(f, err); if (!place) return;
  const areaName = resolveArea(f, err); if (areaName == null) return;
  if (myBusinesses().length > 0 && !(f.multiAgree && f.multiAgree.checked)) {
    err.textContent = "You have multiple businesses? Pehle agree wala box tick karo, phir ye additional business add hoga.";
    const wrap = $("multiBizWrap"); if (wrap) { wrap.classList.add("shake"); setTimeout(() => wrap.classList.remove("shake"), 500); }
    if (f.multiAgree) f.multiAgree.focus();
    return;
  }
  err.textContent = "";
  const regCity = cityById(place.id);
  const areaIdx = regCity ? Math.max(0, regCity.areas.indexOf(areaName)) : 0;
  const plotParts = state.pendingPlot ? state.pendingPlot.split(",").map(Number) : [0, 0];
  const regLat = regCity && typeof regCity.lat === "number" ? +(regCity.lat + Math.cos(areaIdx * 1.047) * 0.018 + (0 - plotParts[1]) * 0.0016).toFixed(6) : undefined;
  const regLng = regCity && typeof regCity.lng === "number" ? +(regCity.lng + Math.sin(areaIdx * 1.047) * 0.018 + (plotParts[0] - 0) * 0.0016).toFixed(6) : undefined;
  const b = await Api.createBusiness({
    lat: regLat, lng: regLng,
    name, country: state.country, city: place.id, cityName: place.name, area: areaName, category: resolveCategory(f, err), username: state.session ? state.session.username : undefined, dp: state.session ? state.session.dp : undefined,
    website, whatsapp, phone: f.phone.value.trim(),
    showWebsite: f.showWebsite.checked, showWhatsapp: f.showWhatsapp.checked, showPhone: f.showPhone.checked,
    buildingStyle: state.pickerStyle, height: state.pickerHeight, accent: state.pickerAccent, boardName: f.boardName ? f.boardName.value.trim().slice(0, 32) : "", logo: state.boardLogo || undefined, ownerEmail: state.session ? state.session.email : "", ownerName: state.session ? state.session.name : "", userNumber: state.session ? state.session.userNumber : undefined, badges: state.session ? (state.session.badges || []) : [], displayBadge: state.session ? state.session.displayBadge : undefined,
    plot: state.pendingPlot || undefined
  });
  if (state.pendingPlot) state.plotByBusiness[b.id] = state.pendingPlot;
  state.pendingPlot = null;
  state.businesses = await Api.listBusinesses();
  state.city = b.city; state.area = null; state.selected = b.id;
  closeModal(); fillSocialSelects(); renderAll(); setExplore(false);
  focusBusiness(b);
});

$("postForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, err = $("postError");
  if (f.title.value.trim().length < 4) { err.textContent = "Post ka title likho."; return; }
  err.textContent = "";
  const selBiz = state.businesses.find((b) => b.id === state.selected);
  await Api.createPost({
    businessId: selBiz ? selBiz.id : null,
    city: f.city ? f.city.value : (state.city || "lahore"),
    area: f.area ? (resolveArea(f, err) || "Other") : "",
    category: resolveCategory(f, err) || "Other",
    business: selBiz ? selBiz.name : "Kluzar Business",
    title: f.title.value.trim(), body: f.body.value.trim(),
    image: !!state.modalPostImage, imageUrl: state.modalPostImage ? state.modalPostImage.url : undefined
  });
  state.modalPostImage = null;
  const mpi = $("postImage"); if (mpi) mpi.value = "";
  const mpp = $("postImagePreview"); if (mpp) mpp.hidden = true;
  const mpinfo = $("postImageInfo"); if (mpinfo) mpinfo.textContent = "";
  state.posts = await Api.listPosts();
  closeModal(); renderAll();
});

$("authForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, err = $("authError");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) { err.textContent = "Email theek likho."; return; }
  if (f.password.value.length < 10) { err.textContent = "Password kam az kam 10 characters ka ho."; return; }
  err.textContent = "";
  await Api.auth(f.email.value.trim());
  closeModal();
});


function wireCustomCategory(form) {
  if (!form || !form.category || !form.customCategory) return;
  const wrap = form.customCategory.closest(".custom-category");
  const sync = () => { if (wrap) wrap.hidden = form.category.value !== "Other"; };
  form.category.addEventListener("change", sync);
  sync();
}
function resolveCategory(form, errEl) {
  if (!form || !form.category) return "Other";
  if (form.category.value !== "Other") return form.category.value;
  const custom = sanitizePlaceText(form.customCategory ? form.customCategory.value : "");
  if (custom.length < 2) { if (errEl) errEl.textContent = "Other chuna hai to apni category ka naam likho."; if (form.customCategory) form.customCategory.focus(); return null; }
  return custom.slice(0, 40);
}
function fillSocialSelects() {
  const composer = $("composerForm");
  if (composer) {
    fillSelect(composer.business, state.businesses.map((b) => ({ value: b.id, label: b.name })));
    fillPlaceSelect(composer.city, false); wireCustomPlaceArea(composer);
    fillSelect(composer.category, CATEGORIES.map((c) => ({ value: c, label: categoryIcon(c) + " " + c })));
    wireCustomCategory(composer);
    const syncComposer = () => {
      const city = cityById(composer.city.value) || state.cities[0];
      fillAreaSelect(composer.area, city);
      const biz = businessById(composer.business.value);
      if (biz) {
        composer.city.value = biz.city;
        const c2 = cityById(biz.city);
        fillAreaSelect(composer.area, c2);
        composer.area.value = biz.area;
        composer.category.value = biz.category;
        $("composerAvatar").textContent = biz.name.trim().charAt(0).toUpperCase();
      }
    };
    composer.business.addEventListener("change", syncComposer);
    composer.city.addEventListener("change", () => {
      const city = cityById(composer.city.value) || state.cities[0];
      fillAreaSelect(composer.area, city);
    });
    syncComposer();
  }
  const pf = $("postForm");
  if (pf && pf.city) {
    fillPlaceSelect(pf.city, false); wireCustomPlaceArea(pf);
    fillSelect(pf.category, CATEGORIES.map((c) => ({ value: c, label: categoryIcon(c) + " " + c })));
    wireCustomCategory(pf);
    const syncPost = () => {
      const city = cityById(pf.city.value) || state.cities[0];
      fillAreaSelect(pf.area, city);
    };
    pf.city.addEventListener("change", syncPost);
    syncPost();
  }
}

$("exploreToggle").addEventListener("click", () => setExplore($("exploreDrawer").classList.contains("closed")));
const addBtnPosts2 = $("addBtnPosts2");
if (addBtnPosts2) addBtnPosts2.addEventListener("click", () => openModal("business"));
$("profileBtn").addEventListener("click", () => setView("profile"));
$("editListBtn").addEventListener("click", () => openModal("business"));
$("tabMap").addEventListener("click", () => setView("map"));
$("tabPosts").addEventListener("click", () => setView("posts"));
$("bottomMap").addEventListener("click", () => setView("map"));
$("bottomPosts").addEventListener("click", () => setView("posts"));
$("bottomAdd").addEventListener("click", () => openModal("business"));
$("addBtnPosts").addEventListener("click", () => openModal("business"));
$("feedForYou").addEventListener("click", () => setFeedTab("foryou"));
$("feedFollowing").addEventListener("click", () => setFeedTab("following"));
const postBtnEl = $("postBtn"); if (postBtnEl) postBtnEl.addEventListener("click", () => setView("posts"));

$("composerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!requireLogin({ type: "view", view: "posts" })) return;
  const f = e.target, err = $("composerError");
  const title = f.title.value.trim(), body = f.body.value.trim();
  if (title.length < 4) { err.textContent = "Post ka title likho — kam az kam 4 harf."; f.title.focus(); return; }
  if (body.length < 4) { err.textContent = "Thodi tafseel bhi likho taake log samajh saken."; f.body.focus(); return; }
  err.textContent = "";
  const biz = businessById(f.business.value);
  const p = await Api.createPost({
    businessId: biz ? biz.id : null,
    business: biz ? biz.name : "Kluzar Business",
    city: f.city.value, area: resolveArea(f, err) || "Other", category: resolveCategory(f, err) || "Other",
    title, body, image: !!state.postImage, imageUrl: state.postImage ? state.postImage.url : undefined
  });
  state.posts = [p].concat(state.posts);
  if (state.postCity !== "all" && state.postCity !== p.city) state.postCity = p.city;
  f.title.value = ""; f.body.value = "";
  state.postImage = null;
  const ci = $("composerImage"); if (ci) ci.value = "";
  const cp = $("composerImagePreview"); if (cp) cp.hidden = true;
  const cinfo = $("composerImageInfo"); if (cinfo) cinfo.textContent = "";
  state.feedTab = "foryou"; setFeedTab("foryou");
  renderStats();
});

const fab = $("createFab"), createMenu = $("createMenu");
if (fab) fab.addEventListener("click", () => {
  const open = createMenu.hidden;
  createMenu.hidden = !open;
  fab.setAttribute("aria-expanded", open ? "true" : "false");
  fab.classList.toggle("open", open);
});
document.addEventListener("click", (e) => {
  if (createMenu && !createMenu.hidden && !e.target.closest(".create-fab-wrap")) { createMenu.hidden = true; fab.classList.remove("open"); fab.setAttribute("aria-expanded", "false"); }
});
const closeCreate = () => { if (createMenu) createMenu.hidden = true; if (fab) { fab.classList.remove("open"); fab.setAttribute("aria-expanded", "false"); } };
$("createPostBtn").addEventListener("click", () => { closeCreate(); openModal("post", { city: state.city || undefined }); });
$("createBusinessBtn").addEventListener("click", () => { closeCreate(); openModal("business"); });
if (state.mode === "day") { document.body.classList.add("day-mode"); $("dayNightBtn").textContent = "☾ Night"; $("dayNightBtn").setAttribute("aria-pressed", "true"); }
$("dayNightBtn").addEventListener("click", () => {
  state.mode = state.mode === "day" ? "night" : "day";
  document.body.classList.toggle("day-mode", state.mode === "day");
  const btn = $("dayNightBtn");
  btn.textContent = state.mode === "day" ? "☾ Night" : "☀ Day";
  btn.setAttribute("aria-pressed", state.mode === "day" ? "true" : "false");
  try { localStorage.setItem("kb-mode", state.mode); } catch {}
  renderStage();
  saveUiState(true);
});
let orbitAnim = null;
let __orbitRaf = 0;
function setOrbit(deg) {
  state.orbit = ((deg % 360) + 360) % 360;
  if (__uiRestored) saveUiState();
  const ll = $("levelLabel"); if (ll && camRatio() >= 14) ll.textContent = zoomLevelName() + " · 360° " + Math.round(state.orbit) + "°";
  if (!__orbitRaf) __orbitRaf = requestAnimationFrame(() => { __orbitRaf = 0; renderStage(); });
  const sel = state.selected ? businessById(state.selected) : null;
  if (sel && camRatio() >= 55) { const pos = businessWorldPos(sel); if (pos) { state.camX = pos.x; state.camY = pos.y - 0.32; applyCamera(); } }
}
function orbitBy(deg) {
  if (camRatio() < 14) return;
  const from = state.orbit, to = from + deg, t0 = performance.now(), dur = 380;
  if (orbitAnim) cancelAnimationFrame(orbitAnim);
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    setOrbit(from + (to - from) * e);
    if (k < 1) orbitAnim = requestAnimationFrame(step);
  };
  orbitAnim = requestAnimationFrame(step);
}
$("orbitLeftBtn").addEventListener("click", () => orbitBy(-30));
const ownBtnEl = $("ownBuildingBtn");
if (ownBtnEl) ownBtnEl.addEventListener("click", () => {
  const mine = state.session ? state.businesses.filter((b) => b.ownerEmail === state.session.email) : [];
  if (!mine.length) return;
  setView("map");
  selectBusiness(mine[0].id, true);
});
$("orbitRightBtn").addEventListener("click", () => orbitBy(30));
wireUpload($("logoInput"), "logo", $("logoPreview"), $("logoPreviewImg"), $("logoInfo"), $("formError"),
  (result) => { state.boardLogo = result ? result.url : null; });
wireUpload($("composerImage"), "post", $("composerImagePreview"), $("composerImagePreviewImg"), $("composerImageInfo"), $("composerError"),
  (result) => { state.postImage = result; });
wireUpload($("postImage"), "post", $("postImagePreview"), $("postImagePreviewImg"), $("postImageInfo"), $("postError"),
  (result) => { state.modalPostImage = result; });
wireUpload($("dpInput"), "dp", $("dpPreview"), $("dpPreviewImg"), $("dpInfo"), $("settingsError"),
  async (result) => {
    if (!result || !state.session) return;
    if (isDemo()) { $("settingsError").textContent = "Pehle login karo."; return; }
    state.session = await Api.updateSession({ dp: result.url });
    applySession(state.session);
    renderMyProfile();
  });
wireUpload($("profileLogoInput"), "logo", $("profileLogoPreview"), $("profileLogoPreviewImg"), $("profileLogoInfo"), $("settingsError"),
  async (result) => {
    if (!result || !state.session) return;
    if (isDemo()) { $("settingsError").textContent = "Pehle login karo."; return; }
    const sel = $("logoBizSelect");
    const biz = sel && businessById(sel.value);
    if (!biz) { $("settingsError").textContent = "Pehle apna business list karo, phir logo lagega."; return; }
    await Api.updateBusiness(biz.id, { logo: result.url });
    biz.logo = result.url;
    renderAll();
  });

function syncMapSelects() {
  const ci = $("citySelectInput"), ai = $("areaSelectInput");
  if (!ci || !ai) return;
  const city = state.city ? cityById(state.city) : null;
  if (document.activeElement !== ci) ci.value = city ? city.name : "";
  ai.disabled = !city;
  ai.placeholder = city ? "Area chuno…" : "Pehle city chuno";
  if (document.activeElement !== ai) ai.value = state.area || "";
}
function wireMapSelect(inputId, listId, getItems, onPick) {
  const input = $(inputId), list = $(listId);
  if (!input || !list) return;
  let items = [], active = -1;
  const close = () => { list.hidden = true; input.setAttribute("aria-expanded", "false"); active = -1; };
  const open = () => {
    const q = input.value.trim().toLowerCase();
    const all = getItems();
    items = q ? all.filter((it) => it.label.toLowerCase().includes(q)) : all;
    list.textContent = "";
    if (!items.length) list.appendChild(el("div", "map-select-empty", "Kuch nahi mila"));
    items.forEach((it, i) => {
      const b = el("button", "map-select-option" + (i === active ? " active" : ""));
      b.type = "button"; b.setAttribute("role", "option");
      b.appendChild(el("span", null, it.label));
      if (it.sub) b.appendChild(el("small", null, it.sub));
      b.addEventListener("mousedown", (e) => { e.preventDefault(); close(); input.blur(); onPick(it); syncMapSelects(); });
      list.appendChild(b);
    });
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
  };
  input.addEventListener("focus", () => { input.select(); open(); });
  input.addEventListener("click", open);
  input.addEventListener("input", () => { active = -1; open(); });
  input.addEventListener("blur", () => setTimeout(() => { close(); syncMapSelects(); }, 140));
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (list.hidden) { open(); return; }
      active = Math.max(0, Math.min(items.length - 1, active + (e.key === "ArrowDown" ? 1 : -1)));
      [...list.children].forEach((n, i) => n.classList && n.classList.toggle("active", i === active));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const it = items[active >= 0 ? active : 0];
      if (it) { close(); input.blur(); onPick(it); }
    } else if (e.key === "Escape") { close(); input.blur(); }
  });
}
wireMapSelect("citySelectInput", "citySelectList",
  () => allPlaces().map((c) => ({ value: c.id, label: c.name, sub: (c.province ? c.province + " · " : "") + countFor(c.id) + " buildings" })).concat([{ value: "__other", label: "Other — apni jagah", sub: "List mein nahi hai" }]),
  (it) => {
    if (it.value === "__other") { openModal("business"); const f = $("businessForm"); if (f && f.city) { f.city.value = "__other"; syncAreaOptions(); if (f.customPlace) setTimeout(() => f.customPlace.focus(), 60); } return; }
    setView("map"); selectCity(it.value);
  });
wireMapSelect("areaSelectInput", "areaSelectList",
  () => { const c = state.city ? cityById(state.city) : null; return c ? c.areas.map((a) => ({ value: a, label: a, sub: c.name })).concat([{ value: "__other", label: "Other — apna area", sub: c.name }]) : []; },
  (it) => {
    if (it.value === "__other") { openModal("business"); const f = $("businessForm"); if (f && f.city && state.city) { f.city.value = state.city; syncAreaOptions(); f.area.value = "__other"; wireCustomPlaceArea(f); if (f.customArea) setTimeout(() => f.customArea.focus(), 60); } return; }
    setView("map"); selectArea(it.value);
  });
const __resetBtn = $("mapSelectReset");
if (__resetBtn) __resetBtn.addEventListener("click", () => { setView("map"); goCountry(); });


let __installPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  __installPrompt = e;
  const b = $("installBtn"); if (b) b.hidden = false;
});
const __installBtn = $("installBtn");
if (__installBtn) __installBtn.addEventListener("click", async () => {
  if (!__installPrompt) return;
  __installPrompt.prompt();
  await __installPrompt.userChoice;
  __installPrompt = null;
  __installBtn.hidden = true;
});
window.addEventListener("appinstalled", () => { const b = $("installBtn"); if (b) b.hidden = true; });
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => {}); });
}

setAuthMode("login");
applySession(Api.getSession());
