const COUNTRIES = [
  { id:"pakistan", name:"Pakistan", active:true },
  { id:"uae", name:"UAE", active:false },
  { id:"saudi-arabia", name:"Saudi Arabia", active:false },
  { id:"uk", name:"UK", active:false },
  { id:"usa", name:"USA", active:false }
];
const CITIES = [
  { country:"pakistan", id:"karachi", name:"Karachi", x:157, y:406, color:"#26282a", areas:["Clifton","Gulshan-e-Iqbal","North Nazimabad","Saddar","DHA","Korangi"], dy:4 },
  { country:"pakistan", id:"lahore", name:"Lahore", x:320, y:235, color:"#2e3033", areas:["Gulberg","DHA","Johar Town","Model Town","Walled City","Bahria Town"], dx:12, anchor:"start", dy:24 },
  { country:"pakistan", id:"islamabad", name:"Islamabad", x:292, y:179, color:"#232527", areas:["F-7","F-10","G-9","Blue Area","I-8","DHA Phase 2"], dx:12, anchor:"start", dy:-6 },
  { country:"pakistan", id:"rawalpindi", name:"Rawalpindi", x:291, y:182, color:"#2a2c2e", areas:["Saddar","Bahria Town","Chaklala","Satellite Town","Adiala Road"], dx:-12, anchor:"end", dy:-16 },
  { country:"pakistan", id:"faisalabad", name:"Faisalabad", x:293, y:237, color:"#26282a", areas:["D Ground","Kohinoor City","Madina Town","Jinnah Colony"], dx:-12, anchor:"end", dy:-4 },
  { country:"pakistan", id:"multan", name:"Multan", x:257, y:271, color:"#2e3033", areas:["Cantt","Gulgasht","Bosan Road","Shah Rukn-e-Alam"], dy:2 },
  { country:"pakistan", id:"peshawar", name:"Peshawar", x:259, y:172, color:"#232527", areas:["University Town","Hayatabad","Saddar","Ring Road"], dx:-12, anchor:"end", dy:-10 },
  { country:"pakistan", id:"quetta", name:"Quetta", x:157, y:270, color:"#2a2c2e", areas:["Cantt","Jinnah Road","Brewery Road","Sariab Road"], dy:2 },
  { country:"pakistan", id:"sialkot", name:"Sialkot", x:324, y:211, color:"#26282a", areas:["Cantt","Paris Road","Kashmir Road","Daska Road"], dx:12, anchor:"start", dy:-4 },
  { country:"pakistan", id:"gujranwala", name:"Gujranwala", x:316, y:219, color:"#2e3033", areas:["Satellite Town","GT Road","Model Town","Wapda Town"], dx:-12, anchor:"end", dy:8 }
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
const seedBusinesses = [
  { country:"pakistan", id:"b0", name:"Kluzar HQ", username:"zain", dp:"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%2316a34a'/%3E%3Ctext x='50' y='68' font-size='58' font-family='Arial' font-weight='900' fill='white' text-anchor='middle'%3EZ%3C/text%3E%3C/svg%3E", ownerName:"Zain", ownerEmail:"zain@kluzar.com", userNumber:1, badges:["founder"], city:"sialkot", area:"Cantt", category:"Services", website:"https://kluzar.com", whatsapp:"+92 328 5049744", phone:"", showWebsite:true, showWhatsapp:true, showPhone:false, buildingStyle:"office", accent:"#16a34a", height:150, followers:999 },
  { country:"pakistan", id:"b1", userNumber:2, name:"Ahmed Electronics", username:"ahmedelectronics", displayBadge:"website", city:"sialkot", area:"Paris Road", category:"Electronics", website:"https://example.pk", whatsapp:"+92 300 1234567", phone:"+92 52 1234567", showWebsite:true, showWhatsapp:true, showPhone:false, buildingStyle:"shop", accent:"#d97706", height:150, followers:128 },
  { country:"pakistan", id:"b2", userNumber:3, name:"Sialkot Sports House", username:"sialkotsportshouse", city:"sialkot", area:"Cantt", category:"Clothing", website:"https://example.pk", whatsapp:"+92 321 7654321", phone:"", showWebsite:true, showWhatsapp:true, showPhone:false, buildingStyle:"shop", accent:"#2563eb", height:118, followers:86 },
  { country:"pakistan", id:"b3", userNumber:4, name:"Chai Wala Café", username:"chaiwalacafe", city:"lahore", area:"Gulberg", category:"Restaurant/Food", website:"", whatsapp:"+92 333 1112233", phone:"", showWebsite:false, showWhatsapp:true, showPhone:false, buildingStyle:"restaurant", accent:"#b45309", height:104, followers:214 },
  { country:"pakistan", id:"b4", userNumber:11, name:"Gulberg Salon Studio", username:"gulbergsalon", city:"lahore", area:"DHA", category:"Salon/Beauty", website:"https://example.pk", whatsapp:"+92 345 9988776", phone:"", showWebsite:true, showWhatsapp:true, showPhone:false, buildingStyle:"salon", accent:"#be5a6b", height:132, followers:167 },
  { country:"pakistan", id:"b5", userNumber:5, name:"Karachi Biryani Point", username:"karachibiryani", city:"karachi", area:"Saddar", category:"Restaurant/Food", website:"https://example.pk", whatsapp:"+92 300 5556677", phone:"", showWebsite:true, showWhatsapp:true, showPhone:false, buildingStyle:"restaurant", accent:"#c2410c", height:96, followers:342 },
  { country:"pakistan", id:"b6", userNumber:12, name:"Clifton Dental Clinic", username:"cliftondental", city:"karachi", area:"Clifton", category:"Clinic/Health", website:"https://example.pk", whatsapp:"+92 312 4445566", phone:"+92 21 1234567", showWebsite:true, showWhatsapp:true, showPhone:true, buildingStyle:"clinic", accent:"#0f766e", height:142, followers:98 },
  { country:"pakistan", id:"b7", userNumber:13, name:"F-7 Book Store", username:"f7bookstore", city:"islamabad", area:"F-7", category:"Education", website:"", whatsapp:"+92 334 7778899", phone:"", showWebsite:false, showWhatsapp:true, showPhone:false, buildingStyle:"shop", accent:"#475569", height:88, followers:57 },
  { country:"pakistan", id:"b8", userNumber:6, name:"Multan Mango Traders", username:"multanmango", city:"multan", area:"Cantt", category:"Grocery", website:"https://example.pk", whatsapp:"+92 300 9990011", phone:"", showWebsite:true, showWhatsapp:true, showPhone:false, buildingStyle:"warehouse", accent:"#78716c", height:110, followers:73 }
];
const seedPosts = [
  { country:"pakistan", id:"p0", businessId:"b0", city:"sialkot", area:"Cantt", category:"Services", business:"Kluzar HQ", title:"Business Map khul gaya hai", body:"Apna sheher chuno, khaali plot lo, apni building khari karo. Pehle 10 users ko First 10 badge milega.", when:"abhi", likes:256, shares:41, image:true, comments:[{id:"c01", name:"Zain", username:"zain", userNumber:1, text:"Sawal ho to yahin pooch lo, main khud jawab dunga. @ahmedelectronics tum bhi apni building dikhao!", when:"abhi", mins:4, likes:38, pinned:true, badges:["founder","first10"], replies:[{id:"c01r1", name:"Bilal S.", username:"bilalsialkot", userNumber:8, text:"Zain bhai, Sialkot mein plot mil gaya, shukriya!", when:"abhi", mins:2, likes:5, badges:["first10"]}]}] },
  { country:"pakistan", id:"p1", businessId:"b1", city:"sialkot", area:"Paris Road", category:"Electronics", business:"Ahmed Electronics", title:"LED TV par Eid offer — 15% off", body:"Paris Road wali branch par is haftay saaray LED models par discount. WhatsApp par order karo, ghar delivery free.", when:"2 ghantay pehle", likes:48, shares:9, image:true, comments:[{id:"c11", name:"Bilal S.", username:"bilalsialkot", userNumber:8, text:"55 inch wala available hai?", when:"1 ghanta pehle", mins:62, likes:3, replies:[{id:"c11r1", name:"Ahmed Electronics", username:"ahmedelectronics", userNumber:2, badges:["first10","website"], text:"@bilalsialkot ji bhai, stock mein hai. WhatsApp kar dein.", when:"45 min pehle", mins:45, likes:7}]},{id:"c12", name:"Zain", username:"zain", userNumber:1, badges:["founder","first10"], text:"Board bohat saaf lag raha hai, mashallah.", when:"30 min pehle", mins:30, likes:12, pinned:true}] },
  { country:"pakistan", id:"p2", businessId:"b3", city:"lahore", area:"Gulberg", category:"Restaurant/Food", business:"Chai Wala Café", title:"Subah ka nashta ab Gulberg mein", body:"Halwa puri aur doodh patti, roz subah 7 se 12. Doston ko tag karo.", when:"5 ghantay pehle", likes:132, shares:21, image:true, comments:[{id:"c21", name:"Fatima K.", username:"fatimalahore", userNumber:9, text:"Kal subah aa rahi hoon doston ke saath! @chaiwalacafe table book kar dein?", when:"3 ghantay pehle", mins:180, likes:14, badges:["first10"], replies:[{id:"c21r1", name:"Chai Wala Café", username:"chaiwalacafe", userNumber:4, text:"@fatimalahore zaroor, khirki wali table aap ki!", when:"2 ghantay pehle", mins:125, likes:9}]}] },
  { country:"pakistan", id:"p3", businessId:"b5", city:"karachi", area:"Saddar", category:"Restaurant/Food", business:"Karachi Biryani Point", title:"Friday special degh order open", body:"Office lunch ke liye degh booking shuru. Pehle 10 orders par raita free.", when:"kal", likes:210, shares:44, image:false, comments:[{id:"c31", name:"Usman R.", username:"usmankarachi", userNumber:15, text:"Hamari office ki har Friday yahin se aati hai, best hai.", when:"kal", mins:1500, likes:22}] },
  { country:"pakistan", id:"p4", businessId:"b7", city:"islamabad", area:"F-7", category:"Education", business:"F-7 Book Store", title:"Nayi Urdu adab ki kitabein aa gayi", body:"Is haftay nayi collection shelf par hai. Students ke liye 10% riayat.", when:"kal", likes:67, shares:12, image:false, comments:[] },
  { country:"pakistan", id:"p5", businessId:"b4", city:"lahore", area:"DHA", category:"Salon/Beauty", business:"Gulberg Salon Studio", title:"Bridal season booking open hai", body:"December ki dates jaldi bhar rahi hain. Trial makeup bilkul free, pehle aa kar dekh lo.", when:"2 din pehle", likes:94, shares:18, image:true, comments:[{id:"c51", name:"Ayesha M.", username:"ayeshadha", userNumber:16, text:"Meri behan ki booking confirm ho gayi, shukriya!", when:"2 din pehle", mins:2900, likes:11}] },
  { country:"pakistan", id:"p6", businessId:"b2", city:"sialkot", area:"Cantt", category:"Clothing", business:"Sialkot Sports House", title:"Football season — team kits tayyar", body:"Apni mohalla team ke liye custom kit banwao, naam aur number ke saath. 10 kits par 1 free.", when:"2 din pehle", likes:58, shares:7, image:false, comments:[] },
  { country:"pakistan", id:"p7", businessId:"b6", city:"karachi", area:"Clifton", category:"Clinic/Health", business:"Clifton Dental Clinic", title:"Muft dental checkup camp — Sunday", body:"Is Sunday subah 10 se 2 tak muft checkup. Appointment WhatsApp par le lo, line se bacho.", when:"3 din pehle", likes:176, shares:63, image:false, comments:[{id:"c71", name:"Hassan A.", username:"hassanclifton", userNumber:17, text:"Bohat achi khidmat hai, Allah ajar de.", when:"3 din pehle", mins:4300, likes:19}] },
  { country:"pakistan", id:"p8", businessId:"b8", city:"multan", area:"Cantt", category:"Grocery", business:"Multan Mango Traders", title:"Chaunsa ki pehli khep aa gayi", body:"Multan ke mashhoor chaunsa aam, peti ghar tak. Bahir mulk bhejna ho to packing bhi ho jayegi.", when:"4 din pehle", likes:143, shares:29, image:true, comments:[] }
];

const Api = (() => {
  let businesses = seedBusinesses.map((b) => Object.assign({}, b));
  let posts = seedPosts.map((p) => Object.assign({}, p, { comments: (p.comments || []).map((c) => Object.assign({}, c, { replies: (c.replies || []).map((r) => Object.assign({}, r)) })) }));
  const liked = new Set();
  const likedComments = new Set();
  const following = new Set(["b3"]);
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
      try { const raw = localStorage.getItem("kluzar-business-session"); return raw ? JSON.parse(raw) : null; }
      catch { return null; }
    },
    login: (email, password) => {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) return Promise.reject(new Error("Email theek likho."));
      if (!password || password.length < 10) return Promise.reject(new Error("Password kam az kam 10 characters ka ho."));
      const isFounder = /zain/i.test(email); const isDemo = email === "demo@kluzar.pk"; const session = { email, username: isFounder ? "zain" : isDemo ? "demo_business" : email.split("@")[0].replace(/[^a-z0-9_.]/g, ""), name: isFounder ? "Zain" : email.split("@")[0], userNumber: isFounder ? 1 : isDemo ? 7 : 14, badges: isFounder ? ["founder"] : isDemo ? ["first10"] : [], token: "mock-session", at: Date.now() };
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
