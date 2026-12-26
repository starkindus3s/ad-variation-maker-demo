// SIMULATED results. These ads have never run. Every number comes from the invented rates below,
// so it is not a forecast. In a real job this file is replaced by the client's Google Ads report.
const ORDER_VALUE = 11;                    // made-up average order, in dollars
const HEADLINES = [
  { name: "Meet your 3 p.m. coffee.",        color: "#D85227", views: 1300, ctr: .0048, buy: .048, cpc: .31 },
  { name: "Skip the line. Order ahead.",     color: "#4C93D9", views: 1250, ctr: .0062, buy: .071, cpc: .34 },
  { name: "Bring a friend. Share the cake.", color: "#B98A12", views: 1200, ctr: .0036, buy: .040, cpc: .29 },
];
const AD_SIZES = [["728x90", .75, .7], ["300x250", 1.7, 1.15], ["160x600", .5, .75], ["300x600", 1.05, 1.2], ["320x50", 1.4, .6]]; // share of views, click strength
const DAYS = 56;                           // 28 days shown plus the 28 before, for comparison
const ROWS = (() => {
  let seed = 20261226; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const whole = x => Math.floor(x) + (rnd() < x % 1 ? 1 : 0), out = [];
  for (let day = 0; day < DAYS; day++) HEADLINES.forEach((h, head) => AD_SIZES.forEach(([size, share, pull]) => {
    const impressions = Math.round(h.views * share * (day % 7 > 4 ? 1.25 : 1) * (.85 + rnd() * .3) * 3);
    const clicks = whole(impressions * h.ctr * pull * (.8 + .25 * day / DAYS + rnd() * .3));
    let conversions = 0; for (let i = 0; i < clicks; i++) if (rnd() < h.buy) conversions++;
    out.push({ day, head, size, impressions, clicks, conversions, cost: Math.round(clicks * h.cpc * (.9 + rnd() * .2) * 100) / 100 });
  }));
  return out;
})();
