const state = { countries: [], country: "pakistan", cities: [], businesses: [], posts: [], city: null, area: null, category: "All", query: "", selected: null, zoom: 1, panX: 0, panY: 0, view: "map", feedTab: "foryou", following: new Set(), liked: new Set(), openComments: new Set(), openShare: null, commentSheetPostId: null, likedComments: new Set(), expandedReplies: new Set(), pendingPlot: null, pickerStyle: "shop", pickerHeight: 124, pickerAccent: "#d97706", plotByBusiness: {}, postCity: "all", postCategory: "All", session: null, authMode: "login", appStarted: false, pendingAction: null, mode: new URLSearchParams(location.search).get("mode") === "day" ? "day" : "night", orbit: 0, boardLogo: null, postImage: null, modalPostImage: null };
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const cityById = (id) => state.cities.find((c) => c.id === id);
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

function zoomLevelName() {
  if (!state.city) return state.zoom >= 1.7 ? "Province" : "Country";
  if (state.zoom >= 2.05) return "Street";
  if (state.zoom >= 1.35) return "Area";
  return "City";
}
function applyZoom() {
  const ll = $("levelLabel"); if (ll) ll.textContent = zoomLevelName() + (state.city ? " · 360° " + Math.round(state.orbit || 0) + "°" : ""); const lc=document.querySelector(".level-chip"); if(lc) lc.textContent=zoomLevelName();
  const vp = document.querySelector(".zoom-viewport");
  if (vp) vp.style.transform = "translate(" + state.panX + "px," + state.panY + "px) scale(" + state.zoom + ")";
  const lvl = $("zoomLevel");
  if (lvl) lvl.textContent = Math.round(state.zoom * 100) + "%";
  const st = $("stage");
  if (st) st.style.setProperty("--mz", String(Math.min(1.6, 0.75 + state.zoom * 0.35)));
  if (st) { st.classList.toggle("zoomed", state.zoom > 1); st.classList.toggle("detail", state.zoom >= 1.45);
    ["country","province","city","area","street"].forEach((l) => st.classList.toggle("lvl-" + l, zoomLevelName().toLowerCase() === l)); }
}
function clampPan() {
  const st = $("stage"); if (!st) return;
  const w = st.clientWidth, h = st.clientHeight;
  const minX = w - w * state.zoom, minY = h - h * state.zoom;
  state.panX = state.zoom <= 1 ? minX / 2 : Math.max(minX, Math.min(0, state.panX));
  state.panY = state.zoom <= 1 ? minY / 2 : Math.max(minY, Math.min(0, state.panY));
}
function fitViewBox(cx, cy, h, minW) {
  const st = $("stage");
  const aspect = st && st.clientHeight ? st.clientWidth / st.clientHeight : 16 / 9;
  let w = h * aspect;
  if (minW && w < minW) { w = minW; h = w / aspect; }
  return (cx - w / 2).toFixed(1) + " " + (cy - h / 2).toFixed(1) + " " + w.toFixed(1) + " " + h.toFixed(1);
}
function setZoom(z, keepPan, cx, cy) {
  const st = $("stage");
  const old = state.zoom;
  state.zoom = Math.max(1, Math.min(3.5, Math.round(z * 100) / 100));
  if (st && cx != null && cy != null && old !== state.zoom) {
    state.panX = cx - (cx - state.panX) * (state.zoom / old);
    state.panY = cy - (cy - state.panY) * (state.zoom / old);
  } else if (!keepPan) { state.panX = 0; state.panY = 0; }
  clampPan();
  applyZoom();
  if (!state.city && state.zoom >= 2.55 && !state.__zoomingCity) {
    state.__zoomingCity = true;
    let target = null, best = 1e9;
    const svg = window.__pkSvg, st2 = $("stage");
    if (svg && st2 && cx != null) {
      const r = st2.getBoundingClientRect();
      try { const pt = new DOMPoint(r.left + cx, r.top + cy).matrixTransform(svg.getScreenCTM().inverse());
        state.cities.forEach((c) => { const d = (c.x-pt.x)**2 + (c.y-pt.y)**2; if (d < best) { best = d; target = c; } });
      } catch (e) {}
    }
    if (!target) target = state.cities[0];
    setTimeout(() => { selectCity(target.id); setZoom(1.18, true, st2 ? st2.clientWidth/2 : null, st2 ? st2.clientHeight/2 : null); state.__zoomingCity = false; }, 60);
  }
  if (state.city && z < 0.95 && old <= 1.08) { goCountry(); setZoom(2.3, true); animateZoomTo(1); }
}
function animateZoomTo(target) {
  const from = state.zoom, t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / 450); const e = 1 - Math.pow(1 - k, 3);
    state.zoom = from + (target - from) * e; clampPan(); applyZoom();
    if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function resetZoom() {
  const st = $("stage");
  state.zoom = 1;
  state.panX = st ? (st.clientWidth - st.clientWidth * state.zoom) / 2 : 0;
  state.panY = st ? (st.clientHeight - st.clientHeight * state.zoom) / 2 : 0;
  applyZoom();
}
function focusWorldPoint(wx, wy, vbW, vbH, zoom) {
  const st = $("stage"); if (!st) return;
  const scale = Math.max(st.clientWidth / vbW, st.clientHeight / vbH);
  const offX = (st.clientWidth - vbW * scale) / 2;
  const offY = (st.clientHeight - vbH * scale) / 2;
  const px = offX + wx * scale, py = offY + wy * scale;
  state.zoom = zoom || 1.8;
  state.panX = st.clientWidth / 2 - px * state.zoom;
  state.panY = st.clientHeight / 2 - py * state.zoom;
  clampPan(); applyZoom();
}
function stageViewport() {
  const stage = $("stage"); stage.textContent = "";
  const vp = el("div", "zoom-viewport");
  const tilt = el("div", "tilt-wrap" + (state.city ? " tilt-city" : " tilt-country"));
  vp.appendChild(tilt);
  stage.appendChild(vp);
  requestAnimationFrame(applyZoom);
  return tilt;
}

function renderMap() {
  const stage = stageViewport();
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", fitViewBox(205, 262, 545, 460)); svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  svg.setAttribute("class", "map-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Stylised map of Pakistan with city markers");

  const defs = document.createElementNS(svgNS, "defs");
  const grad = document.createElementNS(svgNS, "linearGradient");
  grad.setAttribute("id", "pkGrad"); grad.setAttribute("x1", "0"); grad.setAttribute("y1", "0"); grad.setAttribute("x2", "0"); grad.setAttribute("y2", "1");
  state.mode === "day" ? [["0%", "#3f6212"], ["55%", "#365314"], ["100%", "#1a2e05"]] : [["0%", "#2c4a34"], ["55%", "#1e3325"], ["100%", "#14231a"]].forEach(([o, c]) => {
    const s = document.createElementNS(svgNS, "stop"); s.setAttribute("offset", o); s.setAttribute("stop-color", c); grad.appendChild(s);
  });
  defs.appendChild(grad); svg.appendChild(defs);

  const terrain = document.createElementNS(svgNS, "rect");
  terrain.setAttribute("x", "-900"); terrain.setAttribute("y", "-500");
  terrain.setAttribute("width", "2200"); terrain.setAttribute("height", "1600");
  terrain.setAttribute("fill", state.mode === "day" ? "#c9c6b8" : "#101214");
  svg.appendChild(terrain);
  for (let i = 0; i < 110; i++) {
    const d = document.createElementNS(svgNS, "circle");
    d.setAttribute("cx", String(-700 + ((i * 173) % 1800)));
    d.setAttribute("cy", String(-380 + ((i * 211) % 1280)));
    d.setAttribute("r", "1.6");
    d.setAttribute("fill", state.mode === "day" ? "rgba(60,60,50,.18)" : "rgba(255,255,255,.10)");
    svg.appendChild(d);
  }
  for (let i = 8; i >= 1; i--) {
    const side = document.createElementNS(svgNS, "path");
    side.setAttribute("d", PK_PATH);
    side.setAttribute("transform", "translate(0 " + i * 3.6 + ")");
    side.setAttribute("fill", i > 4 ? "#0c2e1a" : "#14532d");
    side.setAttribute("stroke", "none");
    svg.appendChild(side);
  }
  const shadow = document.createElementNS(svgNS, "path");
  shadow.setAttribute("d", PK_PATH);
  shadow.setAttribute("transform", "translate(16 44)");
  shadow.setAttribute("fill", "rgba(0,0,0,.38)");
  svg.insertBefore(shadow, terrain.nextSibling);

  const land = document.createElementNS(svgNS, "path");
  land.setAttribute("d", PK_PATH);
  land.setAttribute("fill", "url(#pkGrad)");
  land.setAttribute("stroke", "rgba(74,222,128,.75)");
  land.setAttribute("stroke-width", "1.6");
  land.setAttribute("stroke-linejoin", "round");
  svg.appendChild(land);

  for (let i = 0; i < 40; i++) {
    const d = document.createElementNS(svgNS, "circle");
    d.setAttribute("cx", String(50 + ((i * 37) % 290)));
    d.setAttribute("cy", String(50 + ((i * 53) % 420)));
    d.setAttribute("r", "1.4");
    d.setAttribute("fill", "rgba(255,255,255,.16)");
    svg.appendChild(d);
  }


  const clip = document.createElementNS(svgNS, "clipPath"); clip.setAttribute("id", "pkClip");
  const clipPath = document.createElementNS(svgNS, "path"); clipPath.setAttribute("d", PK_PATH); clip.appendChild(clipPath); defs.appendChild(clip);
  const shade = document.createElementNS(svgNS, "g"); shade.setAttribute("clip-path", "url(#pkClip)");
  [[120,300,150,"rgba(217,180,120,.13)"],[300,210,110,"rgba(74,222,128,.10)"],[290,150,90,"rgba(255,255,255,.10)"],[190,390,100,"rgba(217,180,120,.10)"]].forEach(([x,y,r,c])=>{const e=document.createElementNS(svgNS,"ellipse");e.setAttribute("cx",x);e.setAttribute("cy",y);e.setAttribute("rx",r);e.setAttribute("ry",r*.62);e.setAttribute("fill",c);shade.appendChild(e);});
  svg.appendChild(shade);
  const sea = document.createElementNS(svgNS, "g"); sea.setAttribute("class", "sea-layer");
  const seaRect = document.createElementNS(svgNS, "path");
  seaRect.setAttribute("d", "M-900 448 L1300 448 L1300 1100 L-900 1100 Z");
  seaRect.setAttribute("fill", state.mode === "day" ? "#7dd3fc" : "#0b2536"); sea.appendChild(seaRect);
  for (let i = 0; i < 26; i++) { const w = document.createElementNS(svgNS, "path");
    const wx = -60 + (i * 53) % 560, wy = 462 + ((i * 37) % 70);
    w.setAttribute("d", "M" + wx + " " + wy + " q10 -6 20 0 q10 6 20 0");
    w.setAttribute("class", "sea-wave"); sea.appendChild(w); }
  const seaLabel = document.createElementNS(svgNS, "text");
  seaLabel.setAttribute("x", "150"); seaLabel.setAttribute("y", "492"); seaLabel.setAttribute("class", "sea-label");
  seaLabel.textContent = "ARABIAN SEA"; sea.appendChild(seaLabel); svg.appendChild(sea);
  [["AFGHANISTAN", 52, 196, -58], ["IRAN", 30, 338, -32], ["INDIA", 428, 286, 62], ["CHINA", 352, 66, 18]].forEach(([name, x, y, rot]) => {
    const t = document.createElementNS(svgNS, "text");
    t.setAttribute("x", x); t.setAttribute("y", y); t.setAttribute("class", "neighbour-label");
    t.setAttribute("transform", "rotate(" + rot + " " + x + " " + y + ")"); t.textContent = name; svg.appendChild(t);
  });
  const geo = document.createElementNS(svgNS, "g"); geo.setAttribute("clip-path", "url(#pkClip)"); geo.setAttribute("class", "geo-layer");
  const provBounds = ["M238 150 L268 196 L252 252 L232 300 L206 352", "M268 196 L306 214 L300 268 L272 316 L238 352", "M206 352 L238 352 L272 316", "M300 150 L316 196 L306 214", "M252 252 L196 268 L150 292"];
  provBounds.forEach((d) => { const b = document.createElementNS(svgNS, "path"); b.setAttribute("d", d); b.setAttribute("class", "province-boundary"); geo.appendChild(b); });
  const rivers = ["M322 118 C300 160 288 196 272 238 C258 276 232 318 206 356 C192 376 178 396 168 414",
    "M300 168 C292 200 284 228 272 252", "M322 196 C306 224 292 244 274 260", "M330 228 C312 244 296 254 278 264", "M316 262 C298 276 282 288 264 300"];
  rivers.forEach((d, i) => { const r = document.createElementNS(svgNS, "path"); r.setAttribute("d", d); r.setAttribute("class", "river" + (i === 0 ? " river-main" : "")); geo.appendChild(r); });
  const riverLabel = document.createElementNS(svgNS, "text");
  riverLabel.setAttribute("x", "226"); riverLabel.setAttribute("y", "322"); riverLabel.setAttribute("class", "river-label");
  riverLabel.setAttribute("transform", "rotate(58 226 322)"); riverLabel.textContent = "River Indus"; geo.appendChild(riverLabel);
  for (let i = 0; i < 46; i++) { const mx = 58 + ((i * 61) % 250), my = 104 + ((i * 43) % 150);
    if (mx > 210 && my > 190) continue;
    const m = document.createElementNS(svgNS, "path");
    m.setAttribute("d", "M" + (mx - 9) + " " + (my + 7) + " L" + mx + " " + (my - 8) + " L" + (mx + 9) + " " + (my + 7) + " Z");
    m.setAttribute("class", "mountain"); geo.appendChild(m); }
  for (let i = 0; i < 70; i++) { const d = document.createElementNS(svgNS, "circle");
    d.setAttribute("cx", String(196 + ((i * 29) % 96))); d.setAttribute("cy", String(292 + ((i * 41) % 118)));
    d.setAttribute("r", "1.5"); d.setAttribute("class", "desert-dot"); geo.appendChild(d); }
  [["GILGIT-BALTISTAN", 318, 104], ["AJK", 356, 150], ["KHYBER PAKHTUNKHWA", 232, 146], ["PUNJAB", 272, 262], ["BALOCHISTAN", 122, 306], ["SINDH", 182, 362]].forEach(([name, x, y]) => {
    const t = document.createElementNS(svgNS, "text");
    t.setAttribute("x", x); t.setAttribute("y", y); t.setAttribute("class", "province-label" + (name.length > 12 ? " province-label-long" : ""));
    t.textContent = name; geo.appendChild(t);
  });
  svg.appendChild(geo);
  const towns = [["Hyderabad",187,393],["Sukkur",198,333],["Bahawalpur",261,290],["Sargodha",283,221],["Abbottabad",295,168],["Gilgit",319,123],["Gwadar",53,400],["Dera Ghazi Khan",243,228],["Khuzdar",118,338],["Turbat",72,372],["Mardan",272,164],["Mingora",282,142],["Muzaffarabad",330,158],["Skardu",342,108],["Rahim Yar Khan",238,306],["Nawabshah",196,366]];
  towns.forEach(([name,x,y,hide])=>{const g=document.createElementNS(svgNS,"g");g.setAttribute("class","town-marker");const c=document.createElementNS(svgNS,"circle");c.setAttribute("cx",x);c.setAttribute("cy",y);c.setAttribute("r","3");c.setAttribute("class","town-core");const t=document.createElementNS(svgNS,"text");t.setAttribute("x",x+7);t.setAttribute("y",y+3);t.setAttribute("class","town-label");t.textContent=hide?"":name;g.append(c,t);svg.appendChild(g);});
  const roadPairs = [["karachi","multan"],["multan","lahore"],["lahore","gujranwala"],["gujranwala","sialkot"],["gujranwala","islamabad"],["islamabad","rawalpindi"],["islamabad","peshawar"],["lahore","faisalabad"],["faisalabad","multan"],["quetta","multan"],["quetta","karachi"],["peshawar","islamabad"],["karachi","multan"],["quetta","sukkur"]];
  roadPairs.forEach(([a, b]) => {
    const ca = state.cities.find((c) => c.id === a), cb = state.cities.find((c) => c.id === b);
    if (!ca || !cb) return;
    const mx = (ca.x + cb.x) / 2 + (cb.y - ca.y) * .12, my = (ca.y + cb.y) / 2 - (cb.x - ca.x) * .12;
    const d = "M" + ca.x + " " + ca.y + " Q" + mx + " " + my + " " + cb.x + " " + cb.y;
    const casing = document.createElementNS(svgNS, "path");
    casing.setAttribute("d", d); casing.setAttribute("class", "highway-casing"); svg.appendChild(casing);
    const ln = document.createElementNS(svgNS, "path");
    ln.setAttribute("d", d); ln.setAttribute("class", "highway"); svg.appendChild(ln);
  });
  [["M-2", 306, 212], ["N-5", 238, 322], ["M-9", 140, 392], ["N-25", 112, 348], ["KKH", 306, 140], ["M-3", 292, 252]].forEach(([name, x, y]) => {
    const g = document.createElementNS(svgNS, "g"); g.setAttribute("class", "highway-shield");
    const r = document.createElementNS(svgNS, "rect");
    r.setAttribute("x", x - 13); r.setAttribute("y", y - 8); r.setAttribute("width", "26"); r.setAttribute("height", "15"); r.setAttribute("rx", "4");
    const t = document.createElementNS(svgNS, "text");
    t.setAttribute("x", x); t.setAttribute("y", y + 3.5); t.textContent = name;
    g.append(r, t); svg.appendChild(g);
  });
  state.cities.forEach((c) => {
    const g = document.createElementNS(svgNS, "g");
    g.setAttribute("class", "city-marker");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", c.name + ", " + countFor(c.id) + " buildings");
    const halo = document.createElementNS(svgNS, "circle");
    halo.setAttribute("cx", c.x); halo.setAttribute("cy", c.y);
    halo.setAttribute("r", String(13 + Math.min(10, countFor(c.id) * 2)));
    halo.setAttribute("class", "halo");
    const core = document.createElementNS(svgNS, "circle");
    core.setAttribute("cx", c.x); core.setAttribute("cy", c.y); core.setAttribute("r", "6");
    core.setAttribute("class", "core");
    const label = document.createElementNS(svgNS, "text");
    label.setAttribute("x", String(c.x + (c.dx || 12))); label.setAttribute("text-anchor", c.anchor || "start"); label.setAttribute("y", String(c.y + 1 + (c.dy || 0)));
    label.textContent = c.name;
    const count = document.createElementNS(svgNS, "text");
    count.setAttribute("x", String(c.x + (c.dx || 12))); count.setAttribute("text-anchor", c.anchor || "start"); count.setAttribute("y", String(c.y + 15 + (c.dy || 0)));
    count.setAttribute("class", "count");
    count.textContent = countFor(c.id) + " buildings";
    g.append(halo, core, label, count);
    g.addEventListener("click", () => selectCity(c.id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectCity(c.id); } });
    svg.appendChild(g);
  });
  window.__pkSvg = svg;
  stage.appendChild(svg);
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
const ISO_C = [5.875, 3.525];
function rotGrid(gx, gy) {
  const a = (state.orbit || 0) * Math.PI / 180;
  const dx = gx - ISO_C[0], dy = gy - ISO_C[1];
  return [ISO_C[0] + dx * Math.cos(a) - dy * Math.sin(a), ISO_C[1] + dx * Math.sin(a) + dy * Math.cos(a)];
}
const iso = (gx, gy) => { const r = rotGrid(gx, gy); return [870 + (r[0] - r[1]) * 74, 40 + (r[0] + r[1]) * 37]; };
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

  faceWindows(g, tLeft, tBottom, h, rand, opt.lit, opt.dim);
  faceWindows(g, tBottom, tRight, h, rand, opt.lit, opt.dim);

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
  const w = Math.min(340, Math.max(170, label.length * 13 + 74));
  const by = roofY - 72;
  svgEl("line", { x1: cx - w * .3, y1: roofY + 4, x2: cx - w * .3, y2: by + 48, stroke: "#4b5156", "stroke-width": 3 }, g);
  svgEl("line", { x1: cx + w * .3, y1: roofY + 4, x2: cx + w * .3, y2: by + 48, stroke: "#4b5156", "stroke-width": 2.6 }, g);
  svgEl("rect", { x: cx - w / 2, y: by, width: w, height: 50, rx: 10, class: "board-bg", stroke: accent || "rgba(255,255,255,.75)" }, g);
  if (logo) {
    const im = svgEl("image", { x: cx - w / 2 + 7, y: by + 6, width: 38, height: 38, class: "board-logo" }, g);
    im.setAttribute("href", logo);
  } else {
    svgEl("circle", { cx: cx - w / 2 + 26, cy: by + 25, r: 17, fill: accent || "#16a34a", class: "board-letter-bg" }, g);
    const lt = svgEl("text", { x: cx - w / 2 + 26, y: by + 32, "text-anchor": "middle", class: "board-letter" }, g);
    lt.textContent = (name || "?").trim().charAt(0).toUpperCase();
  }
  const t = svgEl("text", { x: cx + 24, y: by + 33, "text-anchor": "middle", class: "board-text" }, g);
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

const CITY_COLS = [0, 2.35, 4.7, 7.05, 9.4, 11.75];
const CITY_ROWS = [0, 2.35, 4.7, 7.05];
const plotKey = (gx, gy) => gx + "," + gy;
const STYLE_DIMS = {
  shop: { a: 72, hMul: 1.35 }, restaurant: { a: 78, hMul: 1.1 }, salon: { a: 68, hMul: 1.4 },
  clinic: { a: 74, hMul: 1.5 }, office: { a: 64, hMul: 1.95 }, warehouse: { a: 92, hMul: .75 }
};
function citySlots() {
  const slots = [];
  CITY_COLS.forEach((gx) => CITY_ROWS.forEach((gy) => slots.push({ gx, gy, key: plotKey(gx, gy) })));
  return slots;
}
function businessSlotMap(city, list) {
  const slots = citySlots();
  const byKey = new Map(slots.map((s) => [s.key, s]));
  const map = new Map();
  const preferred = ["4.7,7.05","9.4,2.35","11.75,4.7","2.35,7.05","7.05,4.7","11.75,7.05","2.35,4.7","4.7,2.35","0,7.05","11.75,0","7.05,2.35","4.7,4.7","9.4,7.05","0,2.35","7.05,0","9.4,0","2.35,0","0,0","4.7,0","11.75,2.35"];
  list.forEach((b, i) => {
    let key = b.plot || state.plotByBusiness[b.id];
    if (!key || !byKey.has(key) || map.has(key)) key = preferred.find((k) => byKey.has(k) && !map.has(k));
    if (key && byKey.has(key)) map.set(key, b);
  });
  return map;
}

function renderCityScene() {
  const stage = stageViewport();
  const city = cityById(state.city);
  const scene = el("div", "city-scene zoom-in");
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
  $("stage").appendChild(zones);
  const list = filteredBusinesses().filter((b) => b.city === city.id);
  if (!list.length) {
    const empty = el("div", "empty-banner");
    empty.append(el("strong", null, "Is sheher mein abhi koi building nahi — "),
      el("span", null, "khaali plots tayyar hain, pehli building tumhari ho sakti hai."));
    const cta = el("button", "btn primary small", "+ Apna business list karo");
    cta.type = "button";
    cta.addEventListener("click", () => openModal("business", { city: city.id }));
    empty.appendChild(cta);
    scene.appendChild(empty);
  }

  const svg = svgEl("svg", { viewBox: fitViewBox(870, 330, 1180), class: "iso-svg", role: "img", "aria-label": city.name + " full virtual city map", preserveAspectRatio: "xMidYMid slice" });
  const defs = svgEl("defs", null, svg);
  const sky = svgEl("linearGradient", { id: "skyGrad", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
  (state.mode === "day" ? [["0%", "#7dd3fc"], ["20%", "#bae6fd"], ["27%", "#e8e6da"], ["34%", "#d6d3c8"], ["100%", "#c9c6b8"]] : [["0%", "#11151b"], ["22%", "#101216"], ["30%", "#141619"], ["100%", "#121416"]]).forEach(([o, c]) => svgEl("stop", { offset: o, "stop-color": c }, sky));
  const glow = svgEl("radialGradient", { id: "lampGlow" }, defs);
  [["0%", "rgba(253,230,138,.55)"], ["100%", "rgba(253,230,138,0)"]].forEach(([o, c]) => svgEl("stop", { offset: o, "stop-color": c }, glow));
  svgEl("rect", { x: -2400, y: -1600, width: 6600, height: 4200, fill: "url(#skyGrad)", class: "sky-rect" }, svg);

  const randSky = rng(hashSeed(city.id + "sky"));
  const skyLayer = svgEl("g", { class: "layer-sky" }, svg);
  if (state.mode === "day") {
    const sunGlow = svgEl("radialGradient", { id: "sunGlow" }, defs);
    [["0%", "rgba(253,224,71,.85)"], ["45%", "rgba(253,224,71,.35)"], ["100%", "rgba(253,224,71,0)"]].forEach(([o, c]) => svgEl("stop", { offset: o, "stop-color": c }, sunGlow));
    svgEl("circle", { cx: 1520, cy: -210, r: 230, fill: "url(#sunGlow)", class: "sun-glow" }, skyLayer);
    for (let i = 0; i < 12; i++) {
      const ang = i * Math.PI / 6;
      svgEl("line", { x1: 1520 + Math.cos(ang) * 74, y1: -210 + Math.sin(ang) * 74, x2: 1520 + Math.cos(ang) * 102, y2: -210 + Math.sin(ang) * 102, stroke: "rgba(245,158,11,.75)", "stroke-width": 6, "stroke-linecap": "round", class: "sun-ray" }, skyLayer);
    }
    svgEl("circle", { cx: 1520, cy: -210, r: 58, fill: "#fde047", stroke: "#f59e0b", "stroke-width": 4, class: "sun-disc" }, skyLayer);
    svgEl("circle", { cx: 1502, cy: -228, r: 18, fill: "rgba(255,255,255,.55)" }, skyLayer);
    [[420, -250, 1.15], [900, -310, .85], [1180, -150, .7], [180, -140, .65]].forEach((cl) => {
      const cg = svgEl("g", { class: "cloud", opacity: .92 }, skyLayer);
      [[0, 0, 52], [48, 8, 40], [-48, 10, 38], [16, -18, 36]].forEach((p) => {
        svgEl("ellipse", { cx: cl[0] + p[0] * cl[2], cy: cl[1] + p[1] * cl[2], rx: p[2] * cl[2], ry: p[2] * .42 * cl[2], fill: "#ffffff" }, cg);
      });
    });
    [[640, -190], [700, -215], [760, -185]].forEach((bd) => {
      svgEl("path", { d: "M " + (bd[0] - 14) + " " + bd[1] + " Q " + (bd[0] - 5) + " " + (bd[1] - 9) + " " + bd[0] + " " + bd[1] + " Q " + (bd[0] + 5) + " " + (bd[1] - 9) + " " + (bd[0] + 14) + " " + bd[1], fill: "none", stroke: "rgba(51,65,85,.65)", "stroke-width": 2.4, "stroke-linecap": "round" }, skyLayer);
    });
  } else {
    for (let i = 0; i < 32; i++) {
      svgEl("circle", { cx: -60 + randSky() * 1560, cy: -120 + randSky() * 220, r: randSky() * 1.4 + .4, fill: "rgba(255,255,255,.5)", opacity: .25 + randSky() * .5 }, skyLayer);
    }
    svgEl("circle", { cx: 1360, cy: -52, r: 24, fill: "#e7e5d8", opacity: .9 }, skyLayer);
    svgEl("circle", { cx: 1351, cy: -59, r: 20, fill: "#11151b", opacity: .88 }, skyLayer);
  }
  let sx = -90;
  while (sx < 1540) {
    const w = 34 + randSky() * 58, h = 60 + randSky() * 150;
    svgEl("rect", { x: sx, y: 300 - h, width: w, height: h, fill: state.mode === "day" ? "#94a3b8" : "#141a20", opacity: state.mode === "day" ? .30 : .42 }, skyLayer);
    for (let wy = 300 - h + 9; wy < 292; wy += 13) {
      for (let wx = sx + 6; wx < sx + w - 6; wx += 11) {
        if (state.mode !== "day" && randSky() < .3) svgEl("rect", { x: wx, y: wy, width: 4, height: 5.4, fill: "rgba(251,191,36,.45)" }, skyLayer);
      }
    }
    sx += w + 4 + randSky() * 16;
  }

  const cityLayer = svgEl("g", { class: "layer-city" }, svg);
  const outer = [iso(-26, -22), iso(38, -22), iso(38, 30), iso(-26, 30)];
  svgEl("polygon", { points: pts(outer), fill: state.mode === "day" ? "#c9c6b8" : "#141619" }, cityLayer);
  const slab = [iso(-2.1, 9.15), iso(13.85, 9.15), iso(13.85, 9.15), iso(-2.1, 9.15)];
  const ground = [iso(-2.1, -2.1), iso(13.85, -2.1), iso(13.85, 9.15), iso(-2.1, 9.15)];
  svgEl("polygon", { points: pts([ground[3], ground[2], [ground[2][0], ground[2][1] + 26], [ground[3][0], ground[3][1] + 26]]), fill: state.mode === "day" ? "#a8a499" : "#0b0c0d" }, cityLayer);
  svgEl("polygon", { points: pts([ground[1], ground[2], [ground[2][0], ground[2][1] + 26], [ground[1][0], ground[1][1] + 26]]), fill: state.mode === "day" ? "#b8b4a8" : "#101214" }, cityLayer);
  svgEl("polygon", { points: pts(ground), fill: state.mode === "day" ? "#d6d3c8" : "#191c1e", stroke: "rgba(255,255,255,.14)", "stroke-width": 1.4 }, cityLayer);

  function roadStrip(g1, g2, vertical) {
    const c = vertical
      ? [iso(g1, -14), iso(g2, -14), iso(g2, 20), iso(g1, 20)]
      : [iso(-14, g1), iso(26, g1), iso(26, g2), iso(-14, g2)];
    svgEl("polygon", { points: pts(c), fill: state.mode === "day" ? "#9ca3af" : "#0e1012", stroke: "rgba(255,255,255,.08)", "stroke-width": .9 }, cityLayer);
    const mid = (g1 + g2) / 2;
    const from = -13.8, to = vertical ? 19.8 : 25.8;
    for (let t = from; t < to; t += .66) {
      const p1 = vertical ? iso(mid, t) : iso(t, mid);
      const p2 = vertical ? iso(mid, t + .32) : iso(t + .32, mid);
      svgEl("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: "rgba(253,230,138,.5)", "stroke-width": 2.4, "stroke-linecap": "round" }, cityLayer);
    }
    [-1, 1].forEach((side) => {
      const e = mid + side * ((g2 - g1) / 2 - .05);
      const p1 = vertical ? iso(e, -14) : iso(-14, e);
      const p2 = vertical ? iso(e, 20) : iso(26, e);
      svgEl("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: "rgba(255,255,255,.20)", "stroke-width": 1.6 }, cityLayer);
    });
  }
  [-1.65, .7, 3.05, 5.4, 7.75, 10.1, 12.45].forEach((g) => roadStrip(g, g + .95, true));
  [-1.65, .7, 3.05, 5.4, 7.75].forEach((g) => roadStrip(g, g + .95, false));

  const slots = citySlots();
  slots.forEach((s) => {
    const c = iso(s.gx, s.gy);
    svgEl("polygon", {
      points: pts([[c[0], c[1] - 44], [c[0] + 88, c[1]], [c[0], c[1] + 44], [c[0] - 88, c[1]]]),
      fill: state.mode === "day" ? "#e7e5da" : "#242729", stroke: "rgba(255,255,255,.10)", "stroke-width": 1
    }, cityLayer);
    svgEl("polygon", {
      points: pts([[c[0], c[1] - 37], [c[0] + 74, c[1]], [c[0], c[1] + 37], [c[0] - 74, c[1]]]),
      fill: "none", stroke: "rgba(255,255,255,.06)", "stroke-width": 1
    }, cityLayer);
  });

  const areaCenters = [];
  {
    const n = city.areas.length;
    const cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols);
    const gx0 = -2.1, gy0 = -2.1, gw = 15.95 / cols, gh = 11.25 / rows;
    const tints = ["rgba(34,197,94,.07)","rgba(245,158,11,.07)","rgba(56,189,248,.07)","rgba(244,114,182,.06)","rgba(167,139,250,.06)","rgba(45,212,191,.07)"];
    city.areas.forEach((area, i) => {
      const cx0 = gx0 + (i % cols) * gw, cy0 = gy0 + Math.floor(i / cols) * gh;
      const corners = [iso(cx0, cy0), iso(cx0 + gw, cy0), iso(cx0 + gw, cy0 + gh), iso(cx0, cy0 + gh)];
      const dg = svgEl("g", { class: "area-district" + (state.area === area ? " active" : ""), "data-area": area, tabindex: "0", role: "button", "aria-label": area + " area dekho" }, cityLayer);
      svgEl("polygon", { points: pts(corners), fill: tints[i % tints.length], class: "area-district-fill" }, dg);
      const center = iso(cx0 + gw / 2, cy0 + gh / 2);
      areaCenters.push(center);
      const cnt = state.businesses.filter((b) => b.city === city.id && b.area === area).length;
      const label = svgEl("text", { x: center[0], y: center[1] - 86, "text-anchor": "middle", class: "area-district-label" }, dg);
      label.textContent = area.toUpperCase();
      const sub = svgEl("text", { x: center[0], y: center[1] - 62, "text-anchor": "middle", class: "area-district-sub" }, dg);
      sub.textContent = cnt ? cnt + (cnt === 1 ? " building" : " buildings") : "khaali plots";
      dg.addEventListener("click", () => selectArea(state.area === area ? null : area));
      dg.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectArea(state.area === area ? null : area); } });
    });
    for (let i = 0; i + 1 < areaCenters.length; i++) {
      const a = areaCenters[i], b = areaCenters[i + 1];
      svgEl("line", { x1: a[0], y1: a[1] + 26, x2: b[0], y2: b[1] + 26, class: "area-avenue" }, cityLayer);
    }
  }

  const bizSlots = businessSlotMap(city, list);
  const parkKeys = new Set(["0,0", "11.75,7.05"]);
  const ambientKeys = new Set([]);
  const randCity = rng(hashSeed(city.id));
  let plotIndex = 0;

  const drawables = slots.slice().sort((p, q) => { const rp = rotGrid(p.gx, p.gy), rq = rotGrid(q.gx, q.gy); return (rp[0] + rp[1]) - (rq[0] + rq[1]); });
  drawables.forEach((s) => {
    const c = iso(s.gx, s.gy);
    const b = bizSlots.get(s.key);
    if (parkKeys.has(s.key) && !b) {
      svgEl("polygon", { points: pts([[c[0], c[1] - 40], [c[0] + 80, c[1]], [c[0], c[1] + 40], [c[0] - 80, c[1]]]), fill: state.mode === "day" ? "#a7c796" : "#15241b", stroke: "rgba(255,255,255,.10)" }, cityLayer);
      const rp = rng(hashSeed(city.id + "park" + s.key));
      [[-34, 4, 1.15], [0, -10, 1.35], [34, 5, 1.05], [-14, 16, .9], [18, 18, .85]].forEach((t) => drawTree(cityLayer, c[0] + t[0], c[1] + t[1], t[2], rp));
      const pt = svgEl("text", { x: c[0], y: c[1] + 34, "text-anchor": "middle", class: "area-ground-label" }, cityLayer);
      pt.textContent = "PARK";
      return;
    }
    if (b) {
      const seed = hashSeed(b.id + b.name);
      const style = b.buildingStyle || "shop";
      const dims = STYLE_DIMS[style] || STYLE_DIMS.shop;
      const g = svgEl("g", {
        class: "biz3d" + (state.selected === b.id ? " selected" : "") + (state.area && b.area !== state.area ? " dimmed" : "") + (state.area && b.area === state.area ? " area-hit" : ""),
        tabindex: "0", role: "button", "data-business-id": b.id,
        "aria-label": b.name + ", " + b.area + ", " + b.category
      }, cityLayer);
      const built = drawBuilding(g, c[0], c[1], {
        seed, a: dims.a, h: Math.max(90, Math.min(340, (b.height || 118) * dims.hMul)),
        tone: TONES[seed % TONES.length], lit: .62, dim: false,
        shop: RETAIL.includes(b.category), awning: AWNINGS[seed % AWNINGS.length],
        style, accent: b.accent
      });
      drawSignboard(g, c[0], built.roofY, b.boardName || b.name, state.selected === b.id, b.area + " · " + b.category + (displayBadgeFor(b) ? " · " + displayBadgeFor(b).icon + " " + displayBadgeFor(b).label : ""), b.accent, b.logo);
      g.addEventListener("click", () => selectBusiness(b.id, true));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectBusiness(b.id, true); } });
      drawTree(cityLayer, c[0] + 78, c[1] + 24, .8, rng(seed + 11));
    } else {
      const area = city.areas[plotIndex % city.areas.length];
      drawEmptyPlot(cityLayer, c[0], c[1], {
        cityId: city.id, cityName: city.name, area,
        crane: plotIndex === 2, fullBoard: plotIndex % 2 === 0, seed: hashSeed(city.id + "plot" + s.key), plotKey: s.key
      });
      plotIndex++;
    }
  });

  [[1.18, 8.23, 1], [8.23, 8.23, -1], [3.53, 1.18, 1], [12.93, 5.88, -1]].forEach((l) => {
    const p = iso(l[0], l[1]); drawStreetlight(cityLayer, p[0], p[1], l[2]);
  });
  const car1 = iso(3.2, 8.23); drawCar(cityLayer, car1[0], car1[1] + 5, "#374151", 1);
  const car2 = iso(9.8, 8.23); drawCar(cityLayer, car2[0], car2[1] + 4, "#7f1d1d", -1);
  const gatePos = iso(5.88, 8.75);
  drawCityGate(cityLayer, city.name, gatePos[0], gatePos[1] + 26);
  scene.appendChild(svg);
  stage.appendChild(scene);
}


function renderBreadcrumb() {
  const nav = $("breadcrumb"); if (!nav) return;
  nav.textContent = "";
  const city = state.city ? cityById(state.city) : null;
  const crumb = (label, active, onClick) => {
    const b = el("button", "crumb" + (active ? " active" : ""), label);
    b.type = "button";
    if (active) b.setAttribute("aria-current", "page");
    b.addEventListener("click", onClick);
    return b;
  };
  nav.appendChild(crumb("Pakistan", !city, () => goCountry()));
  if (city) {
    nav.appendChild(el("span", "crumb-sep", "›"));
    nav.appendChild(crumb(city.name, !state.area, () => selectArea(null)));
    if (state.area) {
      nav.appendChild(el("span", "crumb-sep", "›"));
      nav.appendChild(crumb(state.area, true, () => {}));
    }
  }
}

function renderStage() {
  const city = state.city ? cityById(state.city) : null;
  renderBreadcrumb();
  $("stageTitle").textContent = city ? city.name + (state.area ? " — " + state.area : "") : "Pakistan";
  $("stageSub").textContent = city
    ? "Is sheher mein " + countFor(city.id) + " businesses hain · khaali plot lo ya board par click karo"
    : "Kisi sheher par click karo — poora sheher khul jayega. Bahir ke log bhi listings dekh sakte hain.";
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
  if (city) renderCityScene(); else renderMap();
  applyZoom();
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
  titleRow.append(avatarFor(b.name, b.dp), el("h3", null, b.name), badgeChips(b));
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
function avatarFor(name, dp) {
  const a = el("span", "avatar");
  if (dp) {
    const img = el("img", "avatar-img");
    img.src = dp; img.alt = ""; img.loading = "lazy";
    img.addEventListener("error", () => { img.remove(); a.textContent = (name || "?").trim().charAt(0).toUpperCase(); });
    a.appendChild(img);
  } else {
    a.textContent = (name || "?").trim().charAt(0).toUpperCase();
  }
  a.setAttribute("aria-hidden", "true");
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
  ring.appendChild(avatarFor(p.business, biz && biz.dp));
  head.appendChild(ring);
  const who = el("div", "post-who");
  const nameRow = el("div", "post-name-row");
  nameRow.append(el("strong", null, p.business));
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
  row.appendChild(avatarFor(c.name, c.dp || (dpBiz && dpBiz.dp) || (biz && c.name === biz.name ? biz.dp : null)));
  const mid = el("div", "comment-mid");
  const head = el("div", "comment-head");
  head.append(el("strong", null, c.name), badgeChips(c));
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
  alert("Demo account sirf dekhne ke liye hai — apna account banao, phir comment, like aur reply sab milega.");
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
    fillSelect(composer.area, city.areas.map((a) => ({ value: a, label: a })));
  }
  renderSocial();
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
    row.append(avatarFor(b.name, b.dp));
    const mid = el("div", "suggest-mid");
    const sHead = el("span", "name-badges");
    sHead.append(el("strong", null, b.name), badgeChips(b));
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
function renderMyProfile() {
  if (!state.session) return;
  const myAv = $("myAvatar"); myAv.textContent = "";
  if (state.session.dp) { const im = el("img", "avatar-img"); im.src = state.session.dp; im.alt = ""; myAv.appendChild(im); }
  else myAv.textContent = (state.session.name || state.session.email || "D").trim().charAt(0).toUpperCase();
  $("myName").textContent = state.session.name || state.session.email;
  const myBadges = $("myBadges");
  if (myBadges) { myBadges.textContent = ""; myBadges.appendChild(badgeChips(state.session)); }
  const acctBadges = $("accountBadges");
  if (acctBadges) { acctBadges.textContent = ""; acctBadges.appendChild(badgeChips(state.session)); }
  renderBadgeSettings();
  $("myEmail").textContent = [handleOf(state.session), state.session.email, state.session.userNumber ? "User #" + state.session.userNumber : ""].filter(Boolean).join(" · ");
  const mine = myBusinesses();
  const myIds = new Set(mine.map((b) => b.id));
  const myPosts = state.posts.filter((p) => myIds.has(p.businessId));
  $("myBizCount").textContent = String(mine.length);
  $("myPostCount").textContent = String(myPosts.length);
  $("myFollowerCount").textContent = String(mine.reduce((n, b) => n + (b.followers || 0), 0));
  $("myFollowingCount").textContent = String(state.following.size);
  const wrap = $("myBusinesses");
  wrap.textContent = "";
  if (!mine.length) {
    const empty = el("div", "empty-card", "Abhi tumhara koi business list nahi hai. Map par khaali plot lo aur apni building khari karo.");
    wrap.appendChild(empty);
  }
  mine.forEach((b) => {
    const btn = el("button", "my-biz");
    btn.type = "button";
    btn.appendChild(avatarFor(b.name, b.dp));
    const mid = el("span", "mid");
    const mHead = el("span", "name-badges");
    mHead.append(el("strong", null, b.name), badgeChips(b));
    mid.append(mHead,
      el("span", "post-meta", b.category + " · " + b.area + ", " + (cityById(b.city)?.name || "") + " · " + (b.followers || 0) + " followers"));
    btn.append(mid, el("span", "go", "Map par dekho →"));
    btn.addEventListener("click", () => { setView("map"); selectCity(b.city); selectBusiness(b.id, true); });
    wrap.appendChild(btn);
  });
  const postsWrap = $("myPosts");
  postsWrap.textContent = "";
  if (!myPosts.length) postsWrap.appendChild(el("div", "empty-card", "Abhi koi post nahi. Posts page se pehli post karo."));
  myPosts.forEach((p) => postsWrap.appendChild(postCard(p)));
}

function setView(view) {
  state.view = view;
  document.body.classList.toggle("posts-mode", view === "posts");
  $("mapView").hidden = view !== "map";
  $("postsView").hidden = view !== "posts";
  $("profileView").hidden = view !== "profile";
  $("tabMap").classList.toggle("active", view === "map");
  $("tabPosts").classList.toggle("active", view === "posts");
  $("bottomMap").classList.toggle("active", view === "map");
  $("bottomPosts").classList.toggle("active", view === "posts");
  if (view === "posts") renderSocial();
  if (view === "profile") renderMyProfile();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function setFeedTab(tab) {
  state.feedTab = tab;
  $("feedForYou").classList.toggle("active", tab === "foryou");
  $("feedFollowing").classList.toggle("active", tab === "following");
  $("feedForYou").setAttribute("aria-selected", tab === "foryou" ? "true" : "false");
  $("feedFollowing").setAttribute("aria-selected", tab === "following" ? "true" : "false");
  renderSocial();
}

function updateCreateFab() {
  const wrap = document.querySelector(".create-fab-wrap");
  if (!wrap) return;
  const show = !!state.session && !isDemo() && myBusinesses().length > 0;
  wrap.hidden = !show;
  if (!show) { const m = $("createMenu"); if (m) m.hidden = true; }
}
function renderAll() { updateCreateFab(); renderCountries(); renderStats(); renderCityList(); renderPopular(); renderCategories(); renderStage(); renderProfile(); renderFeed(); renderSuggest(); if (state.view === "posts") renderSocial(); }
function setExplore(open) {
  const d = $("exploreDrawer"), t = $("exploreToggle");
  if (d) d.classList.toggle("closed", !open);
  if (t) t.setAttribute("aria-expanded", open ? "true" : "false");
}
function focusBusiness(b, zoom) {
  if (!b) return;
  const list = filteredBusinesses();
  const map = businessSlotMap(cityById(b.city), list);
  let slot = null;
  map.forEach((biz, key) => { if (biz.id === b.id) { const [gx, gy] = key.split(",").map(Number); slot = { gx, gy }; } });
  if (!slot) return;
  const c = iso(slot.gx, slot.gy);
  requestAnimationFrame(() => (() => { const vbW = 1180 * (window.innerWidth / Math.max(1, window.innerHeight)); focusWorldPoint(c[0] - 870 + vbW / 2, c[1] - 110 - 330 + 590, vbW, 1180, zoom || 2.25); })());
}
function selectCity(id, area) {
  state.city = id; state.area = area || null; state.selected = null;
  renderAll();
  setExplore(false);
  const mine = state.session ? state.businesses.find((b) => b.city === id && b.ownerEmail === state.session.email) : null;
  const first = mine || state.businesses.find((b) => b.city === id);
  if (first && !area) { state.selected = first.id; renderProfile(); focusBusiness(first, 2.25); }
  else if (area) { resetZoom(); setZoom(1.6, true); }
  else resetZoom();
}
function selectArea(area) {
  state.area = area;
  renderAll();
  if (area) setZoom(1.6, true); else resetZoom();
}
function goCountry() {
  state.city = null; state.area = null; state.selected = null;
  renderAll();
  resetZoom();
  setExplore(true);
}
function selectBusiness(id, focus) {
  state.selected = id;
  renderProfile();
  if (focus) focusBusiness(businessById(id), Math.max(state.zoom, 2.1));
}

function fillSelect(select, values) {
  select.textContent = "";
  values.forEach((v) => { const o = el("option", null, v.label); o.value = v.value; select.appendChild(o); });
}
function syncAreaOptions() {
  const form = $("businessForm");
  const city = cityById(form.city.value) || state.cities[0];
  fillSelect(form.area, city.areas.map((a) => ({ value: a, label: a })));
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

function isDemo() { return state.session && state.session.email === "demo@kluzar.pk"; }
function openModal(kind, preset) {
  if ((kind === "business" || kind === "post") && isDemo()) { alert("Demo account sirf dekhne ke liye hai — apna account banao, phir plot aur post dono milega."); return; }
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
  [state.countries, state.cities, state.businesses, state.posts] = await Promise.all([Api.listCountries(), Api.listCities(), Api.listBusinesses(), Api.listPosts()]);
  state.following = new Set(await Api.listFollowing());
  state.liked = new Set(await Api.listLiked());
  if (Api.listLikedComments) state.likedComments = new Set(await Api.listLikedComments());
  const form = $("businessForm");
  fillSelect(form.city, state.cities.map((c) => ({ value: c.id, label: c.name })));
  fillSelect(form.category, CATEGORIES.map((c) => ({ value: c, label: categoryIcon(c) + " " + c })));
  wireCustomCategory(form);
  syncAreaOptions();
  fillSocialSelects();
  renderAll();
  const hash = location.hash.replace("#", "");
  if (cityById(hash)) {
    selectCity(hash);
    const first = state.businesses.find((b) => b.city === hash);
    if (first) selectBusiness(first.id);
  }
}

const PENDING_TYPES = new Set(["openModal", "follow", "like", "comment", "view"]);
function validPending(a) {
  if (!a || !PENDING_TYPES.has(a.type)) return null;
  if (a.type === "openModal") {
    if (!["business", "post"].includes(a.kind)) return null;
    const preset = {};
    if (a.preset && cityById(a.preset.city)) preset.city = a.preset.city;
    if (a.preset && typeof a.preset.area === "string" && a.preset.area.length <= 40) preset.area = a.preset.area;
    if (a.preset && /^\d+(\.\d+)?,\d+(\.\d+)?$/.test(a.preset.plot || "")) preset.plot = a.preset.plot;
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
  const input = $("gatePassword");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  $("showPassBtn").textContent = show ? "Hide" : "Show";
});
$("forgotBtn").addEventListener("click", () => {
  $("authNote").textContent = "Password reset email wala system jald aa raha hai — abhi demo login ya apna account istemal karo.";
});
$("googleBtn").addEventListener("click", () => {
  $("authNote").textContent = "Google login jald aa raha hai — abhi email ya demo login istemal karo.";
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
$("demoLoginBtn").addEventListener("click", async () => {
  const session = await Api.login("demo@kluzar.pk", "demo-password-123");
  session.name = "Demo Business";
  try { localStorage.setItem("kluzar-business-session", JSON.stringify(session)); } catch {}
  applySession(session);
  await startApp();
  resumePending();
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
  const cities = state.cities.filter((c) => c.name.toLowerCase().includes(needle))
    .map((c) => ({ kind: "city", title: c.name, sub: countFor(c.id) + " buildings" + (countFor(c.id) ? " · Roshan" : ""), city: c.id }));
  if (cities.length) groups.push({ label: "Cities", items: cities });
  const areas = [];
  state.cities.forEach((c) => c.areas.forEach((a) => {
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

$("zoomInBtn").addEventListener("click", () => { const st = $("stage"); setZoom(state.zoom * 1.22, true, st.clientWidth / 2, st.clientHeight / 2); });
$("zoomOutBtn").addEventListener("click", () => { const st = $("stage"); setZoom(state.zoom / 1.22, true, st.clientWidth / 2, st.clientHeight / 2); });
$("zoomResetBtn").addEventListener("click", resetZoom);

(function wireStageGestures() {
  const stage = $("stage");
  let drag = null, moved = false;
  const pointers = new Map();
  let pinchDist = 0;
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = stage.getBoundingClientRect();
    setZoom(state.zoom * (e.deltaY < 0 ? 1.09 : 1 / 1.09), true, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  stage.addEventListener("pointerdown", (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const p = [...pointers.values()];
      pinchDist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      drag = null;
    } else {
      drag = { x: e.clientX, y: e.clientY, panX: state.panX, panY: state.panY, rotate: !!(e.shiftKey || e.button === 2) && !!state.city, orbit: state.orbit };
      moved = false;
    }
  });
  stage.addEventListener("pointermove", (e) => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2 && pinchDist > 0) {
      const p = [...pointers.values()];
      const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      const r = stage.getBoundingClientRect(); setZoom(state.zoom * (d / pinchDist), true, (p[0].x + p[1].x) / 2 - r.left, (p[0].y + p[1].y) / 2 - r.top);
      pinchDist = d;
      moved = true;
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    if (moved && drag.rotate) {
      setOrbit(drag.orbit + dx * 0.45);
      stage.classList.add("panning");
    } else if (moved) {
      state.panX = drag.panX + dx; state.panY = drag.panY + dy;
      clampPan(); applyZoom();
      stage.classList.add("panning");
    }
  });
  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    drag = null;
    stage.classList.remove("panning");
  };
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);
  stage.addEventListener("contextmenu", (e) => { if (state.city) e.preventDefault(); });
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
  if (myBusinesses().length > 0 && !(f.multiAgree && f.multiAgree.checked)) {
    err.textContent = "You have multiple businesses? Pehle agree wala box tick karo, phir ye additional business add hoga.";
    const wrap = $("multiBizWrap"); if (wrap) { wrap.classList.add("shake"); setTimeout(() => wrap.classList.remove("shake"), 500); }
    if (f.multiAgree) f.multiAgree.focus();
    return;
  }
  err.textContent = "";
  const regCity = cityById(f.city.value);
  const areaIdx = regCity ? Math.max(0, regCity.areas.indexOf(f.area.value)) : 0;
  const plotParts = state.pendingPlot ? state.pendingPlot.split(",").map(Number) : [5.875, 3.525];
  const regLat = regCity && typeof regCity.lat === "number" ? +(regCity.lat + Math.cos(areaIdx * 1.047) * 0.018 + (3.525 - plotParts[1]) * 0.0016).toFixed(6) : undefined;
  const regLng = regCity && typeof regCity.lng === "number" ? +(regCity.lng + Math.sin(areaIdx * 1.047) * 0.018 + (plotParts[0] - 5.875) * 0.0016).toFixed(6) : undefined;
  const b = await Api.createBusiness({
    lat: regLat, lng: regLng,
    name, country: state.country, city: f.city.value, area: f.area.value, category: resolveCategory(f, err), username: state.session ? state.session.username : undefined, dp: state.session ? state.session.dp : undefined,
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
  focusBusiness(b, 2.4);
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
    area: f.area ? f.area.value : "",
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
  const custom = form.customCategory ? form.customCategory.value.trim() : "";
  if (custom.length < 2) { if (errEl) errEl.textContent = "Other chuna hai to apni category ka naam likho."; if (form.customCategory) form.customCategory.focus(); return null; }
  return custom.slice(0, 40);
}
function fillSocialSelects() {
  const composer = $("composerForm");
  if (composer) {
    fillSelect(composer.business, state.businesses.map((b) => ({ value: b.id, label: b.name })));
    fillSelect(composer.city, state.cities.map((c) => ({ value: c.id, label: c.name })));
    fillSelect(composer.category, CATEGORIES.map((c) => ({ value: c, label: categoryIcon(c) + " " + c })));
    wireCustomCategory(composer);
    const syncComposer = () => {
      const city = cityById(composer.city.value) || state.cities[0];
      fillSelect(composer.area, city.areas.map((a) => ({ value: a, label: a })));
      const biz = businessById(composer.business.value);
      if (biz) {
        composer.city.value = biz.city;
        const c2 = cityById(biz.city);
        fillSelect(composer.area, c2.areas.map((a) => ({ value: a, label: a })));
        composer.area.value = biz.area;
        composer.category.value = biz.category;
        $("composerAvatar").textContent = biz.name.trim().charAt(0).toUpperCase();
      }
    };
    composer.business.addEventListener("change", syncComposer);
    composer.city.addEventListener("change", () => {
      const city = cityById(composer.city.value) || state.cities[0];
      fillSelect(composer.area, city.areas.map((a) => ({ value: a, label: a })));
    });
    syncComposer();
  }
  const pf = $("postForm");
  if (pf && pf.city) {
    fillSelect(pf.city, state.cities.map((c) => ({ value: c.id, label: c.name })));
    fillSelect(pf.category, CATEGORIES.map((c) => ({ value: c, label: categoryIcon(c) + " " + c })));
    wireCustomCategory(pf);
    const syncPost = () => {
      const city = cityById(pf.city.value) || state.cities[0];
      fillSelect(pf.area, city.areas.map((a) => ({ value: a, label: a })));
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
    city: f.city.value, area: f.area.value, category: resolveCategory(f, err) || "Other",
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
if (state.mode === "day") { document.body.classList.add("day-mode"); $("dayNightBtn").textContent = "☾ Night"; }
$("dayNightBtn").addEventListener("click", () => {
  state.mode = state.mode === "day" ? "night" : "day";
  document.body.classList.toggle("day-mode", state.mode === "day");
  const btn = $("dayNightBtn");
  btn.textContent = state.mode === "day" ? "☾ Night" : "☀ Day";
  btn.setAttribute("aria-pressed", state.mode === "day" ? "true" : "false");
  renderStage();
});
let orbitAnim = null;
function setOrbit(deg) {
  state.orbit = ((deg % 360) + 360) % 360;
  const ll = $("levelLabel"); if (ll && state.city) ll.textContent = zoomLevelName() + " · 360° " + Math.round(state.orbit) + "°";
  if (state.city) renderStage();
}
function orbitBy(deg) {
  if (!state.city) return;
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
    if (isDemo()) { $("settingsError").textContent = "Demo account sirf dekhne ke liye hai — DP badalne ke liye apna account banao."; return; }
    state.session = await Api.updateSession({ dp: result.url });
    applySession(state.session);
    renderMyProfile();
  });
wireUpload($("profileLogoInput"), "logo", $("profileLogoPreview"), $("profileLogoPreviewImg"), $("profileLogoInfo"), $("settingsError"),
  async (result) => {
    if (!result || !state.session) return;
    if (isDemo()) { $("settingsError").textContent = "Demo account sirf dekhne ke liye hai."; return; }
    const sel = $("logoBizSelect");
    const biz = sel && businessById(sel.value);
    if (!biz) { $("settingsError").textContent = "Pehle apna business list karo, phir logo lagega."; return; }
    await Api.updateBusiness(biz.id, { logo: result.url });
    biz.logo = result.url;
    renderAll();
  });
setAuthMode("login");
applySession(Api.getSession());
