// Plan-41 — OFFLINE RESEARCH ONLY. Shared $10 account, 1x exposure, 10% maximum planned loss per trade, Binance fees, slippage and funding.
// Reads the per-coin decision records written by run-coin.ts, replays them in time order on one shared balance and writes the report.
import { mkdirSync } from "node:fs";
const ROOT = "/tmp/plan41", OUT = `${ROOT}/out`, REP = `${ROOT}/reports`; mkdirSync(REP, { recursive: true });
const SYMS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"], START = Date.parse("2026-06-01T00:00:00Z"), END = Date.parse("2026-07-01T00:00:00Z");
const START_BAL = 10, RISK = 0.1, FEE = 0.0005, SLOTS = 10;
// Binance USD-M filters (exchangeInfo read on 15 Dec 2026)
const FILTER: Record<string, { step: number; minQty: number; minNotional: number }> = { NEARUSDT: { step: 1, minQty: 1, minNotional: 5 }, LINKUSDT: { step: 0.01, minQty: 0.01, minNotional: 20 }, PENGUUSDT: { step: 1, minQty: 1, minNotional: 5 } };
const iso = (t: number) => new Date(t).toISOString().slice(0, 19).replace("T", " "), day = (t: number) => new Date(t).toISOString().slice(0, 10);
const f = (x: number) => (x >= 100 ? x.toFixed(2) : x >= 1 ? x.toFixed(4) : x.toFixed(6)), usd = (x: number) => (x < 0 ? "-$" : "$") + Math.abs(x).toFixed(4), pct = (x: number) => (x * 100).toFixed(2) + "%";
const q = (s: unknown) => `"${String(s).replace(/"/g, '""')}"`;

const coins: Record<string, any> = {}; for (const s of SYMS) coins[s] = await Bun.file(`${OUT}/${s}.json`).json();
const funding: Record<string, { t: number; rate: number; mark: number }[]> = {};
const ff = Bun.file(`${ROOT}/funding.json`);
if (await ff.exists()) Object.assign(funding, await ff.json());
else { for (const s of SYMS) { const r = await (await fetch(`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${s}&startTime=${START}&endTime=${END}&limit=1000`)).json(); funding[s] = r.map((x: any) => ({ t: x.fundingTime, rate: +x.fundingRate, mark: +x.markPrice })); } await Bun.write(ff, JSON.stringify(funding)); }

type Ev = { t: number; o: number; kind: "entry" | "fill" | "fund"; idea?: any; fi?: number; sym?: string; rate?: number; mark?: number };
const evs: Ev[] = [];
const ideas: any[] = SYMS.flatMap((s) => coins[s].ideas);
for (const i of ideas) { evs.push({ t: i.entryT, o: 1, kind: "entry", idea: i }); i.fills.forEach((_: any, k: number) => evs.push({ t: i.fills[k].t, o: 0, kind: "fill", idea: i, fi: k })); }
for (const s of SYMS) for (const x of funding[s]) evs.push({ t: x.t, o: 2, kind: "fund", sym: s, rate: x.rate, mark: x.mark });
evs.sort((a, b) => a.t - b.t || a.o - b.o);

let bal = START_BAL, peak = START_BAL, maxDD = 0, maxOpen = 0, fees = 0, slip = 0, fund = 0, low = START_BAL;
const open = new Map<string, any>(), trades: any[] = [], dayPnl = new Map<string, { n: number; w: number; l: number; pnl: number; bal: number }>();
const D = (t: number) => { const k = day(t); let e = dayPnl.get(k); if (!e) dayPnl.set(k, (e = { n: 0, w: 0, l: 0, pnl: 0, bal: 0 })); return e; };
const move = (t: number, x: number) => { bal += x; D(t).pnl += x; if (bal > peak) peak = bal; if (bal < low) low = bal; maxDD = Math.max(maxDD, (peak - bal) / peak); };
for (const e of evs) {
  if (e.kind === "entry") {
    const i = e.idea, F = FILTER[i.sym], R0 = Math.abs(i.entry - i.stop0);
    const committed = [...open.values()].reduce((a, x) => a + x.rem * x.idea.entry, 0), free = bal - committed, riskAmt = RISK * bal;
    const want = riskAmt / R0, cap = free / (1 + 2 * FEE) / i.entry, qty = Math.floor(Math.min(want, cap) / F.step + 1e-9) * F.step;
    i.acct = { balBefore: bal, free, wantNotional: want * i.entry };
    if (open.size >= SLOTS) { i.acct.status = "REJECTED"; i.acct.why = "all 10 slots in use"; continue; }
    if (qty < F.minQty || qty * i.entry < F.minNotional) {
      i.acct.status = "REJECTED";
      i.acct.why = bal < F.minNotional ? `account balance ${usd(bal)} is below Binance's minimum order of $${F.minNotional} for ${i.sym} — impossible at 1x` : `free balance ${usd(free)} (the rest is tied up in open positions at 1x) is below Binance's minimum order of $${F.minNotional}`;
      continue;
    }
    const fee = qty * i.entry * FEE, sl = qty * Math.abs(i.entry - i.entryRef); fees += fee; slip += sl; move(e.t, -fee);
    const tr = { idea: i, qty, rem: qty, fee, slip: sl, fund: 0, gross: 0, exits: [] as any[], balBefore: i.acct.balBefore, notional: qty * i.entry, plannedRisk: qty * R0, capped: want > cap };
    i.acct.status = "EXECUTED"; open.set(i.id, tr); maxOpen = Math.max(maxOpen, open.size);
  } else if (e.kind === "fill") {
    const tr = open.get(e.idea.id); if (!tr) continue;
    const i = e.idea, fl = i.fills[e.fi!], last = e.fi === i.fills.length - 1, F = FILTER[i.sym], s = i.dir === "LONG" ? 1 : -1;
    const fq = last ? tr.rem : Math.min(tr.rem, Math.floor((tr.qty * fl.frac) / F.step + 1e-9) * F.step);
    if (fq <= 0) { tr.exits.push({ ...fl, qty: 0, skipped: true }); continue; }
    const pnl = s * (fl.px - i.entry) * fq, fee = fq * fl.px * FEE, sl = fq * Math.abs(fl.px - fl.ref);
    tr.rem -= fq; tr.gross += pnl; tr.fee += fee; tr.slip += sl; fees += fee; slip += sl; move(e.t, pnl - fee);
    tr.exits.push({ ...fl, qty: fq, pnl, fee });
    if (last) { open.delete(i.id); tr.net = tr.gross - tr.fee - tr.fund; tr.balAfter = bal; tr.exitT = e.t; trades.push(tr); const d = D(e.t); d.n++; if (tr.net > 0) d.w++; else d.l++; }
  } else {
    for (const tr of open.values()) if (tr.idea.sym === e.sym) { const s = tr.idea.dir === "LONG" ? 1 : -1, c = s * e.rate! * e.mark! * tr.rem; tr.fund += c; fund += c; move(e.t, -c); }
  }
}
trades.forEach((t, k) => (t.no = k + 1));
const wins = trades.filter((t) => t.net > 0), losses = trades.filter((t) => t.net <= 0), sum = (a: any[], g: (x: any) => number) => a.reduce((x, y) => x + g(y), 0);
const stat = (ts: any[]) => { const w = ts.filter((t) => t.net > 0), l = ts.filter((t) => t.net <= 0), gw = sum(w, (t) => t.net), gl = -sum(l, (t) => t.net);
  return { trades: ts.length, wins: w.length, losses: l.length, winRate: ts.length ? w.length / ts.length : 0, net: gw - gl, profitFactor: gl > 0 ? gw / gl : null, avgWin: w.length ? gw / w.length : 0, avgLoss: l.length ? -gl / l.length : 0,
    fees: sum(ts, (t) => t.fee), slippage: sum(ts, (t) => t.slip), funding: sum(ts, (t) => t.fund), largestWin: w.length ? Math.max(...w.map((t) => t.net)) : 0, largestLoss: l.length ? Math.min(...l.map((t) => t.net)) : 0,
    avgPlannedRR: ts.length ? sum(ts, (t) => t.idea.rr) / ts.length : 0, avgRealisedR: ts.length ? sum(ts, (t) => t.idea.netR) / ts.length : 0 }; };
const istat = (is: any[]) => { const w = is.filter((i) => i.netR > 0); return { decisions: is.length, wins: w.length, losses: is.length - w.length, winRate: is.length ? w.length / is.length : 0, totalR: sum(is, (i) => i.netR), avgR: is.length ? sum(is, (i) => i.netR) / is.length : 0, sumPct1x: sum(is, (i) => i.netPct),
  long: is.filter((i) => i.dir === "LONG").length, short: is.filter((i) => i.dir === "SHORT").length, executed: is.filter((i) => i.acct.status === "EXECUTED").length, rejected: is.filter((i) => i.acct.status === "REJECTED").length }; };
const all = stat(trades);
const exitTypes: Record<string, number> = {}; for (const i of ideas) for (const x of i.fills) exitTypes[x.type] = (exitTypes[x.type] ?? 0) + 1;
const ntAll = SYMS.flatMap((s) => coins[s].noTrades.map((n: any) => ({ sym: s, ...n })));
const ntReason = (r: string) => (r.startsWith("Evidence") ? "Evidence too thin (score below the bar)" : r.startsWith("No order-flow") ? "Price pattern without order-flow confirmation" : r.startsWith("No room") ? "No room to the next opposing higher-timeframe level" : r.startsWith("Structural stop only") ? "Stop too tight for fees and slippage" : "Stop too far for the reward");
const ntCount: Record<string, number> = {}; for (const n of ntAll) ntCount[ntReason(n.reason)] = (ntCount[ntReason(n.reason)] ?? 0) + 1;
const summary = { startBalance: START_BAL, endBalance: bal, net: bal - START_BAL, returnPct: (bal - START_BAL) / START_BAL, ...all, maxDrawdown: maxDD, lowestBalance: low, maxOpen, totalFees: fees, totalSlippage: slip, totalFunding: fund,
  perCoin: Object.fromEntries(SYMS.map((s) => [s, { account: stat(trades.filter((t) => t.idea.sym === s)), strategy: istat(ideas.filter((i) => i.sym === s)), aggTrades: coins[s].trades, candles5m: coins[s].bars, levelSize: coins[s].bin, evaluations: coins[s].evaluations, noTrades: coins[s].noTrades.length }])),
  strategy: istat(ideas), exitTypes, noTradeReasons: ntCount, noTrades: ntAll.length };
await Bun.write(`${REP}/plan41-summary.json`, JSON.stringify(summary, null, 2));

// ---------- CSV exports ----------
const exitsTxt = (x: any[]) => x.map((e) => `${iso(e.t)} ${e.type} @ ${f(e.px)}${e.qty !== undefined ? ` qty ${e.qty}` : ` ${(e.frac * 100).toFixed(0)}%`}`).join(" ; ");
await Bun.write(`${REP}/plan41-account-trades.csv`, ["trade_no,trade_id,coin,direction,setup,entry_time_utc,entry_price,initial_stop,first_objective,initial_take_profit,planned_rr,qty,notional_usd,leverage,exposure_pct_of_balance,planned_loss_usd,planned_loss_pct_of_balance,balance_before,partial_and_final_exits,final_exit_time_utc,final_exit_price,final_result,fees_usd,slippage_usd,funding_usd,net_pnl_usd,balance_after,entry_reasoning,exit_reasoning",
  ...trades.map((t) => { const i = t.idea, lx = t.exits[t.exits.length - 1]; return [t.no, i.id, i.sym, i.dir, q(i.setup), iso(i.entryT), f(i.entry), f(i.stop0), f(i.tp1), f(i.tp), i.rr.toFixed(2), t.qty, t.notional.toFixed(4), "1x", pct(t.notional / t.balBefore), t.plannedRisk.toFixed(4), pct(t.plannedRisk / t.balBefore), t.balBefore.toFixed(4), q(exitsTxt(t.exits)), iso(lx.t), f(lx.px), q(lx.type), t.fee.toFixed(5), t.slip.toFixed(5), t.fund.toFixed(5), t.net.toFixed(5), t.balAfter.toFixed(4), q(i.evidence.join(" | ")), q(t.exits.map((e: any) => `${e.type}: ${e.reason}`).join(" | "))].join(","); })].join("\n"));
await Bun.write(`${REP}/plan41-all-decisions.csv`, ["trade_id,coin,direction,setup,decision_time_utc,entry_time_utc,entry_price,initial_stop,stop_distance_pct,first_objective,take_profit,take_profit_basis,planned_rr,evidence_score,score_needed,exits,net_result_R,net_result_pct_at_1x,account_status,account_note,higher_timeframe,evidence,exit_reasoning,management_notes",
  ...ideas.sort((a, b) => a.entryT - b.entryT).map((i) => [i.id, i.sym, i.dir, q(i.setup), iso(i.decisionT), iso(i.entryT), f(i.entry), f(i.stop0), pct(i.riskPct), f(i.tp1), f(i.tp), q(i.tpName), i.rr.toFixed(2), i.score, i.need, q(exitsTxt(i.fills)), i.netR.toFixed(3), pct(i.netPct), i.acct.status, q(i.acct.why ?? ""), q(i.regime), q(i.evidence.join(" | ")), q(i.fills.map((e: any) => `${e.type}: ${e.reason}`).join(" | ")), q(i.notes.map((n: any) => `${iso(n.t)} ${n.text}`).join(" | "))].join(","))].join("\n"));
await Bun.write(`${REP}/plan41-no-trade-decisions.csv`, ["time_utc,coin,direction,setup,level,evidence_score,score_needed,reason,higher_timeframe", ...ntAll.sort((a, b) => a.t - b.t).map((n) => [iso(n.t), n.sym, n.s > 0 ? "LONG" : "SHORT", q(n.setup), q(n.level), n.score, n.need, q(n.reason), q(n.regime)].join(","))].join("\n"));
const days: string[] = []; let running = START_BAL; const dayRows: any[] = [];
for (let t = START; t < END; t += 86_400_000) { const k = day(t), e = dayPnl.get(k) ?? { n: 0, w: 0, l: 0, pnl: 0, bal: 0 }; running += e.pnl; dayRows.push({ k, ...e, bal: running }); days.push([k, e.n, e.w, e.l, e.pnl.toFixed(5), running.toFixed(4)].join(",")); }
await Bun.write(`${REP}/plan41-daily.csv`, ["date,trades_closed,winning,losing,realised_pnl_usd,balance_end_of_day", ...days].join("\n"));

// ---------- report ----------
const L: string[] = [], P = (...a: string[]) => L.push(...a, "");
const pf = (x: number | null) => (x === null ? "n/a (no losing trade)" : x.toFixed(2));
P("# Plan-41 — Order-flow / footprint strategy, full June 2026 backtest", "Research only. Nothing here is connected to the live bot, the website, the database or Telegram. Live Trading was not touched.");
P("## 1. Result in one view", `| Item | Value |`, `|---|---:|`, `| Starting balance | ${usd(START_BAL)} |`, `| Ending balance | ${usd(bal)} |`, `| Total net profit / loss | ${usd(bal - START_BAL)} |`, `| Total return | ${pct((bal - START_BAL) / START_BAL)} |`, `| Total trades (account) | ${all.trades} |`, `| Winning trades | ${all.wins} |`, `| Losing trades | ${all.losses} |`, `| Win rate | ${pct(all.winRate)} |`, `| Profit factor | ${pf(all.profitFactor)} |`, `| Average profit per winning trade | ${usd(all.avgWin)} |`, `| Average loss per losing trade | ${usd(all.avgLoss)} |`, `| Total trading fees | ${usd(fees)} |`, `| Total slippage cost | ${usd(slip)} |`, `| Funding paid (+) / received (−) | ${usd(fund)} |`, `| Maximum drawdown | ${pct(maxDD)} (lowest balance ${usd(low)}) |`, `| Largest winning trade | ${usd(all.largestWin)} |`, `| Largest losing trade | ${usd(all.largestLoss)} |`, `| Average planned risk/reward | 1:${all.avgPlannedRR.toFixed(2)} |`, `| Average realised result per trade | ${all.avgRealisedR.toFixed(2)}R |`, `| Maximum simultaneous open positions | ${maxOpen} |`);
const S = summary.strategy;
P("### Every decision the strategy made (independent of the $10 account)", `The strategy opened **${S.decisions}** trade ideas in June (${S.long} long, ${S.short} short): **${S.wins} profitable, ${S.losses} losing (win rate ${pct(S.winRate)})**, total **${S.totalR.toFixed(1)}R** after fees and slippage (average ${S.avgR.toFixed(2)}R per idea). At 1x, the sum of the per-trade results is ${pct(S.sumPct1x)} of position value.`, `The $10 account could take only ${S.executed} of them; ${S.rejected} were rejected by the 1x rule or Binance's minimum order size (section 6).`);
P("## 2. Coin-by-coin results", "| Coin | Strategy decisions | Profitable | Losing | Win rate | Total R | Account trades | Wins | Losses | Account net | Profit factor | Fees | Rejected |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
  ...SYMS.map((s) => { const c = summary.perCoin[s]; return `| ${s} | ${c.strategy.decisions} | ${c.strategy.wins} | ${c.strategy.losses} | ${pct(c.strategy.winRate)} | ${c.strategy.totalR.toFixed(1)}R | ${c.account.trades} | ${c.account.wins} | ${c.account.losses} | ${usd(c.account.net)} | ${c.account.trades ? pf(c.account.profitFactor) : "–"} | ${usd(c.account.fees)} | ${c.strategy.rejected} |`; }));
P("How the strategy's positions ended (all coins, each partial and final exit counted):", "| Exit decision | Count |", "|---|---:|", ...Object.entries(exitTypes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`));
P("## 3. Daily performance (UTC days, trades counted on the day they closed)", "| Date | Trades | Winning | Losing | Realised PnL | Balance |", "|---|---:|---:|---:|---:|---:|", ...dayRows.map((d) => `| ${d.k} | ${d.n} | ${d.w} | ${d.l} | ${usd(d.pnl)} | ${usd(d.bal)} |`));
P("## 4. How the strategy decides (written for this study, no indicator or Pine script)",
  "All readings are calculated from Binance USDT-M futures trade-by-trade history (every aggregated trade with its price, size and whether the buyer or the seller was the aggressor).",
  "- **Footprint**: each 5-minute candle is split into price levels (about 0.05% of price). For each level: aggressive sell volume and aggressive buy volume. From that: candle delta, cumulative delta, candle point of control, diagonal imbalances (buy volume at a level at least 300% of the sell volume one level below, and the reverse) and stacked imbalances (3 or more consecutive levels).",
  "- **Higher-timeframe context**: closed 1h and 4h candles (EMA20/EMA50 on 1h, EMA20 on 4h, confirmed 1h swing highs/lows) classify the market as uptrend, downtrend or range; in a range the 24-hour net delta marks it as accumulating, distributing or balanced. Previous-day volume profile gives POC, VAH and VAL; a 5-day composite gives the longer-term POC.",
  "- **Liquidity**: confirmed 15m and 1h swing highs/lows and the previous-day high/low are treated as liquidity pools. A sweep is a 5m candle that trades through a pool and closes back inside (failed breakout / stop hunt).",
  "- **Entry idea A – liquidity sweep reversal**: a sweep plus order-flow proof (absorption of the aggressive side, a delta reversal, or a stacked imbalance in the turn), weighed with rejection wick/engulfing, change of character, delta divergence, higher-timeframe direction and location. Evidence is scored; the bar is higher in a range and much higher against the higher-timeframe trend.",
  "- **Entry idea B – trend pullback**: only with the higher-timeframe trend; pullback into previous-day POC/VAH/VAL, the 1h EMA20 or an untouched stacked-imbalance zone, with a delta reversal and a momentum-shift candle.",
  "- **Stop**: behind the swept extreme (structural invalidation). **Targets**: the next opposing liquidity/volume levels; a trade is refused if a higher-timeframe level sits closer than 1R, or if the stop is under 0.35% or over 2.5% away.",
  "- **Management, re-checked at every 5m close**: HOLD; PARTIALLY CLOSE half at the first opposing level or when opposing flow/absorption appears in profit (stop then moves to breakeven and trails behind new 15m swings); CLOSE EARLY – THESIS INVALIDATED (price accepted back beyond the swept level, no follow-through after 90 minutes, or higher-timeframe flip); CLOSE EARLY – OPPOSING ORDER FLOW (opposing stacked imbalance with strong opposite delta); FULLY CLOSE – TAKE PROFIT.",
  "- **Timing**: a decision is made at the close of a 5m candle from trades before that close; the order fills at the very next real trade (plus slippage). Stops and targets are checked on every single trade, in time order. One idea per coin at a time; a level is used only once.");
P("## 5. Account and execution rules used", `- $10 shared balance, 10 slots, maximum planned loss 10% of the current balance, **1x exposure** (the value of all open positions never exceeds the balance; nothing borrowed).`, "- Position size = 10% of balance ÷ stop distance, then **cut down** to what 1x and the free balance allow, rounded down to Binance's lot size. Never increased.", "- Fees 0.05% per fill (taker); slippage 0.02% on every market fill (entry, stop, early close); take-profit limits fill at their price; real funding payments applied.", "- Binance minimum order: NEAR $5, PENGU $5, LINK $20.");
const rej: Record<string, number> = {}; for (const i of ideas) if (i.acct.status === "REJECTED") { const k = `${i.sym}: ${i.acct.why.replace(/-?\$\d+\.\d+ /g, "")}`; rej[k] = (rej[k] ?? 0) + 1; }
const avgRiskPct = trades.length ? sum(trades, (t) => t.plannedRisk / t.balBefore) / trades.length : 0, capped = trades.filter((t) => t.capped).length;
P("## 6. What the 1x rule did to the account (reported, not worked around)", `- **${capped} of ${trades.length}** executed trades were cut down by the 1x limit. A 10% planned loss with a ${pct(sum(ideas, (i) => i.riskPct) / Math.max(1, ideas.length))} average stop would need a position about ${(RISK / (sum(ideas, (i) => i.riskPct) / Math.max(1, ideas.length))).toFixed(0)} times the balance. At 1x the real planned loss averaged **${pct(avgRiskPct)}** of the balance per trade, not 10%.`, "- One position at 1x uses almost the whole balance, so a second coin's signal arriving at the same time usually cannot be taken.", "- Rejected trade ideas:", ...Object.entries(rej).map(([k, v]) => `  - ${v} × ${k}`), ...(Object.keys(rej).length ? [] : ["  - none"]));
P("## 7. NO TRADE decisions", `The strategy looked for an entry at ${SYMS.reduce((a, s) => a + coins[s].evaluations, 0).toLocaleString("en-US")} candle closes. Besides the ordinary candles with nothing to consider, it recorded **${ntAll.length}** situations that were close to a trade and were refused:`, "| Reason | Count |", "|---|---:|", ...Object.entries(ntCount).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`), "", "Examples (the 15 closest calls; the full list is in `plan41-no-trade-decisions.csv`):", "| Time (UTC) | Coin | Side | Level | Why refused |", "|---|---|---|---|---|",
  ...[...ntAll].sort((a, b) => b.score - b.need - (a.score - a.need) || a.t - b.t).slice(0, 15).sort((a, b) => a.t - b.t).map((n) => `| ${iso(n.t).slice(0, 16)} | ${n.sym} | ${n.s > 0 ? "LONG" : "SHORT"} | ${n.level} | ${n.reason} |`));
P("## 8. Limits of the data and of this study (nothing was invented)",
  "- **These are coded rules, not a person or a live AI watching the chart.** I designed the decision logic once and a program applied it candle by candle. That is the only way to guarantee no future information leaks into an earlier decision and that the result can be re-run.",
  "- **No historical order book.** Binance does not publish past resting bids/asks. Absorption is therefore inferred from executed aggressive volume that fails to move price; liquidity pools are swing highs/lows and day extremes, not actual stop orders. Spoofing, iceberg orders and true bid/ask depth cannot be seen.",
  "- Binance aggregates fills of one order at one price into one record; footprint levels are about 0.05% wide (NEAR 0.001, LINK 0.005, PENGU 0.000005).",
  "- The rules were built and checked for basic function on 24–31 May 2026 data; June was then run **once** and nothing was adjusted afterwards. One month is too short to prove or disprove a strategy.",
  "- Lot sizes and minimum order sizes are Binance's values read on 15 Dec 2026. Drawdown is measured on realised balance. Stops fill at the first real trade through the stop, plus slippage.",
  `- Data used: ${SYMS.map((s) => `${s} ${coins[s].trades.toLocaleString("en-US")} trades`).join(", ")} (15 May – 30 June 2026; 15–31 May is warm-up only).`);
P("## 9. Individual trade history (account trades)", "Every trade the $10 account took. Leverage is 1x on all of them. The ideas the account could not take are in `plan41-all-decisions.csv` with the same evidence.");
for (const t of trades) { const i = t.idea, lx = t.exits[t.exits.length - 1];
  P(`### Trade ${t.no} — ${i.id} — ${i.sym} ${i.dir} — ${t.net > 0 ? "WIN" : "LOSS"} ${usd(t.net)}`,
    `- Setup: ${i.setup} (evidence score ${i.score}, needed ${i.need})`, `- Entry: ${iso(i.entryT)} UTC at ${f(i.entry)} (decision at the ${iso(i.decisionT).slice(11, 16)} candle close)`, `- Structural invalidation / initial stop: ${f(i.stop0)} (${pct(i.riskPct)} away) · first objective ${f(i.tp1)} · initial take profit ${f(i.tp)} — ${i.tpName} · planned risk/reward 1:${i.rr.toFixed(2)}`,
    `- Position: ${t.qty} ${i.sym.replace("USDT", "")} = ${usd(t.notional)} (${pct(t.notional / t.balBefore)} of the ${usd(t.balBefore)} balance), leverage 1x · planned loss ${usd(t.plannedRisk)} = ${pct(t.plannedRisk / t.balBefore)} of balance${t.capped ? " (cut down by the 1x limit; 10% risk would have needed " + usd(i.acct.wantNotional) + ")" : ""}`,
    "- Why it was opened:", ...i.evidence.map((e: string) => `  - ${e}`),
    ...(i.notes.length ? ["- While open:", ...i.notes.map((n: any) => `  - ${iso(n.t)} — ${n.text}`)] : []), `- Held through ${i.holds} five-minute reviews without action.`,
    "- Exits:", ...t.exits.map((e: any) => `  - ${iso(e.t)} — **${e.type}** at ${f(e.px)}${e.skipped ? " (not possible: position is a single lot)" : `, qty ${e.qty}, ${usd(e.pnl)} before fees`} — ${e.reason}`),
    `- Fees ${usd(t.fee)} · slippage ${usd(t.slip)} · funding ${usd(t.fund)} · **net ${usd(t.net)}** · balance after ${usd(t.balAfter)} · final result: ${lx.type}`); }
P("## 10. Files", "- `plan41-account-trades.csv` — every account trade", "- `plan41-all-decisions.csv` — every trade idea of the strategy with evidence, exits, result in R, and whether the account could take it", "- `plan41-no-trade-decisions.csv` — recorded NO TRADE decisions", "- `plan41-daily.csv` — 30 daily rows", "- `plan41-summary.json` — all totals", "- Research folder `research/plan-41`: strategy (`orderflow.ts`), trade-by-trade replay (`run-coin.ts`), account and report (`account.ts`), 5-minute footprint data with per-level volumes, funding rates and the list of Binance source files (`data/`).");
await Bun.write(`${REP}/plan41-report.md`, L.join("\n"));
console.log(JSON.stringify({ ...summary, perCoin: undefined }, null, 1)); for (const s of SYMS) console.log(s, JSON.stringify(summary.perCoin[s]));
