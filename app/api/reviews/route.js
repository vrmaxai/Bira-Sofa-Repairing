import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 480;          // 2 to 8 lines ke liye exact token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Bira Sofa Repairing, Birsanagar, Jamshedpur)
   Address: Zone No-08, H.No-E/17 First Floor, Centre Rd, Birsanagar,
            Jamshedpur, Jharkhand 831004
   Timings: Open till 10 PM | 4.7★–4.8★ Rated | Women-Owned
   Legacy: Rooted in craftsmanship since 2006 (founded by artisan Birdatt Singh),
   repair brand launched in 2018, expanded in 2025 with 12,850+ satisfied customers
   Specialties & Services Analyzed:
   1. Sofa Repair & Restoration:
      - Cushion & high-density foam replacement
      - Complete upholstery, fabric & leatherette fabric change
      - Broken wooden frame & structural repairs, spring/belt fixing
      - Reviving worn-out sofas to look and feel brand new
   2. Custom Made-to-Order Furniture:
      - Custom-made sofas, L-shape / sectional sofas & upholstered bed frames
   3. Extras & Convenience:
      - Old furniture exchange options & interior design guidance
      - Convenient pickup, doorstep delivery & in-store fabric selection
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Bira Sofa Repairing team';
const SHOP_WORD = 'sofa repairing, restoration and custom furniture workshop';
const PRODUCT_WORD = 'sofa repairing, upholstery & foam replacement, wooden frame restoration, custom sectional sofas or old furniture exchange';

// Service & Product Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'sofa repair|restoration|revive|worn sofa|repairing',              w: 10, variants: [['Complete Sofa Restoration', 5], ['Sofa Cushion & Foam Repair', 4]] },
  { n: 'upholstery|fabric|leatherette|cloth|cover|stitching',             w: 10, variants: [['Sofa Upholstery & Fabric Change', 5], ['Leatherette & Velvet Re-Upholstery', 3]] },
  { n: 'wooden frame|frame repair|broken frame|structural|spring|sagging', w: 9, variants: [['Broken Wooden Frame Repair', 5], ['Structural & Spring Fixing', 3]] },
  { n: 'custom sofa|sectional|l-shape|upholstered bed|made to order',     w: 9,  variants: [['Custom L-Shape / Sectional Sofa', 4], ['Upholstered Bed Frame', 3], ['Made-to-Order Sofa Set', 3]] },
  { n: 'exchange|old furniture|interior|pickup|delivery',                 w: 7,  variants: [['Old Furniture Exchange', 4], ['Doorstep Pickup & Delivery', 3]] },
];

// Dedicated Local SEO Keywords covering Jamshedpur, Birsanagar, Jharkhand & Sofa Repair/Custom Furniture
const SEO_KEYWORDS = [
  'best sofa repairing in Jamshedpur',
  'Bira Sofa Repairing Birsanagar Jamshedpur',
  'sofa upholstery and foam replacement in Jamshedpur',
  'broken sofa wooden frame repair in Jamshedpur',
  'custom sectional sofa maker in Jamshedpur Jharkhand',
  'sofa restoration workshop in Birsanagar',
  'best sofa store on Centre Road Birsanagar',
  'upholstered bed and custom sofa in Jamshedpur',
  'old sofa exchange in Jamshedpur Jharkhand',
  'sofa cushion and fabric change in Jamshedpur',
  'affordable sofa repairing in Birsanagar Jamshedpur',
  'L-shape sofa manufacturer in Jamshedpur',
  'trusted sofa craftsmanship in Jamshedpur since 2006',
  'doorstep sofa pickup and delivery in Jamshedpur',
  'sofa repair near Zone 8 Birsanagar Jamshedpur',
  'best furniture restoration in Jamshedpur 831004',
  'recliner and sofa repair service in Jamshedpur',
  'top rated sofa workshop in Jamshedpur Jharkhand',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — covering 100% of Sofa Repair, Restoration & Custom Furniture
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient location: easy to reach at Zone No-08, Centre Road in Birsanagar, Jamshedpur (Jharkhand), serving homes across the city with pickup and delivery',
    must: /jamshedpur|birsanagar|centre road|center road|zone 8|zone-08|zone 08|jharkhand|831004|location|area|workshop/i,
  },
  sofa_restoration: {
    id: 'sofa_restoration',
    text: 'complete sofa repair and restoration: revived an old, sagging sofa with fresh high-density foam, new cushions and neat finish so it feels brand new again',
    must: /repair|repairing|restor|reviv|old sofa|worn|sagging|cushion|cushions|foam|brand new|new look/i,
  },
  upholstery_fabric: {
    id: 'upholstery_fabric',
    text: 'neat upholstery and fabric selection: clean stitching, tight fitting and plenty of durable fabric, velvet and leatherette shade options to match home interiors',
    must: /upholster|fabric|velvet|leather|leatherette|cloth|stitch|stitching|fitting|shade|colour|color|finish/i,
  },
  wooden_frame: {
    id: 'wooden_frame',
    text: 'sturdy broken wooden frame and structural repair: strengthened loose joints, replaced broken wood and fixed springs so the sofa feels rock-solid again',
    must: /frame|wooden|wood|broken|structural|joint|joints|spring|springs|sturdy|strong|majboot|mazboot|solid/i,
  },
  custom_furniture: {
    id: 'custom_furniture',
    text: 'custom made-to-order sofas and upholstered beds: built a custom-sized L-shape sectional sofa or upholstered bed frame matching exact room dimensions and comfort preference',
    must: /custom|made-to-order|made to order|sectional|l-shape|l shape|bed|beds|upholstered bed|new sofa|size|dimension/i,
  },
  old_exchange: {
    id: 'old_exchange',
    text: 'old furniture exchange option: smooth, fair exchange of an old sofa set while upgrading to a newly crafted sofa without the headache of disposing of the old one',
    must: /exchange|old furniture|old sofa|upgrade|upgraded|replace|replacement|swap|trade/i,
  },
  pickup_delivery: {
    id: 'pickup_delivery',
    text: 'convenient pickup and doorstep delivery: picked up the worn sofa smoothly from home and delivered it back neatly wrapped on schedule without any scratches',
    must: /pickup|pick up|pick-up|deliver|delivery|doorstep|home|ghar|timely|on time|schedule|safe/i,
  },
  craftsmanship_legacy: {
    id: 'craftsmanship_legacy',
    text: 'skilled craftsmanship rooted since 2006: experienced Jamshedpur artisans who know solid furniture construction inside out and never cut corners on internal materials',
    must: /2006|craftsmanship|artisan|artisans|skilled|experience|experienced|legacy|quality|karigar|kaam|workmanship/i,
  },
  pricing_value: {
    id: 'pricing_value',
    text: 'honest pricing and great value: repairing and restoring our existing solid-wood sofa saved a lot compared to buying a low-grade new one, with transparent quotes (do not mention exact rupee amounts)',
    must: /price|pricing|rate|rates|budget|value|worth|reasonable|fair|affordable|save|saved|cost|transparent/i,
  },
  staff_guidance: {
    id: 'staff_guidance',
    text: 'polite team and interior design guidance: helpful team that listened to our requirements, suggested practical fabric and foam densities and stayed responsive on WhatsApp',
    must: /staff|team|owner|behav|polite|friendly|helpful|guide|guidance|suggest|interior|whatsapp|service|reliable/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted repeat service: used Bira Sofa Repairing earlier for our living room sofa and called them again for bedroom or family furniture because their work lasts',
    must: /again|regular|earlier|pehle|always|repeat|family|last|lasts|durable|recommend|trust/i,
  },
};

// Frontend bira-sofa-repairing/app/page.js ke exact chip labels (bilkul same rahenge)
const CHIPS = {
  'Sofa Repair & Foam': {
    id: 'chip_repair_foam',
    text: 'complete sofa repairing, cushion refilling and high-density foam replacement',
    must: /repair|repairing|restor|cushion|cushions|foam|sagging|comfort|new look/i,
  },
  'Upholstery & Fabric': {
    id: 'chip_upholstery',
    text: 'neat upholstery work, tight stitching and wide fabric or leatherette shade options',
    must: /upholster|fabric|velvet|leather|leatherette|stitch|stitching|cloth|finish/i,
  },
  'Wooden Frame Repair': {
    id: 'chip_frame',
    text: 'sturdy repairs on broken wooden frames, loose joints and structural support',
    must: /frame|wooden|wood|broken|structural|joint|spring|sturdy|strong|majboot|solid/i,
  },
  'Custom Sectional Sofas': {
    id: 'chip_custom_sofa',
    text: 'made-to-order custom sofas and L-shape sectional sofas tailored to room space',
    must: /custom|made-to-order|made to order|sectional|l-shape|l shape|sofa|size|dimension/i,
  },
  'Upholstered Beds': {
    id: 'chip_beds',
    text: 'custom upholstered bed frames with neat cushioning and solid wooden build',
    must: /bed|beds|upholstered|bedroom|headboard|frame|custom/i,
  },
  'Old Furniture Exchange': {
    id: 'chip_exchange',
    text: 'convenient old sofa and furniture exchange option while upgrading',
    must: /exchange|old furniture|old sofa|upgrade|replace|swap/i,
  },
  'Pickup & Delivery': {
    id: 'chip_delivery',
    text: 'smooth home pickup and timely doorstep delivery across Jamshedpur',
    must: /pickup|pick up|pick-up|deliver|delivery|doorstep|home|timely|on time/i,
  },
  'Craftsmanship Since 2006': {
    id: 'chip_legacy',
    text: 'long-standing Jamshedpur craftsmanship rooted since 2006 with reliable workmanship',
    must: /2006|craftsmanship|artisan|skilled|experience|experienced|legacy|karigar|workmanship|trust/i,
  },
  'Fair Pricing': {
    id: 'chip_pricing',
    text: 'reasonable rates and great value compared to replacing the whole sofa',
    must: /price|pricing|rate|rates|budget|value|worth|reasonable|fair|affordable|cost/i,
  },
  'Birsanagar Jamshedpur': {
    id: 'chip_location',
    text: 'trusted sofa workshop at Zone No-08, Centre Road, Birsanagar, Jamshedpur',
    must: /jamshedpur|birsanagar|centre road|center road|zone 8|zone 08|jharkhand|location|workshop/i,
  },
};

const ALL_TOPICS = [
  'location', 'sofa_restoration', 'upholstery_fabric', 'wooden_frame',
  'custom_furniture', 'old_exchange', 'pickup_delivery',
  'craftsmanship_legacy', 'pricing_value', 'staff_guidance', 'repeat',
];

// Socio-Economic Class Matrix (Jamshedpur / Birsanagar / Telco / Sakchi / Bistupur homeowners)
const PERSONAS = [
  { id: 'homeowner_restoration', cls: 'upper', text: 'a homeowner in Jamshedpur who restored a heavy 7-seater living room sofa instead of throwing it away, thrilled by the neat upholstery and firm cushions' },
  { id: 'birsanagar_local', cls: 'mass', text: 'a local resident from Birsanagar / Telco area in Jamshedpur, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'custom_sofa_buyer', cls: 'upper', text: 'a family moving into a new flat in Jamshedpur who ordered a custom L-shape sectional sofa and upholstered bed frame, crisp and appreciative tone' },
  { id: 'frame_repair_client', cls: 'middle', text: 'someone whose wooden sofa frame broke and started sagging, relieved by how sturdy and solid the repair turned out' },
  { id: 'exchange_upgrader', cls: 'middle', text: 'a homemaker who used their old furniture exchange option to upgrade the drawing room sofa, pleased by smooth pickup and delivery' },
  { id: 'senior_resident', cls: 'middle', text: 'an older respectful homeowner from Jamshedpur who appreciates genuine old-school carpentry and honest dealing, warm and grounded tone' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense customer, few words, says only what mattered about strength and finish' },
  { id: 'regular', cls: 'middle', text: 'a repeat customer who trusts Bira Sofa Repairing for all home sofa and upholstery needs, natural and dependable tone' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like sofa, repair, foam, fabric, wooden frame, delivery',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the issue your old sofa had (broken wooden frame, sagging foam or torn upholstery)',
  'start with contacting Bira Sofa Repairing in Birsanagar, Jamshedpur',
  'start with ordering a custom sectional sofa or upholstered bed frame',
  'start with how brand-new your restored sofa looks now',
  'start with using their pickup and doorstep delivery service in Jamshedpur',
  'start in the middle of a thought, casually',
  'start with upgrading through their old furniture exchange option',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity: beech ka flow har review me alag rahe
const MIDDLE_FLOWS = [
  'mention how solidly they repaired the broken wooden frame and replaced the worn foam so the seating feels firm and supportive again',
  'highlight the clean stitching, tight upholstery fit and wide fabric/leatherette options shown before starting work',
  'describe how smooth the doorstep pickup, WhatsApp updates and timely delivery back home were',
  'talk about ordering a custom-made sectional sofa or upholstered bed frame built to exact room measurements',
  'focus on the honest craftsmanship and fair pricing that made restoring our sofa far better than buying a flimsy new one',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the artisans and team',
  'end by saying you would recommend Bira Sofa Repairing to families in Jamshedpur',
  'end by saying you will definitely call them again for future furniture or upholstery work',
  'end with a short plain remark about how refreshed the living room looks now',
  'end with one line about it being a dependable sofa workshop in Birsanagar Jamshedpur',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You got your old living room sofa restored with new foam and upholstery fabric.',
  'You had a broken wooden sofa frame and sagging springs repaired here.',
  'You ordered a custom L-shape sectional sofa tailored to your drawing room.',
  'You exchanged your old sofa set for a newly crafted sofa with doorstep delivery.',
  'You ordered a custom upholstered bed frame with matching fabric finish.',
];

// 2 crisp tone samples per language (input tokens bachane ke liye concise rakha hai)
const EXAMPLES = {
  ENGLISH: [
    'Got our 8-year-old sofa restored in Birsanagar Jamshedpur with a wooden frame repair, fresh high-density foam and new upholstery fabric, the stitching is super neat and it feels rock solid again.',
    'Ordered a custom L-shape sectional sofa with old furniture exchange, honest craftsmanship, smooth pickup and timely doorstep delivery',
  ],
  HINGLISH: [
    'birsanagar jamshedpur me purane sofa ka wooden frame aur foam repair karwaya tha, nayi upholstery ke baad sofa bilkul naya lag raha hai aur majbooti bhi zabardast hai.',
    'custom L-shape sofa banwaya aur purana sofa exchange bhi kar liya, pickup aur delivery dono time par hui aur rate bhi sahi laga',
  ],
};

/* =====================================================================
   ENGINE  (Locked Core Engine — English & Hinglish)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- 60-20-20 Weighted Random Length System (2 to 8 Lines) ---- */
const LENGTHS = [
  { w: 10, lines: 2, min: 13, max: 21, rule: 'TWO lines, about 14 to 20 words' },
  { w: 10, lines: 3, min: 21, max: 31, rule: 'THREE lines, about 22 to 30 words' },
  { w: 32, lines: 4, min: 30, max: 42, rule: 'FOUR lines, about 32 to 40 words' },
  { w: 28, lines: 5, min: 40, max: 54, rule: 'FIVE lines, about 42 to 52 words' },
  { w: 9,  lines: 6, min: 50, max: 66, rule: 'SIX lines, about 52 to 64 words' },
  { w: 7,  lines: 7, min: 58, max: 78, rule: 'SEVEN lines, about 60 to 75 words' },
  { w: 4,  lines: 8, min: 66, max: 90, rule: 'EIGHT lines, about 68 to 86 words' },
];

function chooseLength(recent, minLines = 2) {
  const lastTwo = recent.map((r) => r.lines).filter(Boolean).slice(-2);
  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  const fresh = pool.filter((x) => !lastTwo.includes(x.lines));
  if (fresh.length) pool = fresh;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Customer ne jo chips chune unhe random order me shuffle karke lo
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 3);
  return shuffle(valid).map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = SEO_KEYWORDS.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : SEO_KEYWORDS);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'purana', 'naya', 'kaam', 'ghar', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'bira', 'sofa', 'repairing', 'repair', 'birsanagar', 'jamshedpur', 'jharkhand', 'centre',
  'road', 'zone', 'furniture', 'workshop', 'store', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 50-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true; // Strict 36% similarity limit across last 120 reviews
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35; // 5 minute me 35 requests allowed
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (English & Hinglish) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || '').slice(0, 120);
  const category = String(body.category || '').slice(0, 200);
  const description = String(body.description || '').slice(0, 600);
  const city = String(body.city || '').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const hasWorkChip = chips.some((c) =>
    ['chip_repair_foam', 'chip_upholstery', 'chip_frame', 'chip_custom_sofa', 'chip_beds', 'chip_exchange'].includes(c.id)
  );
  const picked = !hasWorkChip && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const minLines = chips.length >= 3 ? 4 : 2;
  const length = chooseLength(recent, minLines);
  const persona = choosePersona(recent);

  const primaryTopic = chips.length
    ? { id: chips[0].id, text: chips[0].text, must: chips[0].must }
    : chooseTopic(recent);
  const extraChips = chips.slice(1);

  let bonusTopic = null;
  if (!extraChips.length && length.lines >= 4 && chance(0.65)) {
    const candidate = chooseTopic([...recent, { topic: primaryTopic.id }]);
    if (candidate.id !== primaryTopic.id) bonusTopic = candidate;
  }

  const opener = chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real homeowners typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = length.lines >= 3 && chance(0.5) ? pick(BUYER_LINES) + ' ' : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const seo = chooseKeyword(recent);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Jamshedpur / Jharkhand homeowner on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Sofa/furniture/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You used this ${SHOP_WORD} for ${PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- Main topic: ${primaryTopic.text}.
${extraChips.length ? `- ALSO cover these selected points: ${extraChips.map((c) => c.text).join('; ')}.` : bonusTopic ? `- Also weave in a short natural mention of ${bonusTopic.text}.` : '- Keep it focused on the main topic.'}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : ''}
- Length: ${length.rule}. Stay strictly inside this word count.
- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.
${mentionName ? `- Mention "${businessName}" once naturally.` : '- Do not repeat the full business name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human homeowner praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- No fake facts: no other furniture shop names, no exact rupee repair charges or bill amounts, no fake discount percentages or fake warranty years.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 5) {
      review = trimToLimit(review, length.max + 3, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = length.max + (strict ? 8 : 16);
    const minAllowed = Math.floor(length.min * (strict ? 0.72 : 0.60));

    if (words > maxAllowed) return { ok: false, error: 'Review too long.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
