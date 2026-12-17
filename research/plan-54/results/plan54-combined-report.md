# ETM FX — Daily Candle Delivery + AMD/PO3 + FTB Inducement + Extreme Order Block, 1D bias + 5M setup + 1M entry confirmation (Plan-54): combined report, five coins, 2026-06-01 to 2026-08-31

ETM FX "Catch Gigantic Trades 20+ RR" method, read as fixed objective rules. Historical signals and reports only: no orders, no account, no API key, no leverage, no Telegram. Data: real Binance USDT-M futures 1-minute candles (Binance public archive), built in time order into UTC daily candles and 5-minute candles. Coins: LINKUSDT, NEARUSDT, PENGUUSDT, ENAUSDT, INJUSDT. All times UTC.

**TOTAL SIGNALS 16 | TOTAL TP HIT 2 | TOTAL STOP LOSS HIT 14**

Still open 0 · Ambiguous 0 · LONG 10 · SHORT 6 · Win rate (TP vs SL) 12.5% · Average realized R +0.73R per filled trade · Total net R +11.68R (+15.96R before costs) · 15:1+ winners 1 · 20:1+ winners 0 · Maximum drawdown 9.17R · Maximum consecutive losses 7 · Average trade duration 28.6 h · Total modelled execution costs 4.28R

## Honest final strategy evaluation

- **16 confirmed entries (signals) in three months on five coins, out of 63 complete 5m setups; 2 reached the target and 14 hit the Stop Loss** (win rate 12.5%). 0 ambiguous, 0 still open.
- **Total after modelled costs: +11.68R** (+15.96R before costs, costs 4.28R). Average +0.73R per filled trade. Worst run: 7 losses in a row; maximum drawdown 9.17R.
- **Large-R claim:** 1 winner(s) paid 15:1 or more and 0 paid 20:1 or more, out of 16 filled trades. 2 signals had a target of 15R or more; 1 filled trades ran 15R in their favour at some point.
- **The result rests on very few trades.** The largest winner (ETM1-ENA-202606302130-L) paid +19.8R; without it the total is -8.12R, and without the two largest it is -18R. With 2 winners the total is not statistically reliable in either direction.
- A winner paid +14.84R on average and a loser cost -1.29R after costs, so about 8.0% of filled trades must win to break even. It had 12.5%.
- By month: June 2026 3 signals, 1 TP / 2 SL, +17.24R; July 2026 8 signals, 0 TP / 8 SL, -10.47R; August 2026 5 signals, 1 TP / 4 SL, +4.91R.
- By coin: LINKUSDT 1 signals, 0 TP / 1 SL, -1.41R; NEARUSDT 1 signals, 0 TP / 1 SL, -1.2R; PENGUUSDT 5 signals, 0 TP / 5 SL, -6.47R; ENAUSDT 6 signals, 1 TP / 5 SL, +13.61R; INJUSDT 3 signals, 1 TP / 2 SL, +7.15R.
- By side: LONG 10 signals, 1 TP / 9 SL, +8.28R; SHORT 6 signals, 1 TP / 5 SL, +3.4R.
- **Effect of the 1-minute confirmation (same 5m setups as Plan-53):** the limit entry at the Order Block edge gave 63 signals, 46 filled, 5 TP / 41 SL, +22.86R. With the confirmation: 16 entries, 2 TP / 14 SL, +11.68R. The confirmation kept 22 setups out whose Order Block simply failed, but the later entry is farther from the stop, so each trade's planned R:R is smaller (average 1:8.32 against 1:11.94) and some setups were no longer worth 3R.
- No win rate or R:R is claimed beyond these counts.

## Monthly reports

| | Signals | Long | Short | Entry filled | TP hit | SL hit | Missed entry | Invalidated | Ambiguous | Active | Win rate (TP vs SL) | Avg target R:R | Avg realized R | Total net R | Modelled costs | 15:1+ winners | 20:1+ winners | Avg duration | Max losses in a row | Max drawdown |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| June 2026 | 3 | 3 | 0 | 3 | 1 | 2 | 0 | 0 | 0 | 0 | 33.33% | 1:16.3 | +5.75R | +17.24R | 0.65R | 1 | 0 | 126.9 h | 2 | 2.55R |
| July 2026 | 8 | 6 | 2 | 8 | 0 | 8 | 0 | 0 | 0 | 0 | 0% | 1:6.72 | -1.31R | -10.47R | 2.47R | 0 | 0 | 2.4 h | 8 | 10.47R |
| August 2026 | 5 | 1 | 4 | 5 | 1 | 4 | 0 | 0 | 0 | 0 | 20% | 1:6.07 | +0.98R | +4.91R | 1.16R | 0 | 0 | 11.6 h | 4 | 4.98R |
| **Combined June–August** | 16 | 10 | 6 | 16 | 2 | 14 | 0 | 0 | 0 | 0 | 12.5% | 1:8.32 | +0.73R | +11.68R | 4.28R | 1 | 0 | 28.6 h | 7 | 9.17R |

## Per-coin reports (not mixed)

| | Signals | Long | Short | Entry filled | TP hit | SL hit | Missed entry | Invalidated | Ambiguous | Active | Win rate (TP vs SL) | Avg target R:R | Avg realized R | Total net R | Modelled costs | 15:1+ winners | 20:1+ winners | Avg duration | Max losses in a row | Max drawdown |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LINKUSDT | 1 | 0 | 1 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0% | 1:5.37 | -1.41R | -1.41R | 0.41R | 0 | 0 | 14 min | 1 | 1.41R |
| NEARUSDT | 1 | 0 | 1 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0% | 1:3.65 | -1.2R | -1.2R | 0.2R | 0 | 0 | 6.8 h | 1 | 1.2R |
| PENGUUSDT | 5 | 3 | 2 | 5 | 0 | 5 | 0 | 0 | 0 | 0 | 0% | 1:8.1 | -1.29R | -6.47R | 1.47R | 0 | 0 | 3.3 h | 5 | 6.47R |
| ENAUSDT | 6 | 5 | 1 | 6 | 1 | 5 | 0 | 0 | 0 | 0 | 16.67% | 1:9.34 | +2.27R | +13.61R | 1.29R | 1 | 0 | 63.6 h | 3 | 3.81R |
| INJUSDT | 3 | 2 | 1 | 3 | 1 | 2 | 0 | 0 | 0 | 0 | 33.33% | 1:9.16 | +2.38R | +7.15R | 0.91R | 0 | 0 | 17.5 h | 2 | 2.73R |

## Month by coin

| | Signals | Long | Short | Entry filled | TP hit | SL hit | Missed entry | Invalidated | Ambiguous | Active | Win rate (TP vs SL) | Avg target R:R | Avg realized R | Total net R | Modelled costs | 15:1+ winners | 20:1+ winners | Avg duration | Max losses in a row | Max drawdown |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| June · LINKUSDT | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | — | — | 0R | 0R | 0 | 0 | — | 0 | 0R |
| June · NEARUSDT | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | — | — | 0R | 0R | 0 | 0 | — | 0 | 0R |
| June · PENGUUSDT | 1 | 1 | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0% | 1:20.93 | -1.39R | -1.39R | 0.39R | 0 | 0 | 106 min | 1 | 1.39R |
| June · ENAUSDT | 1 | 1 | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 100% | 1:19.89 | +19.8R | +19.8R | 0.1R | 1 | 0 | 377.3 h | 0 | 0R |
| June · INJUSDT | 1 | 1 | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0% | 1:8.09 | -1.16R | -1.16R | 0.16R | 0 | 0 | 99 min | 1 | 1.16R |
| July · LINKUSDT | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | — | — | 0R | 0R | 0 | 0 | — | 0 | 0R |
| July · NEARUSDT | 1 | 0 | 1 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0% | 1:3.65 | -1.2R | -1.2R | 0.2R | 0 | 0 | 6.8 h | 1 | 1.2R |
| July · PENGUUSDT | 2 | 1 | 1 | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0% | 1:5.37 | -1.35R | -2.7R | 0.7R | 0 | 0 | 4.2 h | 2 | 2.7R |
| July · ENAUSDT | 4 | 4 | 0 | 4 | 0 | 4 | 0 | 0 | 0 | 0 | 0% | 1:7.52 | -1.25R | -5R | 1R | 0 | 0 | 55 min | 4 | 5R |
| July · INJUSDT | 1 | 1 | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0% | 1:9.31 | -1.57R | -1.57R | 0.57R | 0 | 0 | 17 min | 1 | 1.57R |
| August · LINKUSDT | 1 | 0 | 1 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0% | 1:5.37 | -1.41R | -1.41R | 0.41R | 0 | 0 | 14 min | 1 | 1.41R |
| August · NEARUSDT | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | — | — | 0R | 0R | 0 | 0 | — | 0 | 0R |
| August · PENGUUSDT | 2 | 1 | 1 | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0% | 1:4.42 | -1.19R | -2.38R | 0.38R | 0 | 0 | 3.3 h | 2 | 2.38R |
| August · ENAUSDT | 1 | 0 | 1 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0% | 1:6.06 | -1.19R | -1.19R | 0.19R | 0 | 0 | 44 min | 1 | 1.19R |
| August · INJUSDT | 1 | 0 | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 100% | 1:10.07 | +9.88R | +9.88R | 0.18R | 0 | 0 | 50.7 h | 0 | 0R |

## LONG vs SHORT, by daily bias type, by target size

| | Signals | Long | Short | Entry filled | TP hit | SL hit | Missed entry | Invalidated | Ambiguous | Active | Win rate (TP vs SL) | Avg target R:R | Avg realized R | Total net R | Modelled costs | 15:1+ winners | 20:1+ winners | Avg duration | Max losses in a row | Max drawdown |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LONG | 10 | 10 | 0 | 10 | 1 | 9 | 0 | 0 | 0 | 0 | 10% | 1:9.7 | +0.83R | +8.28R | 2.61R | 1 | 0 | 39.0 h | 5 | 6.2R |
| SHORT | 6 | 0 | 6 | 6 | 1 | 5 | 0 | 0 | 0 | 0 | 16.67% | 1:6 | +0.57R | +3.4R | 1.67R | 0 | 0 | 11.4 h | 5 | 6.48R |
| Range break and continuation | 9 | 4 | 5 | 9 | 2 | 7 | 0 | 0 | 0 | 0 | 22.22% | 1:7.62 | +2.29R | +20.64R | 2.32R | 1 | 0 | 50.1 h | 4 | 5.14R |
| Range break and return | 7 | 6 | 1 | 7 | 0 | 7 | 0 | 0 | 0 | 0 | 0% | 1:9.21 | -1.28R | -8.96R | 1.96R | 0 | 0 | 63 min | 7 | 8.96R |
| Target 3–5R | 4 | 2 | 2 | 4 | 0 | 4 | 0 | 0 | 0 | 0 | 0% | 1:4.12 | -1.21R | -4.85R | 0.85R | 0 | 0 | 4.3 h | 4 | 4.85R |
| Target 5–10R | 8 | 5 | 3 | 8 | 0 | 8 | 0 | 0 | 0 | 0 | 0% | 1:6.83 | -1.31R | -10.48R | 2.48R | 0 | 0 | 80 min | 8 | 10.48R |
| Target 10–15R | 2 | 1 | 1 | 2 | 1 | 1 | 0 | 0 | 0 | 0 | 50% | 1:10.55 | +4.31R | +8.61R | 0.46R | 0 | 0 | 25.6 h | 1 | 1.27R |
| Target 15–20R | 1 | 1 | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 100% | 1:19.89 | +19.8R | +19.8R | 0.1R | 1 | 0 | 377.3 h | 0 | 0R |
| Target 20R+ | 1 | 1 | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0% | 1:20.93 | -1.39R | -1.39R | 0.39R | 0 | 0 | 106 min | 1 | 1.39R |

## 15:1+ and 20:1+ audit

- Signals whose liquidity target was 15R or more away: 2 of 16; 20R or more: 1. Average target 1:8.32, largest 1:20.93.
- **Winners that actually paid 15:1 or more: 1. Winners that actually paid 20:1 or more: 0.** Largest winner after costs: +19.8R.
- Filled trades (16) whose price ran at least this far in their favour before they ended: 5R 2, 10R 2, 15R 1, 20R 0. A trade counted here and later stopped out is still a full loss; the original Stop Loss is never moved.

## Setups and rejections

- Coin-days examined: 460 (bullish daily delivery 187, bearish 179, unclear or range-bound 94: no trade forced).
- **16 signals**; 2241 rejected or unfinished setups recorded.
- Wick-thesis violations (accumulation or entry on the wrong side of the Daily Open): 1315. Failed expansion attempts (sweep without a decisive structure break): 201. Extreme Order Block already mitigated: 296. No inducement in front of the Extreme OB: 169. Target flagged (none, or too close): 7.
- **Complete 5m setups: 63. Confirmed on 1m and entered (signals): 16. Missed setups: 19** (false inducement, price turned at the weak Order Block 9; price never came back 1; target reached before an entry 7; Order Block reached but no 1m confirmation 2). **Invalidated setups: 22** (price went through the Order Block and its invalidation level with no 1m confirmation: no entry, no loss). Confirmed but not entered: 6 (after the 1m confirmation the target was under 3R away, or the entry was on the wrong side of the Daily Open).

| Rule failed | Setups |
|---|---|
| Accumulation on the wrong side of the Daily Open | 1313 |
| Extreme Order Block already mitigated | 296 |
| No inducement in front of the Extreme Order Block | 169 |
| No shift into expansion | 161 |
| Accumulation never swept | 109 |
| Daily delivery unclear | 94 |
| Structure break without a decisive move | 40 |
| Extreme Order Block failed before 1M confirmation | 22 |
| False inducement: price turned before the Extreme OB | 9 |
| Target reached before an entry | 7 |
| Liquidity target too close after 1M confirmation | 5 |
| No objective liquidity target | 4 |
| Price has not left the Extreme Order Block | 3 |
| Liquidity target too close | 3 |
| Entry on the wrong side of the Daily Open | 2 |
| No 1M confirmation at the Extreme Order Block | 2 |
| 1M entry on the wrong side of the Daily Open | 1 |
| Price never came back to the inducement level | 1 |

## How to read the numbers

- **Signals** = confirmed entries only: the whole 1D + 5M sequence, price at the Extreme Order Block, a closed 1-minute confirmation candle, and an entry at the next 1-minute open. A 5m setup without that is a **missed setup** or an **invalidated setup** and is listed with the rejected setups, never counted as a signal. Every signal is therefore filled; the "Missed entry" and "Invalidated" columns are 0 by construction.
- **Win rate** counts TP against SL only. **Achieved / net R** = result in units of each trade's own risk after modelled costs. Drawdown and losing runs follow closed trades in order of exit. **Peak R** = how far price ran in the trade's favour before it ended.
- **Costs (a model, not measured):** market entry 0.05% fee + 0.02% slippage + one price tick of spread; target as a limit order 0.02%; stop as a market order 0.05% fee + 0.02% slippage + one price tick of spread. No historical bid/ask or order book exists. Tight stops make these costs large in R.

## Audit

- 16 of 16 signals passed the check run on every signal: accumulation after the Daily Open and on its correct side → sweep beyond the accumulation → structure level and Order Block older than the sweep → close beyond the structure level after the sweep → 5m setup at that close → Order Block reached → reaction extreme → 1-minute close beyond the 1-minute swing and back outside the Order Block → entry equal to the real open of the next 1-minute candle → entry on the wick side of the Daily Open, inducement in front of the Order Block, Stop Loss beyond the Order Block and the sweep, target beyond the day's range at that time → outcome only after the entry. The run stops with an error if one fails.
- No duplicate signal ids and never two signals for one coin on one day. Two levels inside one 1-minute candle: 0 case(s), 0 ordered from Binance's trade-by-trade archive.

## The rules (written before the June–August run; nothing tuned on the results)

1. **Daily bias (closed UTC daily candles only):** bullish if the previous daily candle closed above the prior day's High, or took the prior day's Low and closed back inside the range; bearish is the mirror. An inside day, or a day that took both sides and closed inside, is unclear: no trade. The **Daily Open** is the first price of the UTC day.
2. **Accumulation (5m):** 12 closed 5-minute candles after the Daily Open whose whole range is at most 3 × the average 5-minute true range of the last 24 hours. On a bullish day it must sit underneath the Daily Open (midpoint below it); on a bearish day above. An accumulation on the other side is recorded as a violation of the wick thesis when it is swept, never accepted.
3. **Manipulation / liquidity sweep:** a closed 5-minute candle trading below the accumulation low (bullish day) or above its high (bearish day). Further pushes move the sweep extreme.
4. **Shift into expansion:** a 5-minute close beyond the last confirmed swing (2 candles each side) before the sweep extreme, within 36 candles. It must be decisive: break candle body at least 1.5 × the average body of the 20 candles before it and at least 50% of its range, or a Fair Value Gap left in the leg.
5. **Extreme Order Block:** the last opposite-colour 5-minute candle at or before the sweep extreme (at most 6 candles back). It is valid only if the move from it broke structure decisively and price has not traded back into it since leaving. Its edge must be on the wick side of the Daily Open.
6. **FTB / inducement:** at least one weak Order Block must sit between the price and the Extreme Order Block, so that price has to sweep it on the way. Without one there is no signal. After the signal the report records whether price turned at the weak Order Block (false inducement) or swept it and reached the Extreme OB.
7. **1-minute entry confirmation (new in Plan-54):** the 5m setup is only a setup. Price must first trade back to the Extreme Order Block edge. Then a 1-minute candle must CLOSE beyond the last confirmed 1-minute swing (2 candles each side, at most 30 candles before the reaction extreme) in the direction of the daily bias, back outside the Order Block, and be decisive: body at least 1.5 × the average of the 20 candles before it and at least 50% of its range, or a 1-minute Fair Value Gap in the leg. **The entry is the open of the next 1-minute candle** (a market order after the close, never the unfinished candle, never the Order Block edge backdated). If price goes through the invalidation level first the setup is invalidated; if the daily candle closes first, or the target is reached first, the setup is missed.
8. **Stop Loss and target:** Stop Loss 0.03% (at least one tick) beyond the Order Block / sweep extreme, fixed by the 5m setup and never moved or tightened by the later entry. Target = the previous day's High (Low for a short) if not yet taken today, otherwise the nearest untaken daily High/Low of the last 20 days. Planned R:R is computed from the actual entry; under 3R, or an entry on the wrong side of the Daily Open, is rejected. No 15R or 20R target is ever forced and no fixed 1:3 is imposed.
9. **Outcome:** one signal per coin per day. A filled trade ends only at its target or its Stop Loss (the brief gives no other exit; none was invented). Two levels inside one minute are ordered from Binance's trade-by-trade archive, otherwise AMBIGUOUS.

## Data

- LINKUSDT: 132480 of 132480 1-minute candles in the period (0 missing); history from 2026-05-01, outcomes followed to 2026-09-30.
- NEARUSDT: 132480 of 132480 1-minute candles in the period (0 missing); history from 2026-05-01, outcomes followed to 2026-09-30.
- PENGUUSDT: 132480 of 132480 1-minute candles in the period (0 missing); history from 2026-05-01, outcomes followed to 2026-09-30.
- ENAUSDT: 132480 of 132480 1-minute candles in the period (0 missing); history from 2026-05-01, outcomes followed to 2026-09-30.
- INJUSDT: 132480 of 132480 1-minute candles in the period (0 missing); history from 2026-05-01, outcomes followed to 2026-09-30.

## Limitations

- **The video's method is discretionary.** "Accumulation", "decisive move", "weak" versus "Extreme" Order Block and the target are judgement calls in the video and fixed formulas here. This is one objective reading, not ETM FX's own trades; the video trades forex, not crypto, and crypto has no daily session close (the UTC day is used).
- **Exit rule:** the brief defines a liquidity target and a Stop Loss only. No partial profits, breakeven or time exit were invented, so a filled trade can stay open for days. Flagged for audit as the brief asks.
- **Target on touch:** a target counts when price touches the daily High/Low; a real limit order exactly at a liquidity level may not fill.
- **No historical bid/ask or order book:** spread is modelled as one tick, slippage as 0.02% on market exits, and the entry is taken at the next 1-minute open, which a real market order would only get approximately. In fast wick moves real slippage on a stop can be larger.
- Results are theoretical R per signal: no account, no position sizing, no leverage, no funding fees. Signals created at the end of August are followed into September until they finish.
