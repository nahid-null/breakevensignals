# Plan-22 verification notes

## Uploaded source and screenshot
- Uploaded source hash: 72afe05dbd8076611323f3780290972b9240f9dca4184c1edcc13f647a613cbb.
- The source defaults to Risk:Reward 2.0. Screenshot target 3.753 corresponds to approximately 1.5R for entry 4.404 and stop 4.838.
- Exact Binance UNI/USDT spot 15m replay finds a SHORT on 2026-12-03 18:15 UTC, confirmed at 18:30 UTC, entry 4.404, stop 4.8382332, target 3.5355336, NY session.
- Screenshot displays 7 zones; local interpreter/history gives 8. Entry/stop agree, but this is not full TradingView certification.
- Removing all candles after the signal leaves the entire signal object identical (4,298-bar prefix versus 4,914-bar full history). This is a single-sample causal check, not proof for every coin and configuration.

## Execution
- Spot candles determine signals, original stops and targets. Actual real orders remain Binance USD-M Futures market orders, whose fill prices cannot be forced to equal spot.
- The old signal source is no longer imported or copied into the active worker image. Its original file remains archived; financial history is preserved.
- The aggregate open-risk admission cap is removed for all ten slots. Retained: 2% sizing, drawdown size reduction, free-margin checks, exchange quantity/notional/maintenance rules, liquidation-distance protection, emergency stop and deliberate Live Trading ON authorization.
- Current real adapter uses ISOLATED positions drawing from the same wallet. No unrelated change to margin mode was made.
- Late confirmation on a live scanned candle is actionable if price remains between its original stop and target; missed historical signals remain non-executing to prevent replay orders.
- Local checks place no real orders and send no trading Telegram messages. Railway source deployment and website publication were not performed.

## Interpreter boundary
The original file is intact. The adapter removes the chart-only timeframe guard (re-evaluated incorrectly inside nested interpreter calls) and omits visual-only 1m session ranges under the exact uploaded Anywhere-In-Session default. Trading session membership still uses the original chart-bar UTC session expression. No invented 1m data is supplied. The non-default session-edge mode requires an exact lower-timeframe implementation and is not claimed supported.
