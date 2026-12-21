// Plan-70 backtest: bun backtest.ts <data dir>. January 2023 to the last closed candle, NEARUSDT + LINKUSDT. Each month is detected with exactly 30 earlier days loaded (PDF section 6);
// every order is followed on 1m candles. Two versions on the same candles: OB = the new PDF (sweep candle in a valid 4H order block), PREV = the previous PDF (Plan-69: 4H zone tap within 32 candles).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { detect, follow, inSession, orderBlocks, blockFor, R, M15, H4, D1, type C, type Sig, type Order, type Outcome } from "./engine";
const dir = process.argv[2] ?? "/tmp/plan70/data", OUT = `${import.meta.dir}/results`;
const audit = JSON.parse(readFileSync(`${dir}/data-audit.json`, "utf8"));
const load = (f: string): C[] => readFileSync(`${dir}/${f}.csv`, "utf8").trim().split("\n").map((r) => { const a = r.split(","); return { t: +a[0], o: +a[1], h: +a[2], l: +a[3], c: +a[4], v: +a[5] }; });
const COINS = ["NEARUSDT", "LINKUSDT"], START = Date.UTC(2023, 0, 1), END: number = audit.dataEnd;
const MONTHS: { name: string; year: string; a: number; b: number }[] = [];
for (let y = 2023, m = 0; Date.UTC(y, m, 1) < END; m === 11 ? (y++, (m = 0)) : m++) MONTHS.push({ name: `${y}-${String(m + 1).padStart(2, "0")}`, year: String(y), a: Date.UTC(y, m, 1), b: Date.UTC(y, m + 1, 1) });
const YEARS = [...new Set(MONTHS.map((m) => m.year))];
const VERS = ["OB", "PREV"] as const, VNAME = { OB: "New: sweep candle in a 4H order block", PREV: "Previous: 4H zone tap (Plan-69 rules)" };
type Ver = (typeof VERS)[number];
const VARS = ["MAIN", "TP 2R", "TP next liquidity", "50% off at 1.5R", "FVG entry"] as const;
type Var = (typeof VARS)[number];
const ts = (t: number) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "");
const sg = (x: number) => (Number.isFinite(x) ? (x >= 0 ? "+" : "") + x.toFixed(2) + "R" : "n/a");
const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : "n/a");

/** Price levels of one variant, rounded to the exchange price step (stop away from entry, target towards entry). A string = this variant has no order for the signal. Unchanged from Plan-69. */
function order(s: Sig, v: Var, tick: number): Order | string {
  const sell = s.side === "SELL", k = sell ? 1 : -1, dp = Math.max(0, Math.ceil(-Math.log10(tick))) + 1, fix = (x: number) => +x.toFixed(dp);
  const away = (x: number) => fix((sell ? Math.ceil(x / tick - 1e-9) : Math.floor(x / tick + 1e-9)) * tick);
  const entry = v === "FVG entry" ? s.fvgEntry : s.entry, sl = away(s.extreme + k * R.slAtr * s.atr), risk = Math.abs(sl - entry);
  if (v === "FVG entry" && !s.fvg) return "no FVG";
  if (!(sell ? sl > entry : sl < entry)) return "entry beyond the stop";
  const at = (rr: number) => away(entry - k * rr * risk);
  let tp = at(R.rr), tp1: number | undefined;
  if (v === "TP 2R") tp = at(R.minRR);
  if (v === "50% off at 1.5R") tp1 = at(R.partialAt);
  if (v === "TP next liquidity") { if (!Number.isFinite(s.liq) || Math.abs(entry - s.liq) / risk < R.minRR) return "no opposing liquidity at 2R or more"; tp = s.liq; }
  return { side: s.side, startT: v === "FVG entry" ? Math.max(s.sigT, s.fvgT) : s.sigT, entry, sl, tp, tp1, far: sell ? s.zoneHi : s.zoneLo, extreme: s.extreme };
}
type S70 = Sig & { coin: string; month: string; year: string; ob: string };
type Row = S70 & { id: string; ver: Ver; v: Var; o: Order | null; out: Outcome | null; note: string };
type Rej = S70 & { reason: string };
const rows: Row[] = [], rejected: Rej[] = [];
const funnel = { cisd: 0, outside: 0, blocks: 0 };
for (const coin of COINS) {
  const c15 = load(`${coin}-15m`), h4 = load(`${coin}-4h`), m1 = load(`${coin}-1m`), tick = +audit.tick[coin];
  const byT = new Map(c15.map((x) => [x.t, x])), busy: Record<string, number> = {}; // one open trade (or waiting order) per pair, carried across months
  const cut = (c: C[], step: number, a: number, b: number) => c.slice(Math.max(0, Math.ceil((a - c[0].t) / step)), Math.max(0, Math.ceil((b - c[0].t) / step)));
  for (const mo of MONTHS) {
    const from = mo.a - 30 * D1, to = mo.b + D1, h = cut(h4, H4, from, to), d = detect(cut(c15, M15, from, to), h), blocks = orderBlocks(h);
    funnel.blocks += blocks.filter((b) => b.knownAt >= mo.a && b.knownAt < mo.b).length;
    const inMonth = d.sigs.filter((s) => s.sigT >= mo.a && s.sigT < mo.b && s.sigT <= END);
    funnel.cisd += inMonth.length;
    const sess: S70[] = inMonth.filter((s) => inSession(s.sigT)).map((s) => {
      const b = blockFor(s, byT.get(s.sweepT), blocks);
      return { ...s, coin, month: mo.name, year: mo.year, ob: b ? `4H ${b.side === "SELL" ? "bearish" : "bullish"} order block ${b.lo}-${b.hi} (candle ${ts(b.candleT)})` : "" };
    });
    funnel.outside += inMonth.length - sess.length;
    for (const s of sess) if (!s.sweep || !s.ob) rejected.push({ ...s, reason: !s.sweep ? "no sweep" : "not in a 4H order block" });
    for (const ver of VERS) {
      const good = sess.filter((s) => s.sweep && (ver === "OB" ? !!s.ob : !!s.tap));
      for (const v of VARS) {
        const key = ver + v;
        for (const s of good) {
          const row: Row = { ...s, id: "", ver, v, o: null, out: null, note: "" };
          rows.push(row);
          const o = order(s, v, tick);
          if (typeof o === "string") { row.note = `NO ORDER: ${o}`; continue; }
          if (o.startT < (busy[key] ?? 0)) { row.note = "SKIPPED: pair already has an order or open trade"; continue; }
          row.o = o; row.out = follow(o, m1);
          busy[key] = row.out.status === "OPEN" || row.out.status === "PENDING" ? Infinity : row.out.endT;
        }
      }
    }
  }
}
const key = (r: S70) => `${r.coin}|${r.sigT}|${r.side}`, byTime = (x: Row, y: Row) => x.sigT - y.sigT || x.coin.localeCompare(y.coin);
const M: Record<Ver, Row[]> = { OB: [], PREV: [] }, ids: Record<Ver, Map<string, string>> = { OB: new Map(), PREV: new Map() };
for (const ver of VERS) {
  M[ver] = rows.filter((r) => r.ver === ver && r.v === "MAIN").sort(byTime);
  M[ver].forEach((r, i) => ids[ver].set(key(r), `${ver === "OB" ? "OB70" : "PREV70"}-${String(i + 1).padStart(4, "0")}`));
}
for (const r of rows) r.id = ids[r.ver].get(key(r))!;
const main = M.OB, prev = M.PREV;

const closed = (r: Row) => !!r.out && ["TP HIT", "SL HIT", "PARTIAL TP + SL"].includes(r.out.status);
function st(x: Row[]) {
  const cl = x.filter(closed).sort((p, q) => p.out!.endT - q.out!.endT), n = cl.length, net = (r: Row) => r.out!.rNet, sum = (y: Row[]) => y.reduce((s, r) => s + net(r), 0);
  const w = cl.filter((r) => net(r) > 0), l = cl.filter((r) => net(r) <= 0);
  let eq = 1, peak = 1, dd = 0; for (const r of cl) { eq *= 1 + R.risk * net(r); peak = Math.max(peak, eq); dd = Math.max(dd, (peak - eq) / peak); }
  const open = x.filter((r) => r.out?.status === "OPEN").length;
  return { signals: x.length, trades: n + open, tp: cl.filter((r) => r.out!.status === "TP HIT").length, sl: cl.filter((r) => r.out!.status === "SL HIT").length, part: cl.filter((r) => r.out!.status === "PARTIAL TP + SL").length,
    open, notFilled: x.filter((r) => r.out?.status === "NOT FILLED" || r.out?.status === "PENDING").length, skipped: x.filter((r) => !r.out).length,
    wins: w.length, losses: l.length, wr: n ? ((100 * w.length) / n).toFixed(1) + "%" : "n/a", pf: l.length && w.length ? sum(w) / -sum(l) : NaN, exp: n ? sum(cl) / n : NaN, total: sum(cl), gross: cl.reduce((s, r) => s + r.out!.r, 0),
    dd: dd * 100, rr: w.length && l.length ? sum(w) / w.length / (-sum(l) / l.length) : NaN, eq };
}
const HEAD = "Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |", SEP = "---|---|---|---|---|---|---|---|---|---|---|---|";
const line = (x: Row[]) => { const s = st(x); return `${s.signals} | ${s.trades} | ${s.tp} | ${s.sl} | ${s.open} | ${s.wr} | ${f2(s.pf)} | ${sg(s.exp)} | ${sg(s.gross)} | ${sg(s.total)} | ${s.dd.toFixed(2)}% | ${Number.isFinite(s.rr) ? "1:" + s.rr.toFixed(2) : "n/a"} |`; };
const S = st(main), P = st(prev), cnt = (xs: string[]) => { const m: Record<string, number> = {}; for (const x of xs) m[x] = (m[x] ?? 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]); };
const P69 = (r: Row) => ["2026-06", "2026-07", "2026-11"].includes(r.month);
const inOB = new Set(main.map(key)), inPrev = new Set(prev.map(key));
const split = START + 0.7 * (END - START);
const both = (title: string, f: (r: Row) => boolean) => [`| ${title} | New | ${line(main.filter(f))}`, `| ${title} | Previous | ${line(prev.filter(f))}`];
const md: string[] = [`# Plan-70 — CISD Strategy, 15M entry ONLY inside 4H order blocks: backtest January 2023 to now, NEARUSDT and LINKUSDT, compared with the previous version`, "",
  `Data: ${audit.source}; 15m and 4h candles, 1m candles for entries and exits, 1 January 2023 00:00 to ${ts(END)} UTC, no missing candle. Each month was detected with exactly 30 earlier days loaded. Backtest only: nothing was traded or sent, and no result is invented.`, "",
  `New version = the changed PDF: a signal exists only when the 15M sweep candle trades inside or into a valid 4H order block (bullish block for BUY, bearish for SELL). Previous version = the Plan-69 rules (a 4H FVG, order block or swing level tapped within 32 candles), re-run here on the same candles and the same period. Everything else is identical in both.`, "",
  `A signal = a CISD candle that passed entry rules 1 to 3 inside 07:00-20:00 UTC: the moment a limit order would be placed. A trade = a signal whose limit order was filled. Win rate, profit factor, expectancy and drawdown are after costs; drawdown is at 1% risk per trade.`, "",
  "## 1. Total (new version)", "", `| | ${HEAD}`, `|---|${SEP}`, `| **Both pairs, January 2023 to now** | ${line(main)}`, `| LONG (BUY) | ${line(main.filter((r) => r.side === "BUY"))}`, `| SHORT (SELL) | ${line(main.filter((r) => r.side === "SELL"))}`, "",
  `Of the ${S.signals} signals: ${S.trades} became trades, ${S.notFilled} orders were never filled, ${S.skipped} were skipped because the pair already had an order or an open trade. An account risking 1% per trade would have ended at ${(S.eq * 100).toFixed(2)}% of its start (previous version: ${(P.eq * 100).toFixed(2)}%). Planned R:R is 1:3; "Average R:R" is the average win divided by the average loss after costs.`, "",
  "## 2. Comparison with the previous version", "", `| Period | Version | ${HEAD}`, `|---|---|${SEP}`, ...both("**January 2023 to now**", () => true), ...both("LONG (BUY)", (r) => r.side === "BUY"), ...both("SHORT (SELL)", (r) => r.side === "SELL"),
  ...COINS.flatMap((c) => both(c, (r) => r.coin === c)), ...YEARS.flatMap((y) => both(y, (r) => r.year === y)), ...both("June + July + November 2026 (the Plan-69 months)", P69), "",
  `The previous version's June / July / November 2026 row is the Plan-69 result recomputed here (Plan-69 reported 86 signals, 51 trades, 17 TP, 34 SL, +14.14R after costs). The signals are the same 86. One trade differs: the NEAR SELL of 8 November 2026 12:45, a TP in Plan-69, is skipped here because a NEAR trade opened on 29 October was still open until 8 November 16:52; Plan-69 started every month with no open trade.`, "",
  "What the new rule changed, signal by signal:", "", `| Group | Result taken from | ${HEAD}`, `|---|---|${SEP}`,
  `| Previous-version signals the new rule keeps | previous run | ${line(prev.filter((r) => inOB.has(key(r))))}`,
  `| Previous-version signals the new rule removes | previous run | ${line(prev.filter((r) => !inOB.has(key(r))))}`,
  `| Signals only the new rule gives | new run | ${line(main.filter((r) => !inPrev.has(key(r))))}`, "",
  `"Signals only the new rule gives": the sweep candle was in a 4H order block, but the previous version saw no 4H zone tap in the 32 candles before the CISD candle (the previous version asked for a strong breaking candle and only the latest 4H swing for its order blocks, and looked at the last 32 candles instead of the sweep candle).`, "",
  "## 3. By pair (new version)", "", `| Pair | ${HEAD}`, `|---|${SEP}`, ...COINS.map((c) => `| ${c} | ${line(main.filter((r) => r.coin === c))}`), "",
  "## 4. By year (new version)", "", `| Year | ${HEAD}`, `|---|${SEP}`, ...YEARS.map((y) => `| ${y} | ${line(main.filter((r) => r.year === y))}`), "",
  "## 5. By month (new version)", "", `| Month | ${HEAD}`, `|---|${SEP}`, ...MONTHS.map((m) => `| ${m.name} | ${line(main.filter((r) => r.month === m.name))}`), "",
  `Months with a positive result after costs: ${MONTHS.filter((m) => st(main.filter((r) => r.month === m.name)).total > 0).length} of ${MONTHS.length}; negative: ${MONTHS.filter((m) => st(main.filter((r) => r.month === m.name)).total < 0).length}; no closed trade: ${MONTHS.filter((m) => !main.some((r) => r.month === m.name && closed(r))).length}. A trade is counted in the month of its signal.`, "",
  "## 6. By pair and month (new version)", "", `| Pair | Month | ${HEAD}`, `|---|---|${SEP}`, ...COINS.flatMap((c) => MONTHS.map((m) => `| ${c} | ${m.name} | ${line(main.filter((r) => r.coin === c && r.month === m.name))}`)), "",
  "## 7. Signals that did not become a trade (new version)", "", "| Reason | Signals |", "|---|---|", ...(cnt(main.filter((r) => !closed(r) && r.out?.status !== "OPEN").map((r) => r.out?.reason ?? r.note)).map(([k, v]) => `| ${k} | ${v} |`)), "",
  "## 8. Confirmation tags (preferred, not required; new version)", "", `| Tag | ${HEAD}`, `|---|${SEP}`,
  ...([["Volume expansion: yes", (r: Row) => r.vol], ["Volume expansion: no", (r: Row) => !r.vol], ["FVG: yes", (r: Row) => r.fvg], ["FVG: no", (r: Row) => !r.fvg], ["Volume and FVG: both yes", (r: Row) => r.vol && r.fvg], ["Sweep candle closed back inside within 3 candles: yes", (r: Row) => r.closeBack], ["Sweep closed back inside: no (origin break only)", (r: Row) => !r.closeBack]] as const).map(([n, f]) => `| ${n} | ${line(main.filter(f))}`), "",
  "## 9. Rejected CISD signals (new version)", "",
  `CISD candles found from January 2023: ${funnel.cisd}. Outside 07:00-20:00 UTC: ${funnel.outside}. Inside the session: ${funnel.cisd - funnel.outside}, of which ${main.length} passed and ${rejected.length} were rejected:`, "",
  "| Reason | Rejected CISD |", "|---|---|", ...cnt(rejected.map((r) => r.reason)).map(([k, v]) => `| ${k} | ${v} |`), `| (tag only) no FVG among the rejected | ${rejected.filter((r) => !r.fvg).length} |`, `| (tag only) no FVG among the ${main.length} signals | ${main.filter((r) => !r.fvg).length} |`, "",
  `"No sweep" = the leg did not take equal highs / lows, so there is no sweep candle to test against an order block. "Not in a 4H order block" = there was a sweep, but its candle did not touch a valid block of the right side; ${rejected.filter((r) => r.reason === "not in a 4H order block" && r.tap).length} of these had passed the previous version's 4H tap. 4H order blocks formed in the period: ${funnel.blocks}. Every rejected CISD is listed with its reason in plan70-rejected-cisd.csv.`, "",
  "## 10. The 5 worst losing trades (new version)", ""];
const worst = main.filter((r) => closed(r) && r.out!.rNet <= 0).sort((x, y) => x.out!.rNet - y.out!.rNet || x.sigT - y.sigT).slice(0, 5);
md.push(worst.length ? ["| ID | Pair | Side | Entry time (UTC) | Entry | Stop loss | Exit | Exit time (UTC) | Result after costs | Exit reason |", "|---|---|---|---|---|---|---|---|---|---|", ...worst.map((r) => `| ${r.id} | ${r.coin} | ${r.side} | ${ts(r.out!.fillT)} | ${r.o!.entry} | ${r.o!.sl} | ${r.out!.exit} | ${ts(r.out!.endT)} | ${sg(r.out!.rNet)} | ${r.out!.reason} |`)].join("\n") : "No losing trades.", "",
  "Every loss is one full stop (−1R before costs); the ones above cost the most because the stop was closest to the entry, so fees and slippage are a larger part of the risk.", "",
  "## 11. Variants the PDF asks to test separately", "", `| Variant | Version | ${HEAD}`, `|---|---|${SEP}`, ...VARS.flatMap((v) => VERS.map((ver) => `| ${v === "MAIN" ? "Main: zone entry, TP 3R" : v} | ${ver === "OB" ? "New" : "Previous"} | ${line(rows.filter((r) => r.v === v && r.ver === ver))}`)), "",
  `"50% off at 1.5R": half the position closes at 1.5R, the rest runs to 3R with the stop unchanged (a trade that took the half and was then stopped counts as a small win). "TP next liquidity": target = nearest untouched 15M swing on the other side, used only when it is 2R or more away. "FVG entry": limit at the first edge of the FVG instead of the origin zone, TP 3R; signals without an FVG have no order.`, "",
  "## 12. First 70% of the period against the last 30%", "", `| Part | Version | ${HEAD}`, `|---|---|${SEP}`, ...both(`First 70% (to ${ts(split)} UTC)`, (r) => r.sigT < split), ...both("Last 30%", (r) => r.sigT >= split), "",
  "No rule was tuned on either part; the split only shows whether the result holds in both. Your Plan-66 rule calls a strategy profitable only with 100 or more trades in the later part and a profit factor of 1.3 or more there.", "",
  "## 13. Rules used, and every point the PDF leaves open", "",
  "From the PDF, used as written: swing = 2 candles each side, known after the right 2 close; equal highs / lows within 0.25 x ATR(14); strong candle = body at least 60% of range; volume expansion = 1.5 x the 20-candle average; 4H order block = the last opposite candle before a move that closes beyond a 4H swing, zone = high to low of that candle, usable after the structure-breaking candle closes, invalid once a 4H candle closes beyond its far side; MANDATORY: the 15M sweep candle trades inside or into such a block; CISD = strong candle that CLOSES beyond the origin open; limit entry, never at market; stop = sweep extreme + 0.1 x ATR; TP 3R; one trade per pair; entries 07:00-20:00 UTC; cancel after 20 candles, target first, close beyond the far side, sweep extreme broken; maker 0.02%, taker 0.05%, slippage 0.02% on stop exits; SL and TP together = SL; no TP on the entry candle; 30 earlier days loaded.", "",
  "Open points, fixed before any result was seen:", "",
  "- Period: your instruction (January 2023 to now) replaces the PDF's June / July / November. Each calendar month is detected with exactly 30 earlier days loaded, as in Plan-69, so a 4H order block older than 30 days before the month is not used.",
  "- 4H order block: any confirmed 4H swing (2 candles each side) counts; the block is the nearest opposite-colour 4H candle before the candle that closes beyond the swing. The breaking candle needs no minimum body (the PDF asks for none).",
  "- \"Valid\" = the block was already known when the sweep candle opened, and no 4H candle has closed beyond its far side by the time the signal is given. \"Inside or into\" = the sweep candle's high-low range overlaps the block; touching the edge counts.",
  "- Sweep candle = the first 15M candle of the delivery leg that trades beyond the equal highs / lows.",
  `- Equal highs / lows: any two confirmed 15M swings in the previous ${R.eqLookback} candles (24 hours), untouched since. The PDF accepts "closes back inside within 3 candles OR the reversal breaks the origin"; the CISD is that origin break, so the close-back is a tag, not required.`,
  "- Delivery leg = the unbroken run of same-colour candles that made the sweep (if the sweeping candle is the opposite colour, the run that ended just before it). Origin zone = open to wick of its first candle. A swept leg waits for its CISD until a newer sweep in the same direction replaces it.",
  "- The first close beyond the origin open must itself be the strong candle; if it is weak, the setup is dropped.",
  "- Entry edge: the near edge of the origin zone (the wick end). If the CISD candle closed inside the zone, the body end (origin open) is used, so the order is never at market.",
  "- The limit order is placed at the close of the CISD candle and fills on a touch. A touch outside 07:00-20:00 UTC cancels the order. A waiting order counts as the pair's one trade, and an open trade carries over into the next month.",
  "- Entries and exits are followed on 1m candles, so \"same candle\" means the same minute: stop first, and no TP in the entry minute.",
  "- Prices are rounded to today's exchange price step for the whole period.",
  "- \"Skip ranges with no clear swings\" has no number in the PDF; it is covered only by the need for two confirmed equal swings.",
  "- Win = positive result after costs. Drawdown compounds 1% risk per trade in order of exit time. Funding payments are not included.", "",
  "## 14. Checks", "",
  "Every order in every variant of both versions was recalculated by a separate program straight from the 1m candles (fill, cancel, exit, result after costs). The 4H order block rule is covered by unit tests on hand-made candles, and the signal detection by the Plan-69 unit tests; neither was re-derived by a second program.", "",
  "Files: plan70-signals.csv (every signal of the new version and its result), plan70-previous-version-signals.csv, plan70-trades-all-variants.csv (both versions), plan70-rejected-cisd.csv.", "");
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/plan70-report.md`, md.join("\n"));
const yn = (b: boolean) => (b ? "yes" : "no"), num = (x: number | undefined) => (x === undefined || !Number.isFinite(x) ? "" : String(x));
const res = (r: Row) => (r.out ? r.out.status : r.note.split(":")[0]), note = (r: Row) => (r.out ? r.out.reason : r.note.split(": ")[1]);
const cols = (r: Row) => [r.id, r.coin, r.month, r.side, ts(r.sigT), ts(r.originT), ts(r.sweepT), num(r.sweepLevel), yn(r.closeBack), r.ob || "none", r.tap || "none", r.zoneLo, r.zoneHi, yn(r.vol), yn(r.fvg), num(r.o?.entry), num(r.o?.sl), num(r.o?.tp), num(r.o?.tp1), res(r), note(r), ts(r.out?.fillT ?? 0), ts(r.out?.endT ?? 0), num(r.out && closed(r) ? r.out.exit : NaN), closed(r) ? r.out!.r.toFixed(3) : "", closed(r) ? r.out!.rNet.toFixed(3) : ""];
const H = "id,pair,month,side,signal time (UTC),origin candle (UTC),sweep candle (UTC),swept level,sweep closed back inside,4H order block at the sweep candle,previous version 4H tap,origin zone low,origin zone high,volume expansion,FVG,entry,stop loss,take profit,half exit at,result,note,entry filled (UTC),closed (UTC),exit price,R,R after costs";
writeFileSync(`${OUT}/plan70-signals.csv`, [H, ...main.map((r) => cols(r).join(","))].join("\n") + "\n");
writeFileSync(`${OUT}/plan70-previous-version-signals.csv`, [H, ...prev.map((r) => cols(r).join(","))].join("\n") + "\n");
writeFileSync(`${OUT}/plan70-trades-all-variants.csv`, ["version,variant,order time (UTC),far side,sweep extreme," + H, ...rows.filter((r) => r.o).sort((x, y) => VERS.indexOf(x.ver) - VERS.indexOf(y.ver) || VARS.indexOf(x.v) - VARS.indexOf(y.v) || byTime(x, y)).map((r) => [r.ver === "OB" ? "new" : "previous", r.v, ts(r.o!.startT), r.o!.far, r.o!.extreme, ...cols(r)].join(","))].join("\n") + "\n");
writeFileSync(`${OUT}/plan70-rejected-cisd.csv`, ["pair,month,side,CISD candle close (UTC),origin candle (UTC),sweep candle (UTC),reason,sweep,passed the previous version,previous version 4H tap,FVG (tag),volume expansion (tag)", ...rejected.sort((x, y) => x.sigT - y.sigT).map((r) => [r.coin, r.month, r.side, ts(r.sigT), ts(r.originT), ts(r.sweepT), r.reason, yn(r.sweep), yn(r.sweep && !!r.tap), r.tap || "none", yn(r.fvg), yn(r.vol)].join(","))].join("\n") + "\n");
writeFileSync(`${import.meta.dir}/data-audit.json`, JSON.stringify(audit, null, 1));
const out = md.join("\n"); console.log(out.split("## 5.")[0]); console.log("## 7." + out.split("## 7.")[1].split("## 13.")[0]);
