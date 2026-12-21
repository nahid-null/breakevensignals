# Plan-68 — 15M BOS + Origin Break + Retest (1H filter): signal report

Data: Binance USDT-M futures public klines (fapi.binance.com); 15m and 1h from 1 Apr 2026, 1m from 1 Jun 2026, to 2026-12-21 07:00 UTC. Signals of June, July and November 2026 (UTC), each followed minute by minute until TP, SL or cancel. Backtest only: nothing was traded or sent.

A signal = a valid break candle with the 1H filter passed and the stop on the correct side, i.e. the moment a live bot would place the limit order.

## Total

|  | Signals | Entries filled | TP (win) | SL (loss) | Not filled | Still open | Win rate | Total R | Total R after fees |
|---|---|---|---|---|---|---|---|---|---|---|
| **All coins, 3 months** | 473 | 334 | 71 | 263 | 139 | 0 | 21.3% | -50.00R | -104.87R |
| SELL | 217 | 153 | 35 | 118 | 64 | 0 | 22.9% | -13.00R | -35.92R |
| BUY | 256 | 181 | 36 | 145 | 75 | 0 | 19.9% | -37.00R | -68.95R |

## By month

| Month | Signals | Entries filled | TP (win) | SL (loss) | Not filled | Still open | Win rate | Total R | Total R after fees |
|---|---|---|---|---|---|---|---|---|---|---|
| June | 172 | 126 | 29 | 97 | 46 | 0 | 23.0% | -10.00R | -26.07R |
| July | 156 | 108 | 22 | 86 | 48 | 0 | 20.4% | -20.00R | -43.89R |
| November | 145 | 100 | 20 | 80 | 45 | 0 | 20.0% | -20.00R | -34.92R |

## By coin

| Coin | Signals | Entries filled | TP (win) | SL (loss) | Not filled | Still open | Win rate | Total R | Total R after fees |
|---|---|---|---|---|---|---|---|---|---|---|
| NEARUSDT | 156 | 114 | 24 | 90 | 42 | 0 | 21.1% | -18.00R | -29.36R |
| LINKUSDT | 151 | 103 | 22 | 81 | 48 | 0 | 21.4% | -15.00R | -41.21R |
| PENGUUSDT | 166 | 117 | 25 | 92 | 49 | 0 | 21.4% | -17.00R | -34.30R |

## By coin and month

| Coin | Month | Signals | Entries filled | TP (win) | SL (loss) | Not filled | Still open | Win rate | Total R | Total R after fees |
|---|---|---|---|---|---|---|---|---|---|---|---|
| NEARUSDT | June | 58 | 44 | 11 | 33 | 14 | 0 | 25.0% | +0.00R | -3.28R |
| NEARUSDT | July | 53 | 39 | 6 | 33 | 14 | 0 | 15.4% | -15.00R | -20.18R |
| NEARUSDT | November | 45 | 31 | 7 | 24 | 14 | 0 | 22.6% | -3.00R | -5.91R |
| LINKUSDT | June | 51 | 36 | 7 | 29 | 15 | 0 | 19.4% | -8.00R | -15.49R |
| LINKUSDT | July | 54 | 35 | 7 | 28 | 19 | 0 | 20.0% | -7.00R | -20.27R |
| LINKUSDT | November | 46 | 32 | 8 | 24 | 14 | 0 | 25.0% | +0.00R | -5.45R |
| PENGUUSDT | June | 63 | 46 | 11 | 35 | 17 | 0 | 23.9% | -2.00R | -7.30R |
| PENGUUSDT | July | 49 | 34 | 9 | 25 | 15 | 0 | 26.5% | +2.00R | -3.44R |
| PENGUUSDT | November | 54 | 37 | 5 | 32 | 17 | 0 | 13.5% | -17.00R | -23.56R |

## Signals whose order was never filled

| Reason | Signals |
|---|---|
| take profit level reached before the retest | 129 |
| no retest within 20 candles | 10 |

## As one live bot account (PDF section 6: one trade per coin, stop for the day after 2 losses)

| | Orders placed | Entries filled | TP (win) | SL (loss) | Not filled | Still open | Win rate | Total R | Total R after fees |
|---|---|---|---|---|---|---|---|---|---|---|
| Orders the bot would have placed | 270 | 181 | 36 | 145 | 89 | 0 | 19.9% | -37.00R | -65.07R |

| Signals the bot would not have traded | Count |
|---|---|
| SKIPPED: 2 losses already today | 173 |
| SKIPPED: order or trade already open on this coin | 23 |
| CANCELLED: 2 losses today, order removed | 7 |

## Setups that did not become a signal (whole data range, 1 Apr 2026 to the end)

| Coin | 15M BOS found | Break candle not a momentum candle | 1H filter not met | Stop on the wrong side of entry | Signals |
|---|---|---|---|---|---|
| NEARUSDT | 2077 | 343 | 213 | 5 | 436 |
| LINKUSDT | 2228 | 342 | 225 | 4 | 449 |
| PENGUUSDT | 2235 | 378 | 227 | 10 | 433 |

A BOS with no row here was replaced by a newer BOS before any candle closed beyond its origin zone.

## Rules used (PDF) and every open point I had to fix

- Swing: 2 candles each side. BOS: a closed 15M candle beyond the latest confirmed swing that has not been broken yet. Momentum candle: body >= 60% of range. All from the PDF.
- Delivery leg: the unbroken run of same-colour candles ending at the BOS candle; origin = its first candle. SELL zone = low..open of that candle, BUY zone = open..high (PDF).
- Break candle: the FIRST candle after the BOS that closes beyond the whole zone; it must itself be a momentum candle in the break direction, otherwise the setup is dropped (PDF says "momentum candles follow, and one candle closes"; which candle must be a momentum candle is open).
- A setup waits for its break candle until a newer BOS in the same direction replaces it (PDF gives no time limit).
- 1H filter: between the origin candle and the break candle, a 15M candle traded into a 1H zone of the trade's direction that was already complete and had no 1H close through it up to the signal (PDF "reached" and "unbroken" are marked [A]).
- 1H order block: last opposite candle before a 1H momentum candle that closes beyond the latest 1H swing; zone = that candle's high..low (PDF marks it [A]; "strong move" = momentum candle is my reading).
- Entry: limit at the near edge of the zone (SELL lower edge, BUY upper edge), filled when price touches it. SL: 50% of the candle before the break candle + 1 price tick as the spread (PDF does not give the spread). TP: exactly 3 x risk.
- Cancels: TP level reached first; no retest within 20 15M candles after the break candle; a 15M close beyond the far side of the zone. If the order fills and the stop is touched in the same minute it is counted as SL. If SL and TP are touched in the same minute it is counted as SL.
- NOT applied: the news and wide-spread cancels (no news or spread history in the data).
- "After fees" uses 0.02% on limit entry and TP, 0.05% on the stop; no slippage. Position size plays no part in a signal report.
