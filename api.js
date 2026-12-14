const COUNTRIES = [
  { id:"pakistan", name:"Pakistan", active:true },
  { id:"uae", name:"UAE", active:false },
  { id:"saudi-arabia", name:"Saudi Arabia", active:false },
  { id:"uk", name:"UK", active:false },
  { id:"usa", name:"USA", active:false }
];
const CITIES = [
  { country:"pakistan", id:"karachi", name:"Karachi", x:157, y:406, lat:24.8608, lng:67.0011, color:"#26282a", areas:["Saddar","Clifton","DHA","Gulshan-e-Iqbal","North Nazimabad","Korangi","Malir","Gulistan-e-Johar","PECHS","Bahadurabad","Nazimabad","Orangi Town","Landhi","Shah Faisal Colony","Buffer Zone","North Karachi","Surjani Town","Kharadar","Lyari","SITE"], dy:4 },
  { country:"pakistan", id:"lahore", name:"Lahore", x:320, y:235, lat:31.5204, lng:74.3587, color:"#2e3033", areas:["Walled City","Gulberg","Model Town","Johar Town","DHA","Bahria Town","Cantt","Wapda Town","Valencia Town","Iqbal Town","Samanabad","Shadman","Faisal Town","Garden Town","Muslim Town","Ichhra","Mughalpura","Shahdara","Raiwind Road","Thokar Niaz Baig"], dx:12, anchor:"start", dy:24 },
  { country:"pakistan", id:"islamabad", name:"Islamabad", x:292, y:179, lat:33.7294, lng:73.0931, color:"#232527", areas:["Blue Area","F-7","F-10","G-9","G-11","I-8","DHA Phase 2","F-6","F-8","F-11","G-6","G-7","G-8","G-10","G-13","I-9","I-10","E-11","B-17","PWD"], dx:12, anchor:"start", dy:-6 },
  { country:"pakistan", id:"rawalpindi", name:"Rawalpindi", x:291, y:182, lat:33.5651, lng:73.0169, color:"#2a2c2e", areas:["Saddar","Satellite Town","Chaklala","Bahria Town","Adiala Road","Raja Bazaar"], dx:-12, anchor:"end", dy:-16 },
  { country:"pakistan", id:"faisalabad", name:"Faisalabad", x:293, y:237, dx:-12, anchor:"end", dy:14, lat:31.4504, lng:73.135, color:"#26282a", areas:["D Ground","Kohinoor City","Madina Town","Jinnah Colony","Peoples Colony","Canal Road"] },
  { country:"pakistan", id:"multan", name:"Multan", x:257, y:271, lat:30.1575, lng:71.5249, color:"#2e3033", areas:["Cantt","Gulgasht","Bosan Road","Shah Rukn-e-Alam","Old City"], dy:2 },
  { country:"pakistan", id:"peshawar", name:"Peshawar", x:259, y:172, dx:-12, anchor:"end", dy:-8, lat:34.0151, lng:71.5249, color:"#232527", areas:["Saddar","University Town","Hayatabad","Gulbahar","Ring Road"] },
  { country:"pakistan", id:"quetta", name:"Quetta", x:157, y:270, lat:30.1798, lng:66.975, color:"#2a2c2e", areas:["Cantt","Jinnah Road","Brewery Road","Sariab Road"], dy:2 },
  { country:"pakistan", id:"sialkot", name:"Sialkot", x:324, y:211, lat:32.4945, lng:74.5229, color:"#26282a", areas:["Cantt","Paris Road","Saddar","Kashmir Road","Daska Road","Model Town","Rangpura","Hajipura","Khawaja Safdar Road","Defence Road","Ugoki","Head Marala Road"], dx:12, anchor:"start", dy:-4 },
  { country:"pakistan", id:"gujranwala", name:"Gujranwala", x:316, y:219, lat:32.1877, lng:74.1945, color:"#2e3033", areas:["Satellite Town","GT Road","Model Town","Wapda Town","Civil Lines"], dx:-12, anchor:"end", dy:8 }
];

const PLACE_ROWS = [["Hyderabad","Sindh",25.396,68.377],["Sukkur","Sindh",27.705,68.857],["Larkana","Sindh",27.56,68.226],["Nawabshah","Sindh",26.244,68.41],["Mirpur Khas","Sindh",25.527,69.012],["Jacobabad","Sindh",28.276,68.451],["Shikarpur","Sindh",27.955,68.638],["Khairpur","Sindh",27.53,68.759],["Dadu","Sindh",26.731,67.776],["Thatta","Sindh",24.747,67.923],["Badin","Sindh",24.655,68.837],["Sanghar","Sindh",26.046,68.95],["Tando Allahyar","Sindh",25.46,68.717],["Tando Muhammad Khan","Sindh",25.124,68.537],["Umerkot","Sindh",25.361,69.736],["Mithi","Sindh",24.737,69.796],["Ghotki","Sindh",28.0,69.316],["Kashmore","Sindh",28.433,69.583],["Qambar","Sindh",27.59,68.0],["Kotri","Sindh",25.37,68.31],["Hala","Sindh",25.81,68.417],["Moro","Sindh",26.662,68.0],["Rohri","Sindh",27.683,68.9],["Ranipur","Sindh",27.283,68.517],["Sehwan","Sindh",26.423,67.862],["Bahawalpur","Punjab",29.395,71.683],["Sargodha","Punjab",32.074,72.686],["Gujrat","Punjab",32.574,74.078],["Jhelum","Punjab",32.933,73.727],["Kasur","Punjab",31.117,74.45],["Sheikhupura","Punjab",31.713,73.985],["Rahim Yar Khan","Punjab",28.421,70.298],["Sahiwal","Punjab",30.668,73.111],["Okara","Punjab",30.813,73.445],["Wah Cantt","Punjab",33.771,72.751],["Dera Ghazi Khan","Punjab",30.056,70.634],["Chiniot","Punjab",31.72,72.978],["Kamoke","Punjab",31.977,74.223],["Hafizabad","Punjab",32.07,73.69],["Sadiqabad","Punjab",28.308,70.129],["Burewala","Punjab",30.167,72.667],["Khanewal","Punjab",30.301,71.932],["Muzaffargarh","Punjab",30.071,71.193],["Mandi Bahauddin","Punjab",32.586,73.491],["Jhang","Punjab",31.278,72.318],["Pakpattan","Punjab",30.343,73.387],["Attock","Punjab",33.766,72.36],["Vehari","Punjab",30.045,72.352],["Khanpur","Punjab",28.647,70.655],["Daska","Punjab",32.335,74.35],["Gojra","Punjab",31.15,72.683],["Muridke","Punjab",31.802,74.255],["Bahawalnagar","Punjab",29.998,73.253],["Chakwal","Punjab",32.932,72.863],["Arifwala","Punjab",30.293,73.065],["Narowal","Punjab",32.104,74.874],["Khushab","Punjab",32.296,72.352],["Mianwali","Punjab",32.585,71.543],["Layyah","Punjab",30.969,70.94],["Bhakkar","Punjab",31.627,71.064],["Toba Tek Singh","Punjab",30.971,72.482],["Lodhran","Punjab",29.533,71.633],["Hasilpur","Punjab",29.693,72.55],["Chishtian","Punjab",29.8,72.85],["Ahmadpur East","Punjab",29.144,71.259],["Kamalia","Punjab",30.725,72.645],["Wazirabad","Punjab",32.443,74.12],["Taxila","Punjab",33.746,72.839],["Nankana Sahib","Punjab",31.45,73.708],["Pattoki","Punjab",31.013,73.848],["Jaranwala","Punjab",31.333,73.417],["Shakargarh","Punjab",32.261,75.159],["Samundri","Punjab",31.062,72.95],["Chunian","Punjab",30.966,73.979],["Hasan Abdal","Punjab",33.819,72.689],["Talagang","Punjab",32.933,72.417],["Sambrial","Punjab",32.476,74.356],["Pasrur","Punjab",32.265,74.663],["Zafarwal","Punjab",32.355,74.897],["Renala Khurd","Punjab",30.878,73.593],["Dipalpur","Punjab",30.67,73.65],["Fort Abbas","Punjab",29.193,72.859],["Haroonabad","Punjab",29.612,73.141],["Mailsi","Punjab",29.8,72.183],["Shujabad","Punjab",29.883,71.3],["Jalalpur Pirwala","Punjab",29.5,71.217],["Kot Addu","Punjab",30.467,70.967],["Taunsa","Punjab",30.7,70.65],["Rajanpur","Punjab",29.104,70.325],["Jampur","Punjab",29.643,70.596],["Alipur","Punjab",29.383,70.917],["Fateh Jang","Punjab",33.549,72.65],["Pindigheb","Punjab",33.233,72.267],["Sarai Alamgir","Punjab",32.9,73.75],["Kharian","Punjab",32.817,73.883],["Dinga","Punjab",32.633,73.717],["Phalia","Punjab",32.433,73.583],["Malakwal","Punjab",32.55,73.217],["Bhalwal","Punjab",32.267,72.9],["Shahpur","Punjab",32.283,72.467],["Sillanwali","Punjab",31.833,72.533],["Jauharabad","Punjab",32.283,72.283],["Quaidabad","Punjab",32.317,71.917],["Kalabagh","Punjab",32.967,71.55],["Isa Khel","Punjab",32.667,71.267],["Piplan","Punjab",32.283,71.367],["Kundian","Punjab",32.45,71.483],["Mardan","Khyber Pakhtunkhwa",34.198,72.04],["Mingora","Khyber Pakhtunkhwa",34.771,72.36],["Kohat","Khyber Pakhtunkhwa",33.588,71.442],["Abbottabad","Khyber Pakhtunkhwa",34.147,73.212],["Dera Ismail Khan","Khyber Pakhtunkhwa",31.831,70.902],["Mansehra","Khyber Pakhtunkhwa",34.333,73.2],["Swabi","Khyber Pakhtunkhwa",34.12,72.47],["Nowshera","Khyber Pakhtunkhwa",34.016,71.974],["Charsadda","Khyber Pakhtunkhwa",34.145,71.74],["Bannu","Khyber Pakhtunkhwa",32.986,70.605],["Haripur","Khyber Pakhtunkhwa",33.994,72.934],["Batkhela","Khyber Pakhtunkhwa",34.617,71.983],["Timergara","Khyber Pakhtunkhwa",34.827,71.843],["Chitral","Khyber Pakhtunkhwa",35.852,71.786],["Hangu","Khyber Pakhtunkhwa",33.531,71.06],["Tank","Khyber Pakhtunkhwa",32.217,70.383],["Lakki Marwat","Khyber Pakhtunkhwa",32.607,70.912],["Karak","Khyber Pakhtunkhwa",33.117,71.1],["Shangla","Khyber Pakhtunkhwa",34.85,72.633],["Battagram","Khyber Pakhtunkhwa",34.683,73.033],["Dir","Khyber Pakhtunkhwa",35.2,71.883],["Kabal","Khyber Pakhtunkhwa",34.783,72.283],["Khwazakhela","Khyber Pakhtunkhwa",34.933,72.467],["Matta","Khyber Pakhtunkhwa",34.933,72.417],["Balakot","Khyber Pakhtunkhwa",34.55,73.35],["Oghi","Khyber Pakhtunkhwa",34.5,73.0],["Havelian","Khyber Pakhtunkhwa",34.05,73.15],["Ghazi","Khyber Pakhtunkhwa",33.967,72.65],["Topi","Khyber Pakhtunkhwa",34.067,72.617],["Zaida","Khyber Pakhtunkhwa",34.067,72.533],["Rustam","Khyber Pakhtunkhwa",34.35,72.283],["Takht Bhai","Khyber Pakhtunkhwa",34.283,71.933],["Shergarh","Khyber Pakhtunkhwa",34.383,71.85],["Jehangira","Khyber Pakhtunkhwa",33.95,72.233],["Pabbi","Khyber Pakhtunkhwa",34.0,71.783],["Akora Khattak","Khyber Pakhtunkhwa",33.983,72.133],["Risalpur","Khyber Pakhtunkhwa",34.083,71.967],["Shabqadar","Khyber Pakhtunkhwa",34.217,71.583],["Tangi","Khyber Pakhtunkhwa",34.3,71.65],["Sadda","Khyber Pakhtunkhwa",33.7,70.333],["Parachinar","Khyber Pakhtunkhwa",33.9,70.1],["Wana","Khyber Pakhtunkhwa",32.3,69.583],["Miranshah","Khyber Pakhtunkhwa",33.0,70.067],["Razmak","Khyber Pakhtunkhwa",32.683,69.833],["Paharpur","Khyber Pakhtunkhwa",32.1,70.967],["Kulachi","Khyber Pakhtunkhwa",31.933,70.467],["Daraban","Khyber Pakhtunkhwa",31.733,70.333],["Gwadar","Balochistan",25.121,62.325],["Turbat","Balochistan",26.0,63.05],["Khuzdar","Balochistan",27.8,66.617],["Chaman","Balochistan",30.917,66.45],["Zhob","Balochistan",31.35,69.45],["Loralai","Balochistan",30.367,68.6],["Sibi","Balochistan",29.55,67.883],["Dera Murad Jamali","Balochistan",28.55,68.217],["Hub","Balochistan",25.033,66.883],["Uthal","Balochistan",25.8,66.617],["Kharan","Balochistan",28.583,65.417],["Panjgur","Balochistan",26.967,64.1],["Pasni","Balochistan",25.267,63.467],["Ormara","Balochistan",25.2,64.633],["Jiwani","Balochistan",25.05,61.75],["Dalbandin","Balochistan",28.883,64.4],["Nushki","Balochistan",29.55,66.017],["Kalat","Balochistan",29.033,66.583],["Mastung","Balochistan",29.8,66.85],["Pishin","Balochistan",30.583,67.0],["Qila Abdullah","Balochistan",30.733,66.65],["Qila Saifullah","Balochistan",30.7,68.35],["Muslim Bagh","Balochistan",30.817,67.733],["Harnai","Balochistan",30.1,67.933],["Ziarat","Balochistan",30.383,67.717],["Dera Bugti","Balochistan",29.033,69.167],["Kohlu","Balochistan",29.9,69.25],["Barkhan","Balochistan",29.9,69.517],["Jaffarabad","Balochistan",28.483,68.45],["Nasirabad","Balochistan",28.417,68.183],["Jhal Magsi","Balochistan",28.283,67.45],["Bela","Balochistan",26.233,66.317],["Winder","Balochistan",25.4,66.667],["Awaran","Balochistan",26.45,65.233],["Washuk","Balochistan",27.25,64.35],["Basima","Balochistan",27.883,65.05],["Surab","Balochistan",28.483,66.25],["Naushki","Balochistan",29.55,66.02],["Gilgit","Gilgit-Baltistan",35.92,74.314],["Skardu","Gilgit-Baltistan",35.297,75.633],["Hunza","Gilgit-Baltistan",36.316,74.65],["Chilas","Gilgit-Baltistan",35.417,74.1],["Gahkuch","Gilgit-Baltistan",36.183,73.767],["Astore","Gilgit-Baltistan",35.367,74.867],["Khaplu","Gilgit-Baltistan",35.167,76.333],["Shigar","Gilgit-Baltistan",35.433,75.733],["Danyore","Gilgit-Baltistan",35.917,74.383],["Jaglot","Gilgit-Baltistan",35.683,74.633],["Nagar","Gilgit-Baltistan",36.267,74.733],["Yasin","Gilgit-Baltistan",36.367,73.333],["Ishkoman","Gilgit-Baltistan",36.5,73.833],["Gupis","Gilgit-Baltistan",36.233,73.433],["Phander","Gilgit-Baltistan",36.183,72.933],["Muzaffarabad","Azad Kashmir",34.37,73.471],["Mirpur","Azad Kashmir",33.147,73.751],["Kotli","Azad Kashmir",33.517,73.9],["Rawalakot","Azad Kashmir",33.858,73.76],["Bagh","Azad Kashmir",33.981,73.776],["Bhimber","Azad Kashmir",32.974,74.078],["Hattian Bala","Azad Kashmir",34.183,73.733],["Haveli","Azad Kashmir",33.883,74.1],["Sudhanoti","Azad Kashmir",33.717,73.683],["Neelum","Azad Kashmir",34.583,74.05],["Dadyal","Azad Kashmir",33.35,73.65],["Chakswari","Azad Kashmir",33.25,73.85],["Samahni","Azad Kashmir",33.083,74.2],["Barnala","Azad Kashmir",32.867,74.25],["Hajira","Azad Kashmir",33.767,73.9]];
const slugifyPlace = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const PLACES = PLACE_ROWS.map(([name, province, lat, lng]) => ({
  country: "pakistan", id: slugifyPlace(name), name, province, lat, lng,
  x: Math.round((22.3 * lng - 1337) * 10) / 10, y: Math.round((1042 - 25.6 * lat) * 10) / 10,
  color: "#26282a", tier: "town",
  areas: ["Main Bazaar", "Cantt", "Model Town", "Satellite Town", "Old City", "GT Road"]
}));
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
    listPlaces: () => delay(PLACES),
    listBusinesses: () => delay(businesses.slice()),
    listPosts: () => delay(posts.slice()),
    createBusiness: (data) => {
      const b = Object.assign({ country:"pakistan", id:"b" + Date.now(), height: 110, followers: 0, buildingStyle:"shop", accent:"#d97706" }, data);
      if (typeof b.lat !== "number" || typeof b.lng !== "number") {
        const c = CITIES.concat(PLACES).find((x) => x.id === b.city);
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
