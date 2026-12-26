// Reads a Google Ads results file and works out the report. Plain code, no AI. Nothing is sent or saved.

/* ---------- file to text to rows ---------- */
function decode(buffer) {
  const b = new Uint8Array(buffer);
  if (b[0] === 0x50 && b[1] === 0x4B) throw new Error("This is an Excel file. Open it in Excel or Google Sheets, save it as CSV, then choose the CSV.");
  if (b[0] === 0x25 && b[1] === 0x50) throw new Error("This is a PDF. Ask for the results as a CSV instead.");
  if (b[0] === 0xFF && b[1] === 0xFE) return new TextDecoder("utf-16le").decode(b);      // Google's "Excel .csv"
  if (b[0] === 0xFE && b[1] === 0xFF) return new TextDecoder("utf-16be").decode(b);
  try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { return new TextDecoder("windows-1252").decode(b); }   // older Excel files
}
function split(text, sep) {
  const rows = []; let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
    else if (c === '"' && !cell.trim()) { quoted = true; cell = ""; }
    else if (c === sep) { row.push(cell.trim()); cell = ""; }
    else if (c === "\n") { row.push(cell.trim()); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell.trim()); rows.push(row); }
  return rows.filter(r => r.some(Boolean));
}

/* ---------- find the columns ---------- */
const COLUMNS = { impressions: ["impr.", "impr", "impressions"], clicks: ["clicks"], cost: ["cost", "spend", "amount spent"], conversions: ["conversions", "conv."], currency: ["currency code", "currency"] };
const NAMES = ["ad name", "image ad name", "ad", "headline", "headline 1", "ad group", "campaign"];
const plain = t => t.replace(/^\ufeff/, "").trim().toLowerCase();
function table(text) {
  for (const sep of [",", "\t", ";"]) {
    const rows = split(text.replace(/^\ufeff/, ""), sep), at = rows.slice(0, 25).findIndex(r => r.map(plain).includes("clicks"));
    if (at >= 0 && rows[at].length > 1) return { sep, before: rows.slice(0, at).map(r => r.join(" ").trim()), head: rows[at], body: rows.slice(at + 1) };
  }
  throw new Error("I can't find a row of headings with “Clicks” in it. Check that this is the Google Ads results file, in English.");
}

/* ---------- numbers: 1,234.50 and 1.234,50 ---------- */
function toNumber(raw, comma) {
  let t = raw.replace(/[^\d.,()\-]/g, ""); if (!/\d/.test(t)) return /^[\s\-–—]*$/.test(raw) ? null : NaN;
  if (/[A-Za-z]/.test(raw.replace(/\b[A-Z]{2,3}\b/g, ""))) return NaN;
  const minus = /^\(.*\)$/.test(t) || /^-/.test(t); t = t.replace(/[()\-]/g, "");
  t = comma ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  const n = Number(t); return minus ? -n : n;
}
const usesComma = cells => cells.some(t => /\d,\d{1,2}\D*$/.test(t)) && !cells.some(t => /\d\.\d{1,2}\D*$/.test(t));

/* ---------- ad names: the maker's file names become one ad across its sizes ---------- */
function adName(raw) {
  const t = raw.trim(); if (!t || /^[-–—]+$/.test(t)) return { key: "?", name: "Ad with no name" };
  const m = t.match(/^(.+?_\d+)-(.+?)(?:_v\d+)?_\d{2,4}x\d{2,4}(?:\.\w+)?$/i);
  if (!m) return { key: t.toLowerCase(), name: t };
  const words = m[2].replace(/-/g, " "); return { key: (m[1] + m[2]).toLowerCase(), name: words[0].toUpperCase() + words.slice(1), fromFile: true };
}

/* ---------- read the whole file ---------- */
function readResults(text, nameColumn) {
  const { before, head, body } = table(text), keys = head.map(plain), fix = [], look = [], col = {};
  for (const k in COLUMNS) col[k] = keys.findIndex(h => COLUMNS[k].includes(h));
  for (const [k, label] of [["impressions", "Impressions (Impr.)"], ["cost", "Cost"]]) if (col[k] < 0) fix.push(`The ${label} column is missing. Ask for the file again with it.`);
  let name = nameColumn ? head.indexOf(nameColumn) : -1; if (name < 0) name = NAMES.map(n => keys.indexOf(n)).find(i => i >= 0) ?? -1;
  if (name < 0) fix.push("No column names the ads. Choose one, or ask for the file with an “Ad name” column.");
  else if (["ad group", "campaign"].includes(keys[name])) look.push(`The rows are grouped by “${head[name]}”, not by single ads.`);

  const isTotal = r => r.slice(0, Math.max(name, 0) + 1).some(c => /^total(:|$)/i.test(c)), rows = body.filter(r => !isTotal(r)), totals = body.filter(isTotal);
  const money = body.map(r => r[col.cost] || ""), comma = usesComma(body.flat().filter(c => /^[^A-Za-z\d]*(?:[A-Z]{3} ?)?\d[\d.,]*\s*(?:%|€|\$|£|₱|[A-Z]{3})?$/.test(c))), ads = new Map(), seen = new Set(), codes = new Set(), sum = { impressions: 0, clicks: 0, cost: 0, conversions: 0 };
  let anyConversions = false, twice = 0; const bad = [];
  if (!rows.length) fix.push("The file has headings but no ads in it.");
  rows.forEach(r => {
    const line = body.indexOf(r) + before.length + 2, v = {};
    for (const k in sum) { v[k] = col[k] < 0 ? null : toNumber(r[col[k]] ?? "", comma); if (Number.isNaN(v[k]) || v[k] < 0) { bad.push(`Row ${line}: “${r[col[k]]}” isn't a usable number for ${head[col[k]]}.`); v[k] = 0; } }
    if (v.conversions != null) anyConversions = true;
    if (v.clicks > v.impressions && col.impressions >= 0) bad.push(`Row ${line} has more clicks than impressions.`);
    const id = JSON.stringify(r); if (seen.has(id)) twice++; seen.add(id);
    if (col.currency >= 0 && /^[A-Z]{3}$/.test(r[col.currency] || "")) codes.add(r[col.currency]);
    const a = adName(name < 0 ? "" : r[name] || ""); if (!ads.has(a.key)) ads.set(a.key, { ...a, rows: 0, impressions: 0, clicks: 0, cost: 0, conversions: 0 });
    const ad = ads.get(a.key); ad.rows++; for (const k in sum) { ad[k] += v[k] || 0; sum[k] += v[k] || 0; }
  });
  fix.push(...bad.slice(0, 5)); if (bad.length > 5) fix.push(`${bad.length - 5} more rows have number problems.`);
  if (codes.size > 1) fix.push(`The file mixes currencies: ${[...codes].join(", ")}. Ask for one currency.`);
  if (twice) look.push(`${twice} ${twice === 1 ? "row appears" : "rows appear"} twice, so the totals may be too high.`);

  const whole = totals.find(r => r.some(c => /^total: (ads|filtered)/i.test(c))) || totals[0];
  if (whole) for (const k of ["clicks", "cost", "conversions"]) { if (col[k] < 0) continue; const t = toNumber(whole[col[k]] ?? "", comma);
    if (t != null && Math.abs(t - sum[k]) > Math.max(.05, k === "clicks" ? .5 : .01 * rows.length)) look.push(`${head[col[k]]}: the rows add up to ${round(sum[k])}, but the file's own total says ${round(t)}. Some rows may be missing.`); }
  const tracked = anyConversions && sum.conversions > 0, zero = anyConversions && !tracked;   // zero: the page asks which kind of 0 it is
  if (!tracked && !zero) look.push(col.conversions < 0 ? "There is no Conversions column. Ask for it, or ask if tracking is set up." : "The Conversions column is empty. Ask if tracking is set up.");
  else if (sum.conversions > sum.clicks) look.push("There are more conversions than clicks. Ask what is being counted.");
  let currency = [...codes][0] || "";
  if (!currency) { const s = money.join(""); currency = s.includes("₱") ? "PHP" : s.includes("€") ? "EUR" : s.includes("£") ? "GBP" : s.includes("$") ? "USD" : ""; look.push(currency ? `The file shows a money sign but no currency code. I used ${currency}. Check it.` : "The file doesn't say which currency it uses. Type it in."); }
  const period = wholeMonth(before.find(l => /\b20\d\d\b/.test(l) && !/report/i.test(l)) || "");
  return { head, nameColumn: head[name] || "", fix, look, ads: [...ads.values()].map(rates), total: rates({ ...sum }), tracked, zero, currency, period, rows: rows.length, sample: before.some(l => /sample data/i.test(l)) };
}
// "November 1, 2026 - November 30, 2026" is easier to read as "November 2026"
function wholeMonth(t) {
  const m = t.match(/^([A-Z][a-z]+) 1, (\d{4}) [-–] ([A-Z][a-z]+) (\d+), (\d{4})$/); if (!m || m[1] !== m[3] || m[2] !== m[5]) return t;
  const month = new Date(`${m[1]} 1, ${m[2]}`).getMonth(); return new Date(+m[2], month + 1, 0).getDate() === +m[4] ? `${m[1]} ${m[2]}` : t;
}
const round = n => (Math.round(n * 100) / 100).toLocaleString("en-US");
function rates(a) { const d = (x, y) => y ? x / y : null; return { ...a, ctr: d(a.clicks, a.impressions), cpa: d(a.cost, a.conversions) }; }

/* ---------- best and weakest, only when the gap is bigger than luck ---------- */
const MIN = 10;
function sure(a, b) { const x = a.conversions / a.cost, y = b.conversions / b.cost; return (x - y) / Math.sqrt(x * x / a.conversions + y * y / b.conversions) >= 2.4; }
function compare(r) {
  if (!r.tracked) return { state: "untracked" };
  if (!r.total.conversions) return { state: "none" };
  if (r.ads.length < 2) return { state: "one" };
  if (r.ads.some(a => a.conversions < MIN || !a.cost)) return { state: "few" };
  const s = [...r.ads].sort((a, b) => a.cpa - b.cpa), n = s.length;
  return { state: "ranked", best: sure(s[0], s[1]) ? s[0] : null, weakest: sure(s[n - 2], s[n - 1]) ? s[n - 1] : null, cheapest: s[0], next: s[1] };
}
