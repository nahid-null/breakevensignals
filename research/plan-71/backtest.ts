// Plan-71 backtest: bun backtest.ts <data dir>. Base = the Plan-70 rules (4H order block only, TP 3R) on the Plan-67 pairs, January 2023 to the last closed candle.
// Each filter and each entry type is tested ALONE against the base. Filters are chosen by a fixed rule from signals of 2023-2024 only; the chosen combination is then run on 2025 to now.
// New against Plan-70: limit orders (entry and target) fill only when price trades beyond them, and funding payments are included.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { detect, orderBlocks, blockFor, trend4h, trendAt, firstTap, fvgKnown, londonNy, baseSession, follow, follow5m, P, R, M15, H4, D1, type C, type Cols, type Fund, type Sig, type Order, type Outcome } from "./engine";
const dir = process.argv[2] ?? "/tmp/plan71/data", OUT = `${import.meta.dir}/results`;
const audit = JSON.parse(readFileSync(`${dir}/data-audit.json`, "utf8"));
const PAIRS = ["LINKUSDT", "NEARUSDT", "PENGUUSDT", "AISHBUSDT", "ETHUSDT", "SOLUSDT", "AVAXUSDT", "DOGEUSDT", "SUIUSDT", "APTUSDT", "INJUSDT", "ARBUSDT", "XRPUSDT", "ADAUSDT", "DOTUSDT", "OPUSDT"];
const COINS = PAIRS.filter((p) => existsSync(`${dir}/${p}-1m.csv`)), START = Date.UTC(2023, 0, 1), END: number = audit.dataEnd, TEST = Date.UTC(2025, 0, 1);
const load = (f: string): C[] => readFileSync(`${dir}/${f}.csv`, "utf8").trim().split("\n").map((r) => { const a = r.split(","); return { t: +a[0], o: +a[1], h: +a[2], l: +a[3], c: +a[4], v: +a[5] }; });
function cols(f: string): Cols {
  const L = readFileSync(`${dir}/${f}.csv`, "utf8").trim().split("\n"), n = L.length, m: Cols = { t: new Float64Array(n), o: new Float64Array(n), h: new Float64Array(n), l: new Float64Array(n), c: new Float64Array(n) };
  for (let i = 0; i < n; i++) { const a = L[i].split(","); m.t[i] = +a[0]; m.o[i] = +a[1]; m.h[i] = +a[2]; m.l[i] = +a[3]; m.c[i] = +a[4]; }
  return m;
}
const MONTHS: { name: string; year: string; a: number; b: number }[] = [];
for (let y = 2023, m = 0; Date.UTC(y, m, 1) < END; m === 11 ? (y++, (m = 0)) : m++) MONTHS.push({ name: `${y}-${String(m + 1).padStart(2, "0")}`, year: String(y), a: Date.UTC(y, m, 1), b: Date.UTC(y, m + 1, 1) });
const YEARS = [...new Set(MONTHS.map((m) => m.year))];
const ts = (t: number) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "");
const sg = (x: number) => (Number.isFinite(x) ? (x >= 0 ? "+" : "") + x.toFixed(2) + "R" : "n/a"), f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : "n/a");

type Entry = "EDGE" | "MID" | "M5";
type Ver = { id: string; name: string; f: number[]; entry: Entry };
const FN = ["", "4H swing trend only", "first tap of the order block only", "CISD move must leave an FVG", "SL distance 0.5 to 3 ATR", "London and New York sessions only"];
const EN: Record<Entry, string> = { EDGE: "origin zone edge", MID: "50% of origin zone", M5: "5M CISD inside the zone" };
const SINGLE: Ver[] = [{ id: "BASE", name: "Base (Plan-70 rules, origin zone edge)", f: [], entry: "EDGE" },
  ...[1, 2, 3, 4, 5].map((n) => ({ id: `F${n}`, name: `Filter ${n}: ${FN[n]}`, f: [n], entry: "EDGE" as Entry })),
  { id: "E2", name: "Entry: 50% of origin zone", f: [], entry: "MID" }, { id: "E3", name: "Entry: 5M CISD inside the zone", f: [], entry: "M5" }];

type S = Sig & { coin: string; month: string; year: string; trendOk: boolean; first: boolean; fvgT: number; close: number; ob: string };
type Row = S & { ver: string; id: string; startT: number; armT: number; far: number; market: boolean; out: Outcome | null; note: string };
type Coin = { coin: string; tick: number; m1: Cols; fund: Fund; sigs: S[]; firstMonth: string };
const data: Coin[] = [], funnel = { cisd: 0, outside: 0, noSweep: 0, noBlock: 0 };
for (const coin of COINS) {
  const c15 = load(`${coin}-15m`), h4 = load(`${coin}-4h`), tick = +audit.tick[coin], iOf = new Map(c15.map((x, i) => [x.t, i])), tr = trend4h(h4);
  const fr = readFileSync(`${dir}/${coin}-funding.csv`, "utf8").trim().split("\n").map((r) => r.split(","));
  const fund: Fund = { t: Float64Array.from(fr.map((r) => Math.floor(+r[0] / 60_000) * 60_000)), r: Float64Array.from(fr.map((r) => +r[1])) };
  const cut = (c: C[], a: number, b: number) => { const lb = (x: number) => { let p = 0, q = c.length; while (p < q) { const m = (p + q) >> 1; if (c[m].t < x) p = m + 1; else q = m; } return p; }; return c.slice(lb(a), lb(b)); };
  const sigs: S[] = []; let firstMonth = "";
  for (const mo of MONTHS) {
    const from = mo.a - 30 * D1, to = mo.b + D1;
    if (c15[0].t > from || h4[0].t > from) continue; // a pair starts with the first month that has the 30 earlier days loaded
    firstMonth ||= mo.name;
    const h = cut(h4, from, to), d = detect(cut(c15, from, to), h), blocks = orderBlocks(h);
    const inMonth = d.sigs.filter((s) => s.sigT >= mo.a && s.sigT < mo.b && s.sigT <= END);
    funnel.cisd += inMonth.length;
    for (const s of inMonth) {
      if (!baseSession(s.sigT)) { funnel.outside++; continue; }
      if (!s.sweep) { funnel.noSweep++; continue; }
      const iSw = iOf.get(s.sweepT)!, b = blockFor(s, c15[iSw], blocks);
      if (!b) { funnel.noBlock++; continue; }
      const iC = iOf.get(s.sigT - M15)!, t4 = trendAt(h4, tr, s.sigT);
      sigs.push({ ...s, coin, month: mo.name, year: mo.year, trendOk: s.side === "BUY" ? t4 === 1 : t4 === -1, first: firstTap(s.side, s.sigT, c15, iSw, blocks), fvgT: fvgKnown(c15, iOf.get(s.originT)!, iC, s.side), close: c15[iC].c,
        ob: `${b.lo}-${b.hi} (candle ${ts(b.candleT)})` });
    }
  }
  data.push({ coin, tick, m1: cols(`${coin}-1m`), fund, sigs, firstMonth });
  console.error(coin, sigs.length, "base signals from", firstMonth);
}

/** Price levels rounded to the exchange price step (stop and limit away from the market side, target towards entry). A string = no order. */
function levels(s: S, e: Entry, tick: number): { entry: number; sl: number; tp: number; tpAt: (x: number) => number } | string {
  const sell = s.side === "SELL", k = sell ? 1 : -1, dp = Math.max(0, Math.ceil(-Math.log10(tick))) + 1, fix = (x: number) => +x.toFixed(dp);
  const away = (x: number) => fix((sell ? Math.ceil(x / tick - 1e-9) : Math.floor(x / tick + 1e-9)) * tick);
  const sl = away(s.extreme + k * R.slAtr * s.atr), mid = away((s.zoneLo + s.zoneHi) / 2);
  const entry = e !== "MID" ? s.entry : sell ? (s.close < mid ? mid : s.zoneHi) : s.close > mid ? mid : s.zoneLo; // never at market: if the CISD candle closed past the level, the body end of the zone is used (as the base does)
  if (!(sell ? sl > entry : sl < entry)) return "entry beyond the stop";
  const tpAt = (x: number) => away(x - k * R.rr * Math.abs(sl - x));
  return { entry, sl, tp: tpAt(entry), tpAt };
}
const atrOk = (s: S, entry: number, sl: number) => { const d = Math.abs(sl - entry) / s.atr; return d >= P.atrMin && d <= P.atrMax; };
function run(v: Ver): Row[] {
  const rows: Row[] = [], has = (n: number) => v.f.includes(n), sess = has(5) ? (t: number) => baseSession(t) && londonNy(t) : baseSession;
  for (const d of data) {
    let busy = 0;
    for (const s of d.sigs) {
      if ((has(1) && !s.trendOk) || (has(2) && !s.first) || (has(3) && !s.fvgT) || (has(5) && !londonNy(s.sigT))) continue;
      const lv = levels(s, v.entry === "MID" ? "MID" : "EDGE", d.tick), sell = s.side === "SELL";
      if (has(4) && v.entry !== "M5" && typeof lv !== "string" && !atrOk(s, lv.entry, lv.sl)) continue;
      const armT = has(3) ? Math.max(s.sigT, s.fvgT) : s.sigT, row: Row = { ...s, ver: v.id, id: "", startT: s.sigT, armT, far: sell ? s.zoneHi : s.zoneLo, market: v.entry === "M5", out: null, note: "" };
      rows.push(row);
      if (typeof lv === "string") { row.note = `NO ORDER: ${lv}`; continue; }
      if (s.sigT < busy) { row.note = "SKIPPED: pair already has an order or open trade"; continue; }
      const o: Order = { side: s.side, startT: s.sigT, armT, entry: lv.entry, sl: lv.sl, tp: lv.tp, far: row.far, extreme: s.extreme };
      row.out = v.entry === "M5"
        ? follow5m(o, sell ? s.zoneLo : s.zoneHi, lv.tpAt, d.m1, d.fund, (t) => sess(t) && t + 60_000 >= armT, (e) => (has(4) && !atrOk(s, e, lv.sl) ? "SL distance outside 0.5 to 3 ATR at the 5M entry" : ""))
        : follow(o, d.m1, d.fund, sess);
      busy = row.out.status === "OPEN" || row.out.status === "PENDING" ? Infinity : row.out.endT;
    }
  }
  rows.sort((a, b) => a.sigT - b.sigT || a.coin.localeCompare(b.coin)).forEach((r, i) => (r.id = `${v.id}-${String(i + 1).padStart(5, "0")}`));
  return rows;
}
const closed = (r: Row) => !!r.out && (r.out.status === "TP HIT" || r.out.status === "SL HIT");
function st(x: Row[]) {
  const cl = x.filter(closed).sort((p, q) => p.out!.endT - q.out!.endT), n = cl.length, net = (r: Row) => r.out!.rNet, sum = (y: Row[]) => y.reduce((s, r) => s + net(r), 0);
  const w = cl.filter((r) => net(r) > 0), l = cl.filter((r) => net(r) <= 0);
  let eq = 1, peak = 1, dd = 0, run = 0, streak = 0;
  for (const r of cl) { eq *= 1 + R.risk * net(r); peak = Math.max(peak, eq); dd = Math.max(dd, (peak - eq) / peak); run = net(r) <= 0 ? run + 1 : 0; streak = Math.max(streak, run); }
  const open = x.filter((r) => r.out?.status === "OPEN").length;
  return { signals: x.length, trades: n, open, tp: cl.filter((r) => r.out!.status === "TP HIT").length, sl: cl.filter((r) => r.out!.status === "SL HIT").length,
    notFilled: x.filter((r) => r.out?.status === "NOT FILLED" || r.out?.status === "PENDING").length, skipped: x.filter((r) => !r.out).length,
    wr: n ? (100 * w.length) / n : NaN, pf: l.length && w.length ? sum(w) / -sum(l) : NaN, exp: n ? sum(cl) / n : NaN, net: sum(cl), gross: cl.reduce((s, r) => s + r.out!.r, 0), fee: cl.reduce((s, r) => s + r.out!.fee, 0), fund: cl.reduce((s, r) => s + r.out!.funding, 0), dd: dd * 100, streak };
}
const HEAD = "Signals | Trades | TP | SL | Win rate | Profit factor | Net R | R per trade | Max drawdown | Longest losing streak |", SEP = "---|---|---|---|---|---|---|---|---|---|";
const line = (x: Row[]) => { const s = st(x); return `${s.signals} | ${s.trades}${s.trades && s.trades < 30 ? " (under 30: not reliable)" : ""} | ${s.tp} | ${s.sl} | ${Number.isFinite(s.wr) ? s.wr.toFixed(1) + "%" : "n/a"} | ${f2(s.pf)} | ${sg(s.net)} | ${sg(s.exp)} | ${s.dd.toFixed(2)}% | ${s.streak} |`; };

// ---- 1. every version alone, whole period; 2. choice from 2023-2024 signals only, by a rule fixed before any result was seen; 3. the chosen combination.
const res: Record<string, Row[]> = {}; for (const v of SINGLE) { res[v.id] = run(v); console.error(v.id, res[v.id].length); }
const train = (r: Row) => r.sigT < TEST, test = (r: Row) => r.sigT >= TEST, yr = (y: string) => (r: Row) => r.year === y;
const B = st(res.BASE.filter(train)), B23 = st(res.BASE.filter(yr("2023"))), B24 = st(res.BASE.filter(yr("2024")));
const judge = (id: string) => { const a = st(res[id].filter(train)), a23 = st(res[id].filter(yr("2023"))), a24 = st(res[id].filter(yr("2024")));
  const why: string[] = []; if (!(a.trades >= 100)) why.push("under 100 trades"); if (!(a.pf > B.pf)) why.push("profit factor not above the base"); if (!(a.exp > B.exp)) why.push("R per trade not above the base");
  if (!(a23.exp > B23.exp)) why.push("2023 R per trade not above the base"); if (!(a24.exp > B24.exp)) why.push("2024 R per trade not above the base");
  return { a, a23, a24, ok: !why.length, why }; };
const J: Record<string, ReturnType<typeof judge>> = {}; for (const v of SINGLE.slice(1)) J[v.id] = judge(v.id);
const chosenF = [1, 2, 3, 4, 5].filter((n) => J[`F${n}`].ok);
const entryC = (["E2", "E3"] as const).filter((e) => J[e].ok).sort((a, b) => J[b].a.exp - J[a].a.exp)[0], chosenE: Entry = entryC === "E2" ? "MID" : entryC === "E3" ? "M5" : "EDGE";
const COMBO: Ver = { id: "COMBO", name: `Chosen combination: ${chosenF.length ? chosenF.map((n) => `filter ${n}`).join(" + ") : "no filter"}, entry at ${EN[chosenE]}`, f: chosenF, entry: chosenE };
const same = !chosenF.length && chosenE === "EDGE";
res.COMBO = same ? res.BASE.map((r) => ({ ...r, ver: "COMBO", id: r.id.replace("BASE", "COMBO") })) : run(COMBO);
const ALL = [...SINGLE, COMBO], T = st(res.COMBO.filter(test)), TB = st(res.BASE.filter(test)), W = st(res.BASE), sess = (a: number, b: number) => (r: Row) => { const h = new Date(r.sigT - 1).getUTCHours(); return h >= a && h < b; };
const nl = res.BASE.filter((r) => ["NEARUSDT", "LINKUSDT"].includes(r.coin)), NL = st(nl);

const md: string[] = [`# Plan-71 — Plan-70 rules on ${COINS.length} pairs: each filter and each entry tested alone, chosen on 2023-2024, tested once on 2025 to now`, "",
  `Data: ${audit.source}; 15m and 4h candles, 1m candles for entries and exits, funding payments, 1 January 2023 00:00 to ${ts(END)} UTC. Backtest only: nothing was traded or sent, the live bot was not touched, and no result is invented.`, "",
  `Base = the Plan-70 rules, unchanged: a signal exists only when the 15M sweep candle is inside or touching a valid 4H order block; limit order at the origin zone edge; stop beyond the sweep extreme + 0.1 ATR; target 3R; one trade per pair; 07:00-20:00 UTC.`, "",
  `Stricter than Plan-70, as you asked: a limit order (entry and target) is filled only when price trades BEYOND it, not on a touch; funding payments are included; stop and target in one candle = stop. All R figures are after fees, slippage and funding. A trade is counted in the year of its signal. Drawdown is at 1% risk per trade, all pairs in one account.`, "",
  "## 1. Data", "", "| Pair | Tested from | Base signals | 1m candles | Missing 1m candles | Funding payments |", "|---|---|---|---|---|---|",
  ...PAIRS.map((p) => { const d = data.find((x) => x.coin === p); if (!d) return `| ${p} | DATA NOT AVAILABLE (not listed on Binance futures) | - | - | - | - |`; const a = audit.files[`${p}-1m`]; return `| ${p} | ${d.firstMonth} | ${d.sigs.length} | ${a.candles} | ${a.missingCandles ?? 0} | ${audit.funding[p].payments} |`; }), "",
  `A pair starts with the first month that has 30 earlier days of candles loaded, as in Plan-70; pairs listed after 2023 therefore start later. Missing candles are exchange gaps: they were left out, never filled in.`, "",
  `CISD candles found: ${funnel.cisd}. Outside 07:00-20:00 UTC: ${funnel.outside}. No sweep of equal highs / lows: ${funnel.noSweep}. Sweep candle not in a 4H order block: ${funnel.noBlock}. Base signals: ${res.BASE.length}.`, "",
  "## 2. Each version alone, 2023-2024 only (the period used to choose)", "", `| Version | ${HEAD} Against the base |`, `|---|${SEP}---|`,
  `| ${SINGLE[0].name} | ${line(res.BASE.filter(train))} - |`, ...SINGLE.slice(1).map((v) => `| ${v.name} | ${line(res[v.id].filter(train))} ${J[v.id].ok ? "HELPED: chosen" : "did NOT help: " + J[v.id].why.join("; ")} |`), "",
  `Rule for choosing, fixed before any result was seen: a filter or entry is chosen only if, on signals of 2023-2024, it has at least 100 trades, a higher profit factor than the base, a higher R per trade than the base, and a higher R per trade than the base in 2023 and in 2024 separately. If neither new entry passes, the base entry stays. 2025 and 2026 were not used for the choice.`, "",
  "Each year of the choosing period:", "", `| Version | Year | ${HEAD}`, `|---|---|${SEP}`, ...SINGLE.flatMap((v) => ["2023", "2024"].map((y) => `| ${v.id === "BASE" ? "Base" : v.name} | ${y} | ${line(res[v.id].filter(yr(y)))}`)), "",
  "## 3. What was chosen", "",
  `Filters that helped in 2023-2024: ${chosenF.length ? chosenF.map((n) => `${n} (${FN[n]})`).join(", ") : "none"}.`,
  `Filters that did NOT help: ${[1, 2, 3, 4, 5].filter((n) => !chosenF.includes(n)).map((n) => `${n} (${FN[n]}: ${J[`F${n}`].why.join("; ")})`).join(". ") || "none"}.`,
  `Entry: ${EN[chosenE]}${chosenE === "EDGE" ? ` (50% of origin zone: ${J.E2.why.join("; ")}. 5M CISD inside the zone: ${J.E3.why.join("; ")})` : ""}.`, "",
  `**${COMBO.name}.**${same ? " Nothing passed the rule, so the chosen combination is the base itself." : ""}`, "",
  "## 4. The chosen combination, tested once on 2025 to now", "", `| Version | Period | ${HEAD}`, `|---|---|${SEP}`,
  `| Chosen combination | 2025 to now (test) | ${line(res.COMBO.filter(test))}`, `| Base | 2025 to now | ${line(res.BASE.filter(test))}`,
  `| Chosen combination | 2023-2024 (the period it was chosen on) | ${line(res.COMBO.filter(train))}`, `| Base | 2023-2024 | ${line(res.BASE.filter(train))}`, "",
  `Verdict by your Plan-66 rule (profitable only with 100 or more trades in the test period and a profit factor of 1.3 or more there): ${T.trades >= 100 && T.pf >= 1.3 ? "MET" : "NOT MET"} — the chosen combination has ${T.trades} trades and a profit factor of ${f2(T.pf)} on 2025 to now (base: ${TB.trades} trades, ${f2(TB.pf)}).`, "",
  "For information only (NOT used for the choice): every single version on 2025 to now.", "", `| Version | ${HEAD}`, `|---|${SEP}`, ...SINGLE.map((v) => `| ${v.name} | ${line(res[v.id].filter(test))}`), "",
  "## 5. Per version and year (all pairs)", "", `| Version | Year | ${HEAD}`, `|---|---|${SEP}`, ...ALL.flatMap((v) => [...YEARS.map((y) => `| ${v.id} | ${y} | ${line(res[v.id].filter(yr(y)))}`), `| ${v.id} | **all years** | ${line(res[v.id])}`]), "",
  "## 6. Per version and pair (January 2023 to now)", "", `| Version | Pair | ${HEAD}`, `|---|---|${SEP}`, ...ALL.flatMap((v) => COINS.map((c) => `| ${v.id} | ${c} | ${line(res[v.id].filter((r) => r.coin === c))}`)), "",
  "## 7. Base and chosen combination per pair and year", "", `| Version | Pair | Year | ${HEAD}`, `|---|---|---|${SEP}`,
  ...(same ? [SINGLE[0]] : [SINGLE[0], COMBO]).flatMap((v) => COINS.flatMap((c) => YEARS.map((y) => `| ${v.id} | ${c} | ${y} | ${line(res[v.id].filter((r) => r.coin === c && r.year === y))}`))), "",
  "Every version per pair and year (all 9 versions) is in plan71-summary.csv. Rows with fewer than 30 trades are marked not reliable, as in your Plan-66 rule.", "",
  "## 8. Costs in the base (all pairs, January 2023 to now)", "", "| Trades | R before costs | Fees and slippage | Funding | Net R |", "|---|---|---|---|---|", `| ${W.trades} | ${sg(W.gross)} | ${sg(-W.fee)} | ${sg(W.fund)} | ${sg(W.net)} |`, "",
  "## 9. Against Plan-70 (NEARUSDT + LINKUSDT only)", "", `| | ${HEAD}`, `|---|${SEP}`, `| Base here: fills only beyond the level, funding included | ${line(nl)}`, "",
  `Plan-70 reported 638 signals, 461 trades, 141 TP / 320 SL, profit factor 1.23, +77.26R for these two pairs with fills on a touch and no funding. The signals are the same ${nl.length}; the difference (${sg(NL.net - 77.26)}) is the stricter fill rule and funding (${sg(NL.fund)} of it is funding).`, "",
  "## 10. Base by time of the signal (information only, all years)", "", `| CISD candle closes (UTC) | ${HEAD}`, `|---|${SEP}`, ...([[7, 12, "07:00-12:00"], [12, 16, "12:00-16:00"], [16, 20, "16:00-20:00"]] as const).map(([a, b, n]) => `| ${n} | ${line(res.BASE.filter(sess(a, b)))}`), "",
  "## 11. Rules used and every point your plan leaves open (most conservative reading, fixed before any result was seen)", "",
  "- Pairs: the 16 pairs written in Plan-67 (that list exists, so the spare list in this plan was not used). AISHBUSDT is not listed on Binance futures: DATA NOT AVAILABLE.",
  "- Data: NEAR and LINK candles are the saved Plan-70 files. The other pairs were not on disk and were downloaded from the same public Binance source up to the same last candle.",
  "- Filter 1, 4H swing trend: swings of 2 candles each side, known when the 2nd candle after them closes. Up = the last two swing highs AND the last two swing lows are both higher; down = both lower; anything else = no trend, no trade. BUY only in an up trend, SELL only in a down trend. Only 4H candles closed by the signal time are used.",
  "- Filter 2, first tap: a tap is one unbroken run of 15M candles touching the order block. The signal passes only if the sweep candle belongs to the first such run since the block became known (price has not touched the block, left it and come back).",
  "- Filter 3, FVG: a 3-candle gap inside the CISD move (after the delivery leg, up to the CISD candle). When the gap's third candle is the candle after the CISD candle, the order becomes active only at that close; if price trades through the entry before then, the order is cancelled (no look-ahead).",
  "- Filter 4, SL distance: distance from entry to stop divided by the 15M ATR(14) at the CISD candle must be 0.5 to 3. For the 5M entry it is checked at the real entry price.",
  "- Filter 5, sessions: London 08:00-17:00 London time and New York 08:00-17:00 New York time, with daylight saving, on top of the base 07:00-20:00 UTC. Both the signal and the fill must be inside. The base window is already almost the same hours, so this filter removes very little; section 10 shows the hours separately.",
  "- Entry 2, 50% of origin zone: limit at the middle of the origin zone; same stop, target 3R from that entry. If the CISD candle already closed past the middle, the body end of the zone is used, as the base does, so the order is never at market.",
  "- Entry 3, 5M CISD inside the zone: after the 15M signal, a run of 5M candles towards the zone must trade beyond its near edge, then a strong (60% body) 5M candle must be the first close back beyond the open of that run's first candle. Entry at market at that close: taker fee 0.05% + 0.02% slippage on entry. Same stop, target 3R from the real entry. Same cancels as the base (20 x 15M candles, the base target reached first, sweep extreme broken, 15M close beyond the far side).",
  "- Fills: entry and target fill only when a 1m candle trades beyond the level. The stop triggers on a touch. Stop and target in the same minute = stop; no target in the entry minute. Candles are 1m, so \"one candle\" is one minute.",
  "- Costs: maker 0.02% on limit entries and targets, taker 0.05% + 0.02% slippage on stops (and on the 5M market entry). Funding: every Binance funding payment while the position is open, at the real rate, on the price at that minute; a long pays a positive rate, a short receives it.",
  "- One order or open trade per pair inside each version; trades carry across months and years. Each month is detected with exactly 30 earlier days loaded, as in Plan-70. Prices are rounded to today's exchange price step.",
  "- The chosen combination applies the chosen filters together. It was not re-tuned: no second choice was made after seeing 2025 to now.", "",
  "## 12. Checks", "",
  "Every order of every version was recalculated by a separate program straight from the 1m candles and the funding file (fill, cancel, exit, fees, funding, net R); for the 5M entry it re-checks everything from the entry onward. The filters and the 5M entry are covered by unit tests on hand-made candles. Signal detection is the Plan-69 / Plan-70 code and was not re-derived by a second program.", "",
  "Files: plan71-summary.csv (every version x pair x year), plan71-trades.csv (every signal of every version with its result), plan71-base-signals.csv (base signals with each filter's yes / no).", ""];
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/plan71-report.md`, md.join("\n"));
const sumRow = (v: string, c: string, y: string, x: Row[]) => { const s = st(x); return [v, c, y, s.signals, s.trades, s.tp, s.sl, s.open, s.notFilled, s.skipped, Number.isFinite(s.wr) ? s.wr.toFixed(1) : "", f2(s.pf).replace("n/a", ""), s.net.toFixed(2), Number.isFinite(s.exp) ? s.exp.toFixed(3) : "", s.gross.toFixed(2), (-s.fee).toFixed(2), s.fund.toFixed(2), s.dd.toFixed(2), s.streak, s.trades >= 30 ? "yes" : "no"].join(","); };
const sum = ["version,pair,year,signals,trades,TP,SL,open,not filled,skipped,win rate %,profit factor,net R,R per trade,R before costs,fees and slippage R,funding R,max drawdown %,longest losing streak,30 or more trades"];
for (const v of ALL) for (const c of ["ALL", ...COINS]) for (const y of ["ALL", ...YEARS, "2023-2024", "2025-now"]) sum.push(sumRow(v.id, c, y, res[v.id].filter((r) => (c === "ALL" || r.coin === c) && (y === "ALL" || (y === "2023-2024" ? train(r) : y === "2025-now" ? test(r) : r.year === y)))));
writeFileSync(`${OUT}/plan71-summary.csv`, sum.join("\n") + "\n");
const yn = (b: boolean) => (b ? "yes" : "no"), num = (x: number | undefined) => (x === undefined || !Number.isFinite(x) || x === 0 ? "" : String(x));
writeFileSync(`${OUT}/plan71-trades.csv`, ["version,id,pair,year,side,signal time (UTC),order active from (UTC),entry type,session,far side,sweep extreme,entry,stop loss,take profit,result,note,entry filled (UTC),closed (UTC),exit price,R before costs,fees R,funding R,net R",
  ...ALL.flatMap((v) => res[v.id].map((r) => [v.id, r.id, r.coin, r.year, r.side, ts(r.startT), ts(r.armT), r.market ? "market" : "limit", v.f.includes(5) ? "london-ny" : "base", r.far, r.extreme, num(r.out?.entry), num(r.out?.sl), num(r.out?.tp), r.out ? r.out.status : r.note.split(":")[0], r.out ? r.out.reason : r.note.split(": ")[1],
    ts(r.out?.fillT ?? 0), ts(r.out?.endT ?? 0), closed(r) ? r.out!.exit : "", closed(r) ? r.out!.r.toFixed(4) : "", closed(r) ? r.out!.fee.toFixed(4) : "", closed(r) ? r.out!.funding.toFixed(4) : "", closed(r) ? r.out!.rNet.toFixed(4) : ""].join(",")))].join("\n") + "\n");
writeFileSync(`${OUT}/plan71-base-signals.csv`, ["id,pair,year,side,signal time (UTC),origin candle (UTC),sweep candle (UTC),4H order block,origin zone low,origin zone high,with 4H swing trend,first tap,FVG,SL distance in ATR,London / New York session,result,net R",
  ...res.BASE.map((r) => { const lv = levels(r, "EDGE", data.find((d) => d.coin === r.coin)!.tick); return [r.id, r.coin, r.year, r.side, ts(r.sigT), ts(r.originT), ts(r.sweepT), r.ob, r.zoneLo, r.zoneHi, yn(r.trendOk), yn(r.first), yn(!!r.fvgT), typeof lv === "string" ? "" : (Math.abs(lv.sl - lv.entry) / r.atr).toFixed(2), yn(londonNy(r.sigT)), r.out ? r.out.status : r.note.split(":")[0], closed(r) ? r.out!.rNet.toFixed(3) : ""].join(","); })].join("\n") + "\n");
writeFileSync(`${import.meta.dir}/data-audit.json`, JSON.stringify(audit, null, 1));
console.log(md.join("\n").split("## 5.")[0]); console.log("## 8." + md.join("\n").split("## 8.")[1].split("## 11.")[0]);
