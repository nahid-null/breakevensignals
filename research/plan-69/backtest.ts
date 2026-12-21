// Plan-69 backtest: bun backtest.ts <data dir>. Each month is run on its own with exactly 30 earlier days loaded (PDF section 6); every order is followed on 1m candles.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { detect, follow, inSession, R, M15, D1, type C, type Sig, type Order, type Outcome } from "./engine";
const dir = process.argv[2] ?? "/tmp/plan69/data", OUT = `${import.meta.dir}/results`;
const audit = JSON.parse(readFileSync(`${dir}/data-audit.json`, "utf8"));
const load = (f: string): C[] => readFileSync(`${dir}/${f}.csv`, "utf8").trim().split("\n").map((r) => { const a = r.split(","); return { t: +a[0], o: +a[1], h: +a[2], l: +a[3], c: +a[4], v: +a[5] }; });
const COINS = ["NEARUSDT", "LINKUSDT"];
const MONTHS = [["June", Date.UTC(2026, 5, 1), Date.UTC(2026, 6, 1)], ["July", Date.UTC(2026, 6, 1), Date.UTC(2026, 7, 1)], ["November", Date.UTC(2026, 10, 1), Date.UTC(2026, 11, 1)]] as const;
const VARS = ["MAIN", "TP 2R", "TP next liquidity", "50% off at 1.5R", "FVG entry"] as const;
type Var = (typeof VARS)[number];
const ts = (t: number) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "");
const sg = (x: number) => (Number.isFinite(x) ? (x >= 0 ? "+" : "") + x.toFixed(2) + "R" : "n/a");
const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : "n/a");

/** Price levels of one variant, rounded to the exchange price step (stop away from entry, target towards entry). null = this variant has no order for the signal. */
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
type Row = Sig & { id: string; coin: string; month: string; v: Var; o: Order | null; out: Outcome | null; note: string };
type Rej = Sig & { coin: string; month: string; reason: string };
const rows: Row[] = [], rejected: Rej[] = [];
const funnel = { cisd: 0, outside: 0, weak: 0 };
for (const coin of COINS) {
  const c15 = load(`${coin}-15m`), h4 = load(`${coin}-4h`), m1 = load(`${coin}-1m`), tick = +audit.tick[coin];
  for (const [month, a, b] of MONTHS) {
    const from = a - 30 * D1, d = detect(c15.filter((x) => x.t >= from), h4.filter((x) => x.t >= from));
    const inMonth = d.sigs.filter((s) => s.sigT >= a && s.sigT < b);
    funnel.cisd += inMonth.length; funnel.weak += d.weak;
    const sess = inMonth.filter((s) => inSession(s.sigT)); funnel.outside += inMonth.length - sess.length;
    for (const s of sess) if (!s.sweep || !s.tap) rejected.push({ ...s, coin, month, reason: [!s.tap && "no HTF tap", !s.sweep && "no sweep"].filter(Boolean).join(" + ") });
    const good = sess.filter((s) => s.sweep && s.tap);
    for (const v of VARS) {
      let busy = 0; // one open trade (or waiting order) per pair
      for (const s of good) {
        const row: Row = { ...s, id: "", coin, month, v, o: null, out: null, note: "" };
        rows.push(row);
        const o = order(s, v, tick);
        if (typeof o === "string") { row.note = `NO ORDER: ${o}`; continue; }
        if (o.startT < busy) { row.note = "SKIPPED: pair already has an order or open trade"; continue; }
        row.o = o; row.out = follow(o, m1);
        busy = row.out.status === "OPEN" || row.out.status === "PENDING" ? Infinity : row.out.endT;
      }
    }
  }
}
const main = rows.filter((r) => r.v === "MAIN").sort((x, y) => x.sigT - y.sigT || x.coin.localeCompare(y.coin));
main.forEach((r, i) => (r.id = `CISD69-${String(i + 1).padStart(3, "0")}`));
for (const r of rows) r.id = main.find((m) => m.coin === r.coin && m.sigT === r.sigT && m.side === r.side)!.id;

const closed = (r: Row) => !!r.out && ["TP HIT", "SL HIT", "PARTIAL TP + SL"].includes(r.out.status);
function st(x: Row[]) {
  const cl = x.filter(closed).sort((p, q) => p.out!.endT - q.out!.endT), n = cl.length, net = (r: Row) => r.out!.rNet, sum = (y: Row[]) => y.reduce((s, r) => s + net(r), 0);
  const w = cl.filter((r) => net(r) > 0), l = cl.filter((r) => net(r) <= 0);
  let eq = 1, peak = 1, dd = 0; for (const r of cl) { eq *= 1 + R.risk * net(r); peak = Math.max(peak, eq); dd = Math.max(dd, (peak - eq) / peak); }
  const open = x.filter((r) => r.out?.status === "OPEN").length;
  return { signals: x.length, trades: n + open, tp: cl.filter((r) => r.out!.status === "TP HIT").length, sl: cl.filter((r) => r.out!.status === "SL HIT").length, part: cl.filter((r) => r.out!.status === "PARTIAL TP + SL").length,
    open, notFilled: x.filter((r) => r.out?.status === "NOT FILLED" || r.out?.status === "PENDING").length, skipped: x.filter((r) => !r.out).length,
    wins: w.length, losses: l.length, wr: n ? ((100 * w.length) / n).toFixed(1) + "%" : "n/a", pf: l.length && w.length ? sum(w) / -sum(l) : NaN, exp: n ? sum(cl) / n : NaN, total: sum(cl), gross: cl.reduce((s, r) => s + r.out!.r, 0),
    dd: dd * 100, rr: w.length && l.length ? sum(w) / w.length / (-sum(l) / l.length) : NaN };
}
const HEAD = "Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |", SEP = "---|---|---|---|---|---|---|---|---|---|---|---|";
const line = (x: Row[]) => { const s = st(x); return `${s.signals} | ${s.trades} | ${s.tp} | ${s.sl} | ${s.open} | ${s.wr} | ${f2(s.pf)} | ${sg(s.exp)} | ${sg(s.gross)} | ${sg(s.total)} | ${s.dd.toFixed(2)}% | ${Number.isFinite(s.rr) ? "1:" + s.rr.toFixed(2) : "n/a"} |`; };
const S = st(main), cnt = (xs: string[]) => { const m: Record<string, number> = {}; for (const x of xs) m[x] = (m[x] ?? 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]); };
const md: string[] = [`# Plan-69 — CISD Strategy (15M entry, 4H filter): signal backtest, NEARUSDT and LINKUSDT, June / July / November 2026`, "",
  `Data: ${audit.source}; 15m and 4h candles, 1m candles for entries and exits, to ${ts(audit.dataEnd)} UTC. Each month was run on its own with exactly 30 earlier days loaded. Backtest only: nothing was traded or sent, and no result is invented.`, "",
  `A signal = a CISD candle that passed entry rules 1 to 3 (HTF tap, liquidity sweep, strong close beyond the origin) inside 07:00-20:00 UTC: the moment a limit order would be placed. A trade = a signal whose limit order was filled.`, "",
  "## 1. Total", "", `| | ${HEAD}`, `|---|${SEP}`, `| **Both pairs, 3 months** | ${line(main)}`, `| LONG (BUY) | ${line(main.filter((r) => r.side === "BUY"))}`, `| SHORT (SELL) | ${line(main.filter((r) => r.side === "SELL"))}`, "",
  `Of the ${S.signals} signals: ${S.trades} became trades, ${S.notFilled} orders were never filled, ${S.skipped} were skipped because the pair already had an order or an open trade. Win rate, profit factor, expectancy and drawdown are after costs; drawdown is at 1% risk per trade. Planned R:R is 1:3; "Average R:R" is the average win divided by the average loss after costs.`, "",
  "## 2. By pair", "", `| Pair | ${HEAD}`, `|---|${SEP}`, ...COINS.map((c) => `| ${c} | ${line(main.filter((r) => r.coin === c))}`), "",
  "## 3. By month", "", `| Month | ${HEAD}`, `|---|${SEP}`, ...MONTHS.map((m) => `| ${m[0]} | ${line(main.filter((r) => r.month === m[0]))}`), "",
  "## 4. By pair and month", "", `| Pair | Month | ${HEAD}`, `|---|---|${SEP}`, ...COINS.flatMap((c) => MONTHS.map((m) => `| ${c} | ${m[0]} | ${line(main.filter((r) => r.coin === c && r.month === m[0]))}`)), "",
  "## 5. Signals that did not become a trade", "", "| Reason | Signals |", "|---|---|", ...(cnt(main.filter((r) => !closed(r) && r.out?.status !== "OPEN").map((r) => r.out?.reason ?? r.note)).map(([k, v]) => `| ${k} | ${v} |`)), "",
  "## 6. Confirmation tags (preferred, not required)", "", `| Tag | ${HEAD}`, `|---|${SEP}`,
  ...([["Volume expansion: yes", (r: Row) => r.vol], ["Volume expansion: no", (r: Row) => !r.vol], ["FVG: yes", (r: Row) => r.fvg], ["FVG: no", (r: Row) => !r.fvg], ["Volume and FVG: both yes", (r: Row) => r.vol && r.fvg], ["Sweep candle closed back inside within 3 candles: yes", (r: Row) => r.closeBack], ["Sweep closed back inside: no (origin break only)", (r: Row) => !r.closeBack]] as const).map(([n, f]) => `| ${n} | ${line(main.filter(f))}`), "",
  "## 7. Rejected CISD signals", "",
  `CISD candles found in the three months: ${funnel.cisd}. Outside 07:00-20:00 UTC: ${funnel.outside}. Inside the session: ${funnel.cisd - funnel.outside}, of which ${main.length} passed and ${rejected.length} were rejected:`, "",
  "| Reason | Rejected CISD |", "|---|---|", ...cnt(rejected.map((r) => r.reason)).map(([k, v]) => `| ${k} | ${v} |`), `| (tag only) no FVG among the rejected | ${rejected.filter((r) => !r.fvg).length} |`, `| (tag only) no FVG among the ${main.length} signals | ${main.filter((r) => !r.fvg).length} |`, "",
  `Every rejected CISD is listed with its reason in plan69-rejected-cisd.csv. Also seen, in the loaded candles (each month with its 30 earlier days): ${funnel.weak} first closes beyond a swept leg's origin that were not strong candles (body under 60%); these are not CISD candles.`, "",
  "## 8. The 5 worst losing trades", ""];
const worst = main.filter((r) => closed(r) && r.out!.rNet <= 0).sort((x, y) => x.out!.rNet - y.out!.rNet || x.sigT - y.sigT).slice(0, 5);
md.push(worst.length ? ["| ID | Pair | Side | Entry time (UTC) | Entry | Stop loss | Exit | Exit time (UTC) | Result after costs | Exit reason |", "|---|---|---|---|---|---|---|---|---|---|", ...worst.map((r) => `| ${r.id} | ${r.coin} | ${r.side} | ${ts(r.out!.fillT)} | ${r.o!.entry} | ${r.o!.sl} | ${r.out!.exit} | ${ts(r.out!.endT)} | ${sg(r.out!.rNet)} | ${r.out!.reason} |`)].join("\n") : "No losing trades.", "",
  "Every loss is one full stop (−1R before costs); the ones above cost the most because the stop was closest to the entry, so fees and slippage are a larger part of the risk.", "",
  "## 9. Variants the PDF asks to test separately", "", `| Variant | ${HEAD}`, `|---|${SEP}`, ...VARS.map((v) => `| ${v === "MAIN" ? "Main: zone entry, TP 3R" : v} | ${line(rows.filter((r) => r.v === v))}`), "",
  `"50% off at 1.5R": half the position closes at 1.5R, the rest runs to 3R with the stop unchanged (${st(rows.filter((r) => r.v === "50% off at 1.5R")).part} trades took the half and were then stopped; they count as small wins). "TP next liquidity": target = nearest untouched 15M swing on the other side, used only when it is 2R or more away. "FVG entry": limit at the first edge of the FVG instead of the origin zone, TP 3R; signals without an FVG have no order.`, "",
  "## 10. Rules used, and every point the PDF leaves open", "",
  "From the PDF, used as written: swing = 2 candles each side, known after the right 2 close; equal highs / lows within 0.25 x ATR(14); strong candle = body at least 60% of range; volume expansion = 1.5 x the 20-candle average; HTF tap valid 32 candles of 15M; CISD = strong candle that CLOSES beyond the origin open; limit entry, never at market; stop = sweep extreme + 0.1 x ATR; TP 3R; one trade per pair; entries 07:00-20:00 UTC; cancel after 20 candles, target first, close beyond the far side, sweep extreme broken; maker 0.02%, taker 0.05%, slippage 0.02% on stop exits; SL and TP together = SL; no TP on the entry candle; 30 earlier days per month.", "",
  "Open points, fixed before any result was seen:", "",
  "- 4H was available, so the filter is 4H only (Daily / Weekly levels are the PDF's fallback and were not needed). 4H zones: FVG; order block / supply-demand = last opposite candle before a strong 4H candle that closes beyond the latest 4H swing; swing level = body edge to wick of a 4H swing candle. A zone is unbroken until a 4H candle closes through it.",
  "- Tap = a 15M candle trading into such a zone within the 32 candles up to the CISD candle, the zone being already known then and still unbroken at the signal.",
  `- Equal highs / lows: any two confirmed 15M swings in the previous ${R.eqLookback} candles (24 hours), untouched since. Sweep = a candle trades beyond them. The PDF accepts "closes back inside within 3 candles OR the reversal breaks the origin"; the CISD is that origin break, so the close-back is recorded as a tag, not required.`,
  "- Delivery leg = the unbroken run of same-colour candles that made the sweep (if the sweeping candle is the opposite colour, the run that ended just before it). Origin zone = open to wick of its first candle. A swept leg waits for its CISD until a newer sweep in the same direction replaces it (the PDF gives no time limit).",
  "- The first close beyond the origin open must itself be the strong candle; if it is weak, the setup is dropped.",
  "- Entry edge: the near edge of the origin zone (the wick end). If the CISD candle closed inside the zone, the body end (origin open) is used, so the order is never at market.",
  "- The limit order is placed at the close of the CISD candle and fills on a touch. A touch outside 07:00-20:00 UTC cancels the order. A waiting order counts as the pair's one trade.",
  "- Entries and exits are followed on 1m candles, so \"same candle\" means the same minute: stop first, and no TP in the entry minute.",
  "- \"Skip ranges with no clear swings\" has no number in the PDF; it is covered only by the need for two confirmed equal swings.",
  "- Win = positive result after costs. Drawdown compounds 1% risk per trade in order of exit time.", "",
  "## 11. Checks", "",
  "Every order in every variant was recalculated by a separate program straight from the 1m candles (fill, cancel, exit, result after costs). The signal detection itself is covered by unit tests on hand-made candles, not by a second program.", "",
  "Files: plan69-signals.csv (every signal and its result), plan69-trades-all-variants.csv, plan69-rejected-cisd.csv.", "");
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/plan69-report.md`, md.join("\n"));
const yn = (b: boolean) => (b ? "yes" : "no"), num = (x: number | undefined) => (x === undefined || !Number.isFinite(x) ? "" : String(x));
const res = (r: Row) => (r.out ? r.out.status : r.note.split(":")[0]), note = (r: Row) => (r.out ? r.out.reason : r.note.split(": ")[1]);
const cols = (r: Row) => [r.id, r.coin, r.month, r.side, ts(r.sigT), ts(r.originT), ts(r.sweepT), num(r.sweepLevel), yn(r.closeBack), r.tap, r.zoneLo, r.zoneHi, yn(r.vol), yn(r.fvg), num(r.o?.entry), num(r.o?.sl), num(r.o?.tp), num(r.o?.tp1), res(r), note(r), ts(r.out?.fillT ?? 0), ts(r.out?.endT ?? 0), num(r.out && closed(r) ? r.out.exit : NaN), closed(r) ? r.out!.r.toFixed(3) : "", closed(r) ? r.out!.rNet.toFixed(3) : ""];
const H = "id,pair,month,side,signal time (UTC),origin candle (UTC),sweep candle (UTC),swept level,sweep closed back inside,HTF tap,origin zone low,origin zone high,volume expansion,FVG,entry,stop loss,take profit,half exit at,result,note,entry filled (UTC),closed (UTC),exit price,R,R after costs";
writeFileSync(`${OUT}/plan69-signals.csv`, [H, ...main.map((r) => cols(r).join(","))].join("\n") + "\n");
writeFileSync(`${OUT}/plan69-trades-all-variants.csv`, ["variant,order time (UTC),far side,sweep extreme," + H, ...rows.filter((r) => r.o).sort((x, y) => VARS.indexOf(x.v) - VARS.indexOf(y.v) || x.sigT - y.sigT).map((r) => [r.v, ts(r.o!.startT), r.o!.far, r.o!.extreme, ...cols(r)].join(","))].join("\n") + "\n");
writeFileSync(`${OUT}/plan69-rejected-cisd.csv`, ["pair,month,side,CISD candle close (UTC),origin candle (UTC),reason,HTF tap,sweep,FVG (tag),volume expansion (tag)", ...rejected.sort((x, y) => x.sigT - y.sigT).map((r) => [r.coin, r.month, r.side, ts(r.sigT), ts(r.originT), r.reason, r.tap || "none", yn(r.sweep), yn(r.fvg), yn(r.vol)].join(","))].join("\n") + "\n");
writeFileSync(`${import.meta.dir}/data-audit.json`, JSON.stringify(audit, null, 1));
console.log(md.join("\n").split("## 10.")[0]);
