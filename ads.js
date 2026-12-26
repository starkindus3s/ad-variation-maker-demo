// Draws the ads and checks them. No AI here: the same words always give the same picture.
let INK = "#2B1524";                    // the brand's dark colour, set for each ad
const WHITE = "#FFFFFF", COFFEE = "#6B3A22", CREAM = "#F6E3C5", RED = "#C8372D";
const MAX_BYTES = 150 * 1024;            // Google's limit for uploaded display ads
const HEAD = "'EB Garamond Ad'", BODY = "'Inter Ad'";

// Every size has its own layout. Boxes are x, y, width, height in real pixels.
// head/detail/label also give the biggest and smallest letter size allowed. photo is where a client photo goes.
const SIZES = [
  { id: "728x90",  w: 728, h: 90,  art: [74, 45, 1.0],    photo: [0, 0, 158, 90],      logo: [560, 7, 152, 26], head: [172, 10, 366, 42, 34, 24], detail: [172, 56, 366, 22, 16, 13], button: [560, 38, 152, 38], label: [15, 12] },
  { id: "300x250", w: 300, h: 250, art: [222, 178, 0.96], photo: [146, 116, 154, 134], logo: [18, 10, 170, 24], head: [18, 40, 264, 70, 34, 25],  detail: [18, 120, 112, 62, 15, 13], button: [18, 198, 116, 34], label: [15, 12] },
  { id: "160x600", w: 160, h: 600, art: [80, 408, 1.05],  photo: [0, 304, 160, 222],   logo: [14, 14, 132, 28], head: [14, 52, 132, 168, 36, 25], detail: [14, 232, 132, 66, 16, 13], button: [14, 544, 132, 38], label: [15, 12] },
  { id: "300x600", w: 300, h: 600, art: [150, 386, 1.9],  photo: [0, 238, 300, 280],   logo: [22, 18, 200, 32], head: [22, 60, 256, 118, 50, 32], detail: [22, 186, 256, 44, 18, 14], button: [22, 534, 256, 44], label: [15, 12] },
  { id: "320x50",  w: 320, h: 50,  art: [24, 25, 0.29],   photo: [0, 0, 46, 50],       logo: [54, 5, 130, 15],  head: [54, 23, 176, 21, 18, 13],  detail: null,                       button: [236, 9, 78, 32],   label: [12, 10] },
];

/* ---------- pictures: a cafe table seen from above, in a 160 x 160 space ---------- */
function disc(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
function stroke(c, pts, width, color) {
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.lineWidth = width; c.strokeStyle = color; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
}
function cup(c, x, y, r, handle) {        // saucer, handle, cup, coffee
  disc(c, x, y, r, WHITE);
  c.beginPath(); c.arc(x, y, r * 0.93, 0, Math.PI * 2); c.lineWidth = r * 0.025; c.strokeStyle = INK; c.stroke();
  const a = handle * Math.PI / 180;
  stroke(c, [x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86], r * 0.17, INK);
  disc(c, x, y, r * 0.69, INK); disc(c, x, y, r * 0.63, WHITE); disc(c, x, y, r * 0.55, COFFEE);
}
function lid(c, x, y, r, fill, mark) {    // takeaway cup from above
  disc(c, x, y, r, INK); disc(c, x, y, r * 0.9, fill);
  c.beginPath(); c.arc(x, y, r * 0.68, 0, Math.PI * 2); c.lineWidth = r * 0.07; c.strokeStyle = mark; c.stroke();
  stroke(c, [x - r * 0.16, y - r * 0.44, x + r * 0.16, y - r * 0.44], r * 0.13, mark);
}
function cake(c, x, y, k) {               // a slice: iced top, layered side, one strawberry
  c.save(); c.translate(x, y); c.scale(k, k);
  const face = (pts, fill) => { c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fillStyle = fill; c.fill(); };
  face([[-21, -2], [20, -2], [20, 17], [-21, 17]], COFFEE); face([[-21, 5], [20, 5], [20, 9.5], [-21, 9.5]], CREAM);
  face([[-21, -2], [14, -17], [20, -2]], CREAM); stroke(c, [-21, -2, 14, -17, 20, -2, 20, 17, -21, 17, -21, -2, 20, -2], 1.8, INK);
  disc(c, 9, -11, 6, RED); stroke(c, [9, -17, 12, -20], 2, INK); c.restore();
}
const PICTURES = {
  clock(c) {                              // the coffee is a clock at 3:00
    cup(c, 0, 0, 72, 135);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, big = i % 3 === 0, r1 = big ? 27 : 31;
      stroke(c, [Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a) * 34.5, Math.sin(a) * 34.5], big ? 3.2 : 1.8, CREAM);
    }
    stroke(c, [0, 0, 0, -24], 3.4, CREAM); stroke(c, [0, 0, 17, 0], 4.6, CREAM); disc(c, 0, 0, 3.6, CREAM);
  },
  queue(c) {                              // everyone waits in line; one cup is already out
    for (const [x, y] of [[-62, 58], [-31, 50], [0, 42], [31, 34], [62, 26]]) lid(c, x, y, 14.5, WHITE, INK);
    lid(c, 10, -26, 38, INK, WHITE);
    stroke(c, [-62, 24, -52, 0, -39, -13], 4, INK); stroke(c, [-51, -13.5, -38, -13.5, -39, -1], 4, INK);
  },
  friends(c) {                            // two cups, one slice, two forks
    cup(c, -37, -30, 36, 215); cup(c, 37, 34, 36, 35);
    disc(c, 35, -34, 31, WHITE);
    cake(c, 35, -34, 1);
    for (const [x, y, t] of [[-48, 38, -0.35], [-26, 42, -0.1]]) {
      c.save(); c.translate(x, y); c.rotate(t);
      stroke(c, [0, 28, 0, -8], 3.6, INK); stroke(c, [-5, -22, -5, -11, 5, -11, 5, -22], 2.4, INK); stroke(c, [0, -22, 0, -9], 2.4, INK);
      c.restore();
    }
  },
};

// The long thin banner gets its own arrangement, about 150 x 90 around the middle.
const WIDE = {
  clock(c) { c.save(); c.translate(4, 0); c.scale(0.86, 0.86); PICTURES.clock(c); c.restore(); },
  queue(c) { for (const x of [-62, -39, -16]) lid(c, x, 6, 10.5, WHITE, INK); lid(c, 40, 0, 35, INK, WHITE); },
  friends(c) { cup(c, -42, -4, 29, 215); cup(c, 60, 5, 29, 35); disc(c, 9, 0, 25, WHITE); cake(c, 9, 0, 0.8); },
};

// The phone banner is tiny, so it shows one simple object.
const TINY = {
  clock(c) { PICTURES.clock(c); },
  queue(c) { lid(c, 0, 0, 70, INK, WHITE); },
  friends(c) { disc(c, 0, 0, 72, WHITE); cake(c, 0, 4, 2.3); },
};

/* ---------- words: shrink to fit, and say so when they can't ---------- */
function wrap(c, text, width) {
  const lines = []; let line = "";
  for (const word of text.trim().replace(/(\d) (?=[ap]\.?m\b)/gi, "$1\u00a0").split(/[ \t\n]+/)) {
    const next = line ? line + " " + word : word;
    if (line && c.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
function fit(c, text, weight, family, width, height, max, min, lead) {
  let out;
  for (let size = max; size >= min; size--) {
    c.font = `${weight} ${size}px ${family}`;
    const lines = wrap(c, text, width);
    const ok = lines.length * size * lead <= height + 1 && lines.every(l => c.measureText(l).width <= width);
    out = { size, lines, ok, lead };
    if (ok) break;
  }
  return out;
}
function put(c, f, weight, family, x, y) {
  c.font = `${weight} ${f.size}px ${family}`; c.textBaseline = "alphabetic"; c.textAlign = "left";
  f.lines.forEach((l, i) => c.fillText(l, x, y + f.size * 0.82 + i * f.size * f.lead));
}

/* ---------- colour contrast ---------- */
function light(hex) { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };

/* ---------- word checks ----------
   fix  = must be corrected before anyone can approve
   read = code can't judge it, so a person has to read it and tick it */
function numbers(text) {
  return [...text.matchAll(/(\$\s?)?(\d[\d,]*(?:\.\d+)?)(\s?%)?/g)]
    .map(m => (m[1] ? "$" : "") + parseFloat(m[2].replace(/,/g, "")) + (m[3] ? "%" : ""));
}
const has = (text, phrase) => new RegExp(`(^|[^\\p{L}\\p{N}])${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+")}($|[^\\p{L}\\p{N}])`, "iu").test(text);
const CLAIMS = /\b(free|best|cheapest|lowest|guarante\w*|cur(?:e|es|ed)|heal(?:s|thy|thier|thiest)?|instant(?:ly)?|unlimited|always|never|no risk|risk[- ]free|proven|save|half|double|number one|all day|every day|organic)\b/gi;
const NUMBER_WORDS = /\b(one|two|three|four|five|six|seven|eight|nine|ten|dozen)\b/gi;
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
function checkWords(brief, ad) {
  const fix = [], read = [], text = `${ad.headline}\n${ad.detail}\n${ad.button}`, lines = brief.facts.split("\n").filter(l => l.trim());
  for (const [name, v] of [["Shop name", brief.shop], ["Headline", ad.headline], ["Detail", ad.detail], ["Button", ad.button]])
    if (!v.trim()) fix.push(`${name} is empty`);
  const used = [...new Set(numbers(text))], known = used.filter(n => lines.some(l => numbers(l).includes(n)));
  for (const n of used) if (!known.includes(n)) fix.push(`${n} is not in the facts`);
  if (known.length) read.push(`Numbers used: ${known.join(", ")}. Does the ad mean the same as the facts? ${lines.filter(l => numbers(l).some(n => known.includes(n))).map(l => `“${l.trim()}”`).join(" ")}`);
  for (const w of brief.avoid.split(/[,\n]/).map(x => x.trim()).filter(Boolean)) if (has(text, w)) fix.push(`“${w}” is on the client's list of words to avoid`);
  for (const w of new Set((text.match(CLAIMS) || []).map(x => x.toLowerCase()))) read.push(`“${w}” is a strong claim. Can the client prove it?`);
  for (const w of new Set((text.match(NUMBER_WORDS) || []).map(x => x.toLowerCase()))) read.push(`“${w}” is a number written as a word. Is it in the facts?`);
  if (/[!?]{2,}|\.{4,}/.test(text)) read.push("Repeated punctuation. Google may reject this.");
  if (/\p{Lu}{4,}/u.test(text)) read.push("Words in all capitals. Google may reject this.");
  if (brief.ends && brief.ends < today()) fix.push(`The offer ended on ${brief.ends}`);
  if (contrast(brief.background, brief.ink) < 4.5) fix.push("The two brand colors are too close to read");
  if (ad.use === "photo" && !brief.photo) fix.push("No client photo was added");
  if (ad.use === "photo" && brief.photo && !brief.rights) fix.push("Nobody confirmed the right to use the photo");
  return { fix, read };
}

/* ---------- client pictures ---------- */
const loaded = new Map();
function picture(src) {
  if (!loaded.has(src)) loaded.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("That file isn't a picture this browser can open.")); i.src = src; }));
  return loaded.get(src);
}
async function shrink(file, maxSide, type) {   // keep uploads small enough to save in the browser
  const url = URL.createObjectURL(file);
  try {
    const i = await picture(url), w = i.naturalWidth || 600, h = i.naturalHeight || 300, k = Math.min(1, maxSide / Math.max(w, h));
    const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); return c.toDataURL(type, .88);
  } finally { loaded.delete(url); URL.revokeObjectURL(url); }
}
async function logoIsFaint(src, background) {  // average colour of the logo against the background
  const i = await picture(src), c = document.createElement("canvas"); c.width = c.height = 40;
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0, 40, 40);
  const d = x.getImageData(0, 0, 40, 40).data; let n = 0, s = [0, 0, 0];
  for (let p = 0; p < d.length; p += 4) if (d[p + 3] > 128) { n++; for (let k = 0; k < 3; k++) s[k] += d[p + k]; }
  return !n || contrast("#" + s.map(v => Math.round(v / n).toString(16).padStart(2, "0")).join(""), background) < 2;
}

/* ---------- one ad: draw, save, then check the saved file ---------- */
const toBlob = (canvas, type, q) => new Promise(r => canvas.toBlob(r, type, q));
async function makeAd(brief, ad, size) {
  const canvas = document.createElement("canvas"); canvas.width = size.w; canvas.height = size.h;
  const usePhoto = ad.use === "photo" && brief.photo, photo = usePhoto ? await picture(brief.photo) : null, logo = brief.logo ? await picture(brief.logo) : null;
  const c = canvas.getContext("2d"), problems = [];
  INK = brief.ink;                             // no waiting from here to the last fillText, so ads can't mix colours
  c.fillStyle = brief.background; c.fillRect(0, 0, size.w, size.h);
  if (photo) {
    const [x, y, w, h] = size.photo, k = Math.max(w / photo.naturalWidth, h / photo.naturalHeight), sw = w / k, sh = h / k;
    c.drawImage(photo, (photo.naturalWidth - sw) / 2, (photo.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
  } else {
    c.save(); c.translate(size.art[0], size.art[1]); c.scale(size.art[2], size.art[2]);
    (size.id === "728x90" ? WIDE : size.id === "320x50" ? TINY : PICTURES)[ad.picture](c); c.restore();
  }
  const [lx, ly, lw, lh] = size.logo; let shop = { ok: true };
  if (logo) { const k = Math.min(lw / logo.naturalWidth, lh / logo.naturalHeight), h = logo.naturalHeight * k; c.drawImage(logo, lx, ly + (lh - h) / 2, logo.naturalWidth * k, h); }
  else { c.fillStyle = INK; shop = fit(c, brief.shop, 700, BODY, lw, Math.max(lh, 17), 14, 11, 1.15); put(c, shop, 700, BODY, lx, ly + Math.max(0, (lh - shop.size * 1.15 * shop.lines.length) / 2)); }

  c.fillStyle = INK;
  const [hx, hy, hw, hh, hmax, hmin] = size.head, head = fit(c, ad.headline, 700, HEAD, hw, hh, hmax, hmin, 1);
  put(c, head, 700, HEAD, hx, hy);
  let detail = { ok: true };
  if (size.detail) {
    const [dx, dyMax, dw, dh, dmax, dmin] = size.detail, dy = size.id === "728x90" ? dyMax : Math.min(dyMax, hy + head.lines.length * head.size + 14);
    detail = fit(c, ad.detail, 400, BODY, dw, dh, dmax, dmin, 1.3); put(c, detail, 400, BODY, dx, dy);
  }
  const [bx, by, bw, bh] = size.button, label = fit(c, ad.button, 700, BODY, bw - (bw < 100 ? 10 : 20), 18, ...size.label, 1.2);
  c.beginPath(); c.roundRect(bx, by, bw, bh, 6); c.fill();
  c.fillStyle = contrast(WHITE, INK) >= contrast(brief.background, INK) ? WHITE : brief.background;
  c.font = `700 ${label.size}px ${BODY}`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(label.lines[0] || "", bx + bw / 2, by + bh / 2 + 1);

  for (const [name, f] of [["Shop name", shop], ["Headline", head], ["Detail", detail], ["Button", label]])
    if (!f.ok) problems.push(`${name} is too long for ${size.id.replace("x", " × ")}`);
  let blob = await toBlob(canvas, "image/png");
  for (let q = .92; blob.size > MAX_BYTES && q > .5; q -= .08) blob = await toBlob(canvas, "image/jpeg", q);   // photos are lighter as JPG
  const saved = await createImageBitmap(blob);
  if (saved.width !== size.w || saved.height !== size.h) problems.push(`Image is ${saved.width}x${saved.height}, not ${size.id}`);
  if (blob.size > MAX_BYTES) problems.push(`${size.id} is over 150 KB`);
  return { canvas, blob, problems, size: size.id };
}
async function fingerprint(...parts) {     // same images and facts = same code; any change = a new code
  const data = await new Blob(parts).arrayBuffer();
  if (!globalThis.crypto?.subtle) return "crc-" + crc32(new Uint8Array(data)).toString(16);
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", data))].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join("");
}
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40).replace(/-$/, "");
const fileName = (brief, ad, i, r, version) => `${slug(brief.shop) || "shop"}_${i + 1}-${slug(ad.headline) || "headline"}${version ? "_v" + version : ""}_${r.size}.${r.blob.type === "image/png" ? "png" : "jpg"}`;

/* ---------- a small zip writer (files are stored, not squeezed) ---------- */
function crc32(b) { let c = -1; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; }
async function makeZip(files) {           // files: [name, Blob]
  const parts = [], index = []; let at = 0;
  const d = new Date(), time = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, day = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
  const num = (n, size) => Array.from({ length: size }, (_, i) => n >>> (8 * i) & 255);
  for (const [name, blob] of files) {
    const data = new Uint8Array(await blob.arrayBuffer()), n = new TextEncoder().encode(name);
    const meta = [...num(20, 2), ...num(0x800, 2), ...num(0, 2), ...num(time, 2), ...num(day, 2), ...num(crc32(data), 4), ...num(data.length, 4), ...num(data.length, 4), ...num(n.length, 2), ...num(0, 2)];
    const head = new Uint8Array([...num(0x04034b50, 4), ...meta, ...n]);
    index.push(new Uint8Array([...num(0x02014b50, 4), ...num(20, 2), ...meta, ...num(0, 2), ...num(0, 2), ...num(0, 2), ...num(0, 4), ...num(at, 4), ...n]));
    parts.push(head, data); at += head.length + data.length;
  }
  const len = index.reduce((s, x) => s + x.length, 0);
  return new Blob([...parts, ...index, new Uint8Array([...num(0x06054b50, 4), ...num(0, 4), ...num(files.length, 2), ...num(files.length, 2), ...num(len, 4), ...num(at, 4), ...num(0, 2)])], { type: "application/zip" });
}
