const COUNTRIES = [
  { id:"pakistan", name:"Pakistan", active:true },
  { id:"uae", name:"UAE", active:false },
  { id:"saudi-arabia", name:"Saudi Arabia", active:false },
  { id:"uk", name:"UK", active:false },
  { id:"usa", name:"USA", active:false }
];
const CITIES = [
  { country:"pakistan", id:"karachi", name:"Karachi", x:157, y:406, lat:24.8608, lng:67.0011, color:"#26282a", areas:["Saddar","Clifton","DHA","Gulshan-e-Iqbal","North Nazimabad","Korangi"], dy:4 },
  { country:"pakistan", id:"lahore", name:"Lahore", x:320, y:235, lat:31.5204, lng:74.3587, color:"#2e3033", areas:["Walled City","Gulberg","Model Town","Johar Town","DHA","Bahria Town"], dx:12, anchor:"start", dy:24 },
  { country:"pakistan", id:"islamabad", name:"Islamabad", x:292, y:179, lat:33.7294, lng:73.0931, color:"#232527", areas:["Blue Area","F-7","F-10","G-9","G-11","I-8","DHA Phase 2"], dx:12, anchor:"start", dy:-6 },
  { country:"pakistan", id:"rawalpindi", name:"Rawalpindi", x:291, y:182, lat:33.5651, lng:73.0169, color:"#2a2c2e", areas:["Saddar","Satellite Town","Chaklala","Bahria Town","Adiala Road","Raja Bazaar"], dx:-12, anchor:"end", dy:-16 },
  { country:"pakistan", id:"faisalabad", name:"Faisalabad", x:293, y:237, dx:-12, anchor:"end", dy:14, lat:31.4504, lng:73.135, color:"#26282a", areas:["D Ground","Kohinoor City","Madina Town","Jinnah Colony","Peoples Colony","Canal Road"] },
  { country:"pakistan", id:"multan", name:"Multan", x:257, y:271, lat:30.1575, lng:71.5249, color:"#2e3033", areas:["Cantt","Gulgasht","Bosan Road","Shah Rukn-e-Alam","Old City"], dy:2 },
  { country:"pakistan", id:"peshawar", name:"Peshawar", x:259, y:172, dx:-12, anchor:"end", dy:-8, lat:34.0151, lng:71.5249, color:"#232527", areas:["Saddar","University Town","Hayatabad","Gulbahar","Ring Road"] },
  { country:"pakistan", id:"quetta", name:"Quetta", x:157, y:270, lat:30.1798, lng:66.975, color:"#2a2c2e", areas:["Cantt","Jinnah Road","Brewery Road","Sariab Road"], dy:2 },
  { country:"pakistan", id:"sialkot", name:"Sialkot", x:324, y:211, lat:32.4945, lng:74.5229, color:"#26282a", areas:["Cantt","Paris Road","Saddar","Kashmir Road","Daska Road","Model Town"], dx:12, anchor:"start", dy:-4 },
  { country:"pakistan", id:"gujranwala", name:"Gujranwala", x:316, y:219, lat:32.1877, lng:74.1945, color:"#2e3033", areas:["Satellite Town","GT Road","Model Town","Wapda Town","Civil Lines"], dx:-12, anchor:"end", dy:8 }
];
const BUILDING_STYLES = [
  { id:"shop", name:"Shop", urdu:"Dukaan", desc:"Glass front + awning" },
  { id:"restaurant", name:"Restaurant", urdu:"Khana", desc:"Terrace + warm lights" },
  { id:"salon", name:"Salon", urdu:"Salon", desc:"Sleek glass studio" },
  { id:"clinic", name:"Clinic", urdu:"Clinic", desc:"Saaf, cross board" },
  { id:"office", name:"Office Tower", urdu:"Office", desc:"Unchi glass building" },
  { id:"warehouse", name:"Warehouse", urdu:"Godam", desc:"Wide, shutter door" }
];
const BUILDING_ACCENTS = ["#d97706","#2563eb","#be5a6b","#0f766e","#c2410c","#475569"];
const CATEGORIES = ["Restaurant/Food","Salon/Beauty","Clinic/Health","Retail/Shop","Electronics","Clothing","Grocery","Pharmacy","Education","Real Estate","Automotive","Construction","IT/Software","Marketing","Hotel/Travel","Gym/Fitness","Jewellery","Furniture","Agriculture","Manufacturing","Services","Other"];
const CATEGORY_ICONS = {"Restaurant/Food":"☕","Salon/Beauty":"✂","Clinic/Health":"⚕","Retail/Shop":"▦","Electronics":"⚡","Clothing":"♟","Grocery":"▤","Pharmacy":"✚","Education":"✎","Real Estate":"⌂","Automotive":"⬢","Construction":"▲","IT/Software":"</>","Marketing":"➤","Hotel/Travel":"✈","Gym/Fitness":"◆","Jewellery":"◇","Furniture":"▭","Agriculture":"♣","Manufacturing":"⚙","Services":"⚒","Other":"✦"};
const categoryIcon = (c) => CATEGORY_ICONS[c] || "✦";

const BADGES = {
  founder: { id:"founder", label:"Founder", icon:"★", title:"Kluzar Business Map ke founder" },
  first10: { id:"first10", label:"First 10", icon:"◆", title:"Pehle 10 users mein se ek — early member" },
  website: { id:"website", label:"Website", icon:"🌐", title:"Is business ki apni website hai" }
};
const seedBusinesses = []; // No demo buildings — Zain (Kluzar admin/founder) will add the first building himself.
const seedPosts = []; // No demo posts — feed starts empty with a friendly empty state.

const Api = (() => {
  let businesses = seedBusinesses.map((b) => Object.assign({}, b));
  let posts = seedPosts.map((p) => Object.assign({}, p, { comments: (p.comments || []).map((c) => Object.assign({}, c, { replies: (c.replies || []).map((r) => Object.assign({}, r)) })) }));
  const liked = new Set();
  const likedComments = new Set();
  const following = new Set();
  const delay = (v) => new Promise((r) => setTimeout(() => r(v), 60));
  const RESERVED_USERNAMES = new Set(["admin","kluzar","founder","support","help","official","business","map","pakistan","moderator","system","root","api","login","signup","guest","demo","info","contact","kluzarhq","kluzarofficial"]);
  const normalizeUsername = (u) => String(u || "").trim().toLowerCase().replace(/^@+/, "");
  function takenUsernames() {
    const taken = new Set(RESERVED_USERNAMES);
    seedBusinesses.forEach((b) => { if (b.username) taken.add(b.username); });
    businesses.forEach((b) => { if (b.username) taken.add(normalizeUsername(b.username)); });
    try { JSON.parse(localStorage.getItem("kluzar-business-usernames") || "[]").forEach((u) => taken.add(normalizeUsername(u))); } catch {}
    return taken;
  }
  function checkUsernameSync(raw) {
    const username = normalizeUsername(raw);
    if (!/^[a-z][a-z0-9_.]{2,19}$/.test(username)) return { username, available:false, reason:"Username 3–20 harf ka ho, angrezi chhote harf se shuru, sirf a-z, 0-9, dot ya underscore.", suggestions:[] };
    if (RESERVED_USERNAMES.has(username)) return { username, available:false, reason:"Ye username reserved hai, koi aur chuno.", suggestions:[username + ".pk", username + "_official1", "the" + username].filter((s) => !takenUsernames().has(s)) };
    if (takenUsernames().has(username)) {
      const taken = takenUsernames();
      const suggestions = [username + "1", username + ".pk", username + "_pk", "the" + username, username + "official"].filter((s) => /^[a-z][a-z0-9_.]{2,19}$/.test(s) && !taken.has(s)).slice(0, 3);
      return { username, available:false, reason:"@" + username + " pehle se liya hua hai — username dobara istemal nahi ho sakta.", suggestions };
    }
    return { username, available:true, reason:"@" + username + " available hai ✓", suggestions:[] };
  }
  return {
    checkUsername: (u) => delay(checkUsernameSync(u)),
    listCountries: () => delay(COUNTRIES),
    listCities: () => delay(CITIES),
    listBusinesses: () => delay(businesses.slice()),
    listPosts: () => delay(posts.slice()),
    createBusiness: (data) => {
      const b = Object.assign({ country:"pakistan", id:"b" + Date.now(), height: 110, followers: 0, buildingStyle:"shop", accent:"#d97706" }, data);
      if (typeof b.lat !== "number" || typeof b.lng !== "number") {
        const c = CITIES.find((x) => x.id === b.city);
        if (c && typeof c.lat === "number") {
          const ai = Math.max(0, c.areas.indexOf(b.area));
          const ang = ai * 1.047, r = 0.018 + ai * 0.004;
          b.lat = +(c.lat + Math.cos(ang) * r).toFixed(6);
          b.lng = +(c.lng + Math.sin(ang) * r).toFixed(6);
        }
      }
      businesses = [b].concat(businesses);
      return delay(b);
    },
    createPost: (data) => {
      const p = Object.assign({ country:"pakistan", id:"p" + Date.now(), when:"abhi", likes:0, shares:0, image:false, comments:[] }, data);
      posts = [p].concat(posts);
      return delay(Object.assign({}, p));
    },
    toggleLike: (postId) => {
      const p = posts.find((x) => x.id === postId);
      if (!p) return delay(null);
      if (liked.has(postId)) { liked.delete(postId); p.likes = Math.max(0, p.likes - 1); }
      else { liked.add(postId); p.likes += 1; }
      return delay({ id: p.id, likes: p.likes, liked: liked.has(postId) });
    },
    addComment: (postId, data) => {
      const p = posts.find((x) => x.id === postId);
      if (!p) return delay(null);
      const text = String(data.text || "").trim().slice(0, 500);
      if (!text) return delay(null);
      const c = { id: "c" + Date.now() + Math.floor(Math.random() * 999), name: data.name || "Mehmaan", username: data.username || "", userNumber: data.userNumber, dp: data.dp, badges: data.badges || [], displayBadge: data.displayBadge, text, when: "abhi", mins: 0, likes: 0, replies: [] };
      if (data.parentId) {
        const parent = p.comments.find((x) => x.id === data.parentId);
        if (!parent) return delay(null);
        parent.replies = (parent.replies || []).concat([c]);
      } else {
        p.comments = p.comments.concat([c]);
      }
      return delay({ id: p.id, comment: c, comments: p.comments.slice() });
    },
    toggleCommentLike: (postId, commentId) => {
      const p = posts.find((x) => x.id === postId);
      if (!p) return delay(null);
      let target = null;
      (p.comments || []).forEach((c) => {
        if (c.id === commentId) target = c;
        (c.replies || []).forEach((r) => { if (r.id === commentId) target = r; });
      });
      if (!target) return delay(null);
      if (likedComments.has(commentId)) { likedComments.delete(commentId); target.likes = Math.max(0, (target.likes || 0) - 1); }
      else { likedComments.add(commentId); target.likes = (target.likes || 0) + 1; }
      return delay({ id: commentId, likes: target.likes, liked: likedComments.has(commentId) });
    },
    listLikedComments: () => delay([...likedComments]),
    pinComment: (postId, commentId) => {
      const p = posts.find((x) => x.id === postId);
      if (!p) return delay(null);
      const target = (p.comments || []).find((c) => c.id === commentId);
      if (!target) return delay(null);
      const willPin = !target.pinned;
      (p.comments || []).forEach((c) => { c.pinned = false; });
      target.pinned = willPin;
      return delay({ id: p.id, pinnedId: willPin ? commentId : null, comments: p.comments.slice() });
    },
    listMentionables: (query) => {
      const q = String(query || "").toLowerCase();
      const people = [
        { name: "Zain", username: "zain", userNumber: 1, badges: ["founder", "first10"] },
        { name: "Bilal S.", username: "bilalsialkot", userNumber: 8, badges: ["first10"] },
        { name: "Fatima K.", username: "fatimalahore", userNumber: 9, badges: ["first10"] },
        { name: "Usman R.", username: "usmankarachi", userNumber: 15 },
        { name: "Ayesha M.", username: "ayeshadha", userNumber: 16 },
        { name: "Hassan A.", username: "hassanclifton", userNumber: 17 }
      ];
      const biz = businesses.filter((b) => b.username).map((b) => ({ name: b.name, username: b.username, userNumber: b.userNumber, badges: b.badges || [], displayBadge: b.displayBadge, dp: b.dp, city: b.city }));
      const seen = new Set(); const all = [];
      biz.concat(people).forEach((x) => { if (!seen.has(x.username)) { seen.add(x.username); all.push(x); } });
      return delay(all.filter((x) => !q || x.username.toLowerCase().includes(q) || x.name.toLowerCase().includes(q)).slice(0, 6));
    },
    sharePost: (postId) => {
      const p = posts.find((x) => x.id === postId);
      if (!p) return delay(null);
      p.shares += 1;
      return delay({ id: p.id, shares: p.shares });
    },
    toggleFollow: (businessId) => {
      const b = businesses.find((x) => x.id === businessId);
      if (!b) return delay(null);
      if (following.has(businessId)) { following.delete(businessId); b.followers = Math.max(0, (b.followers || 0) - 1); }
      else { following.add(businessId); b.followers = (b.followers || 0) + 1; }
      return delay({ id: b.id, followers: b.followers, following: following.has(businessId) });
    },
    listFollowing: () => delay([...following]),
    listLiked: () => delay([...liked]),
    auth: (email) => delay({ email, token:"mock-session" }),
    getSession: () => {
      try { const raw = localStorage.getItem("kluzar-business-session"); const parsed = raw ? JSON.parse(raw) : null; if (parsed && parsed.email === "demo@kluzar.pk") { localStorage.removeItem("kluzar-business-session"); return null; } return parsed; }
      catch { return null; }
    },
    login: (email, password) => {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) return Promise.reject(new Error("Email theek likho."));
      if (!password || password.length < 10) return Promise.reject(new Error("Password kam az kam 10 characters ka ho."));
      const isFounder = /zain/i.test(email); const session = { email, username: isFounder ? "zain" : email.split("@")[0].replace(/[^a-z0-9_.]/g, ""), name: isFounder ? "Zain" : email.split("@")[0], userNumber: isFounder ? 1 : 14, badges: isFounder ? ["founder"] : [], token: "mock-session", at: Date.now() };
      try { localStorage.setItem("kluzar-business-session", JSON.stringify(session)); } catch {}
      return delay(session);
    },
    signup: (name, username, email, password) => {
      if (!name || name.trim().length < 2) return Promise.reject(new Error("Apna naam likho."));
      const check = checkUsernameSync(username);
      if (!check.available) return Promise.reject(new Error(check.reason + (check.suggestions.length ? " Ye try karo: " + check.suggestions.map((s) => "@" + s).join(", ") : "")));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) return Promise.reject(new Error("Email theek likho."));
      if (!password || password.length < 10) return Promise.reject(new Error("Password kam az kam 10 characters ka ho."));
      let nextNumber = 14; try { nextNumber = Number(localStorage.getItem("kluzar-business-user-count") || 13) + 1; localStorage.setItem("kluzar-business-user-count", String(nextNumber)); } catch {}
      try { const reg = JSON.parse(localStorage.getItem("kluzar-business-usernames") || "[]"); reg.push(check.username); localStorage.setItem("kluzar-business-usernames", JSON.stringify(reg)); } catch {}
      const session = { email, username: check.username, name: name.trim(), userNumber: nextNumber, badges: nextNumber <= 10 ? ["first10"] : [], token: "mock-session", at: Date.now() };
      try { localStorage.setItem("kluzar-business-session", JSON.stringify(session)); } catch {}
      return delay(session);
    },
    setDisplayBadge: (choice) => {
      const allowed = ["founder", "first10", "website", "none", null];
      if (!allowed.includes(choice)) return Promise.reject(new Error("Badge choice theek nahi hai."));
      let session = null;
      try { session = JSON.parse(localStorage.getItem("kluzar-business-session") || "null"); } catch {}
      if (!session) return Promise.reject(new Error("Pehle login karo."));
      if (choice === null) delete session.displayBadge; else session.displayBadge = choice;
      try { localStorage.setItem("kluzar-business-session", JSON.stringify(session)); } catch {}
      return delay(session);
    },
    updateSession: (patch) => {
      let session = null;
      try { session = JSON.parse(localStorage.getItem("kluzar-business-session") || "null"); } catch {}
      if (!session) return Promise.reject(new Error("Pehle login karo."));
      Object.assign(session, patch || {});
      try { localStorage.setItem("kluzar-business-session", JSON.stringify(session)); } catch {}
      return delay(session);
    },
    updateBusiness: (businessId, patch) => {
      const b = businesses.find((x) => x.id === businessId);
      if (!b) return delay(null);
      Object.assign(b, patch || {});
      return delay(Object.assign({}, b));
    },
    uploadImage: (kind, meta) => {
      const caps = { post: 180 * 1024, dp: 30 * 1024, logo: 30 * 1024 };
      if (!caps[kind]) return Promise.reject(new Error("Upload type theek nahi hai."));
      if (!meta || !meta.dataUrl || !/^data:image\/(webp|jpeg);base64,/.test(meta.dataUrl)) return Promise.reject(new Error("Sirf compressed WebP/JPEG image qabool hai."));
      if (meta.size > caps[kind]) return Promise.reject(new Error("Image ab bhi bari hai — compress karke dobara try karo."));
      const ext = meta.contentType === "image/webp" ? "webp" : "jpg";
      return delay({ url: meta.dataUrl, key: "uploads/" + kind + "/" + Date.now() + "." + ext, size: meta.size, width: meta.width, height: meta.height, contentType: meta.contentType, storage: "r2-mock" });
    },
    logout: () => {
      try { localStorage.removeItem("kluzar-business-session"); } catch {}
      return delay(true);
    }
  };
})();
