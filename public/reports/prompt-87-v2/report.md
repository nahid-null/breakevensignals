# CRT + HTF Zones Updated — 1-Month Binance Spot Backtest (10x, MTF-corrected v2)

**Period:** 2026-11-06T11:45:00Z to 2026-12-06T11:45:00Z UTC (30 complete days)  
**Chart:** Binance Spot 15-minute candles; 10,000-bar analysis input  
**Signal context:** Separate UTC-aligned 1-hour and 4-hour candles are used for the indicator's higher-timeframe requests; 1,615 earlier 15-minute candles warm the zone state but are outside the 10,000-bar entry window.  
**Status:** Offline historical research only. No live trades, Simulator records, worker, Telegram, or order execution were changed.

## Account results

| Metric | Result |
| --- | ---: |
| Starting main balance | $10.0000 |
| Final main balance (cash) | $11.47003915 |
| Final equity (includes open P&L) | $11.47003915 |
| Total confirmed signals | 8 |
| Executed trades | 3 |
| LONG / SHORT trades | 0 / 3 |
| Winning / losing / breakeven closes | 3 / 0 / 0 |
| Stop-loss / take-profit exits | 0 / 3 |
| Liquidated positions / events | 0 / 0 |
| Signals skipped (full slots or non-positive balance) | 5 |
| Win rate | 100% |
| Gross profit / gross loss | $1.51491743 / $0.00000000 |
| Total trading fees | $0.04487828 |
| Net P&L at cutoff | $1.47003915 |
| Maximum drawdown (1m closes) | 17.750824% |
| Open positions at cutoff | 0 |

## Coin-by-coin results

| Coin | Signals | Trades | Wins | Losses | Stops | Targets | Liquidated | Win rate | Net P&L |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SOLUSDT | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.00000 |
| ADAUSDT | 1 | 1 | 1 | 0 | 0 | 1 | 0 | 100% | $0.43882 |
| SUIUSDT | 1 | 1 | 1 | 0 | 0 | 1 | 0 | 100% | $0.51788 |
| DOTUSDT | 1 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.00000 |
| SEIUSDT | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.00000 |
| TIAUSDT | 1 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.00000 |
| INJUSDT | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.00000 |
| LINKUSDT | 1 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.00000 |
| TAOUSDT | 1 | 1 | 1 | 0 | 0 | 1 | 0 | 100% | $0.51334 |
| OPUSDT | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.00000 |
| WLDUSDT | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.00000 |
| DOGEUSDT | 1 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.00000 |
| PEPEUSDT | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.00000 |
| SHIBUSDT | 1 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.00000 |

## Complete trade history

| ID | Coin | Side | Entry UTC | Entry | SL | TP | Exit UTC | Exit | Reason | Margin | Leverage | Quantity | Gross P&L | Entry fee | Exit fee | Net P&L | Balance after close |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P87V2-00001 | ADAUSDT | SHORT | 2026-12-03T17:15:00Z | 0.1399 | 0.1507474784 | 0.135669483424 | 2026-12-03T18:19:00Z | 0.135669483424 | TAKE PROFIT | $1.500000 | 10x | 107.219442458899 | $0.453594 | $0.007500 | $0.007273 | $0.438820 | $10.431326 |
| P87V2-00002 | TAOUSDT | SHORT | 2026-12-03T17:15:00Z | 174.1 | 189.8274522528 | 167.966293621408 | 2026-12-04T07:51:00Z | 167.966293621408 | TAKE PROFIT | $1.498875 | 10x | 0.08609276278 | $0.528068 | $0.007494 | $0.007230 | $0.513343 | $10.944340 |
| P87V2-00003 | SUIUSDT | SHORT | 2026-12-03T18:30:00Z | 0.6242 | 0.6787461608 | 0.602926997288 | 2026-12-04T18:02:00Z | 0.602926997288 | TAKE PROFIT | $1.564699 | 10x | 25.067268624815 | $0.533256 | $0.007823 | $0.007557 | $0.517876 | $11.470039 |

## Confirmed signals

| Coin | Side | Confirmed UTC | Pine entry | Pine SL | Pine TP | Status | Reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ADAUSDT | SHORT | 2026-12-03T17:15:00Z | 0.1399 | 0.1507474784 | 0.135669483424 | OPENED | — |
| TAOUSDT | SHORT | 2026-12-03T17:15:00Z | 174.1 | 189.8274522528 | 167.966293621408 | OPENED | — |
| SUIUSDT | SHORT | 2026-12-03T18:30:00Z | 0.6242 | 0.6787461608 | 0.602926997288 | OPENED | — |
| DOTUSDT | SHORT | 2026-12-03T18:30:00Z | 0.634 | 0.694399332 | 0.61044426052 | SKIPPED | Both shared trade slots were occupied at the confirmed signal close; the signal was not delayed. |
| TIAUSDT | SHORT | 2026-12-03T18:30:00Z | 0.3007 | 0.333167176 | 0.28803780136 | SKIPPED | Both shared trade slots were occupied at the confirmed signal close; the signal was not delayed. |
| LINKUSDT | SHORT | 2026-12-03T18:30:00Z | 8.466 | 9.0545106744 | 8.236480836984 | SKIPPED | Both shared trade slots were occupied at the confirmed signal close; the signal was not delayed. |
| DOGEUSDT | SHORT | 2026-12-03T18:30:00Z | 0.05461 | 0.0585293272 | 0.053081462392 | SKIPPED | Both shared trade slots were occupied at the confirmed signal close; the signal was not delayed. |
| SHIBUSDT | SHORT | 2026-12-03T18:30:00Z | 0.00000343 | 0.000003706 | 0.00000332236 | SKIPPED | Both shared trade slots were occupied at the confirmed signal close; the signal was not delayed. |

## Shared-margin liquidations

No shared-margin liquidation events were recorded.

## Settings and assumptions

- Plan-10 claims 15 coins but names only 14. Exactly SOLUSDT, ADAUSDT, SUIUSDT, DOTUSDT, SEIUSDT, TIAUSDT, INJUSDT, LINKUSDT, TAOUSDT, OPUSDT, WLDUSDT, DOGEUSDT, PEPEUSDT, and SHIBUSDT were tested.
- The period is frozen to 2026-11-06 11:45 through 2026-12-06 11:45 UTC, exactly 30 days ending at the latest fully closed 15m boundary when the request arrived at 11:50 UTC. The Pine input is externally set to 10,000 bars. An additional 1615 earlier 15m candles provide complete 1h/4h context and are outside the 10,000-bar entry window.
- PineTS receives the actual 15m chart series and separate UTC-aligned 1h/4h OHLC candles for request.security. Incomplete higher-timeframe candles are omitted, and no 15m series is reused as 1h or 4h data.
- The earlier v1 replay incorrectly returned 15m candles for every requested timeframe. Its frozen files remain preserved for audit; this v2 run uses the corrected timeframe-aware data provider.
- Signals are evaluated at confirmed 15m closes. Entry price, stop, and target are read directly from the uploaded Pine source and entry is required to equal that bar close. If both slots are occupied at signal time, the signal is skipped rather than delayed or backdated; the plan forbids shifted fills but does not define a delayed fill price.
- Binance Spot does not provide 10x cross-margin trading. The report therefore uses a synthetic paper account with 10x leverage, 15% of the current cash balance allocated per new position, two shared slots, and all account equity available as shared collateral.
- Trading fees are modeled at 0.05% taker per side. Synthetic maintenance is 0.50% of marked notional. These values are assumptions because Plan-10 does not set fee or maintenance rates. No funding applies to Spot; slippage, liquidation penalty, and exchange-specific bankruptcy rules are not modeled.
- The original Pine stop and target are evaluated from Binance Spot 1m OHLC. If a single 1m candle touches both, stop loss wins conservatively; lower than 1m event order is not inferred. A 15m touch without a corresponding 1m touch cannot occur in a validated data set; all 1m inputs are checked for gaps.
- Cross liquidation is tested against shared wallet equity at each 1m candle close after that minute’s Pine stop/target exits. A trade that reaches its target before the liquidation check is removed from the open account first. Later signals can use the remaining balance after a liquidation. Intraminute cross-liquidation timing is unavailable from minute candles and may differ.
- Maximum drawdown uses 1m close equity. Positions still open at the cutoff remain open; final balance is cash and final equity includes unrealized P&L.
- The exact uploaded Pine source is immutable. The PineTS execution copy adds extraction plots and removes only the chart-timeframe guard that is re-evaluated in nested security calls; only the Max Bars To Analyze input is overridden, and all other original input defaults remain unchanged.
- PineTS is a local Pine interpreter, not an independent TradingView export. The three uploaded LINKUSDT, SEIUSDT, and DOTUSDT screenshots were used for targeted review, but no complete TradingView signal export was supplied for full bar-by-bar certification.

### Interpreter notes

The original Pine upload is preserved byte-for-byte. The research copy adds output plots to read Pine-generated entry, stop, and target values, and removes only the chart-timeframe guard that PineTS re-evaluates inside nested security calls. The Pine input is overridden externally to 10,000 bars; all other indicator inputs retain their original defaults. Local PineTS output is not independent TradingView certification.

No PineTS runtime warnings were returned.

### Data files

- `trades.csv`: executed positions, original Pine levels, size, costs, exits, and balance after close.
- `signals.csv`: each confirmed signal, including any skipped because slots were full.
- `coin-summary.csv`: per-coin results for every symbol named in Plan-10.
- `account-events.csv`: entries, exits, and shared liquidations.
- `manifest.json`: study window, source hash, candle hashes, archive references, and output hashes.
