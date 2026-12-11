"""Plan-28/29 report (June, July, August, September, November 2026; ZoneSL RR2 indicator, 5% risk). Offline only; never creates or changes live bot records."""
import csv
import json
import os
from datetime import datetime, timezone
from pathlib import Path

study = Path(os.environ.get("PLAN22_OUTPUT", "/tmp/plan28/study"))
result = json.loads((study / "result.json").read_text())
destination = Path(os.environ.get("PLAN22_REPORTS", "/tmp/plan28/reports"))
destination.mkdir(parents=True, exist_ok=True)


def timestamp(value):
    return datetime.fromtimestamp(value / 1000, timezone.utc).isoformat().replace("+00:00", "Z") if value is not None else ""


def export(name, rows, fields):
    with (destination / name).open("w", newline="") as output:
        writer = csv.DictWriter(output, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


signals = [dict(signal, barOpenUTC=timestamp(signal["barOpen"]), confirmedAtUTC=timestamp(signal["confirmedAt"])) for signal in result["signals"]]
trades = [dict(trade, openedAtUTC=timestamp(trade["openedAt"]), closedAtUTC=timestamp(trade["closedAt"])) for trade in result["trades"]]
export("plan28-total-signals.csv", signals, ["id", "symbol", "side", "barOpenUTC", "confirmedAtUTC", "entry", "stop", "target", "zones", "session", "indicatorResult", "indicatorExitTime", "indicatorExitPrice", "botOutcome", "botReason"])
export("plan28-total-trades.csv", trades, ["signalId", "symbol", "side", "slot", "openedAtUTC", "closedAtUTC", "signalPrice", "entry", "stop", "target", "quantity", "notional", "margin", "leverage", "risk", "liquidation", "result", "exit", "gross", "fees", "funding", "net", "balanceAfter", "notes"])
counts = result["counts"]
skips = {}
for decision in result["decisions"]:
    if decision["outcome"] == "SKIPPED":
        reason = decision["reason"]
        skips[reason] = skips.get(reason, 0) + 1

months = {}
for signal in signals:
    month = signal["confirmedAtUTC"][:7]
    row = months.setdefault(month, {"signals": 0, "targets": 0, "stops": 0, "open": 0, "trades": 0, "botTargets": 0, "botStops": 0, "liquidations": 0, "botOpen": 0, "skipped": 0, "net": 0})
    row["signals"] += 1
    row[{"TARGET": "targets", "STOP": "stops", "OPEN": "open"}[signal["indicatorResult"]]] += 1
    if signal["botOutcome"] == "SKIPPED":
        row["skipped"] += 1
for trade in trades:
    row = months[trade["openedAtUTC"][:7]]
    row["trades"] += 1
    row[{"TARGET": "botTargets", "STOP": "botStops", "LIQUIDATION": "liquidations", "OPEN": "botOpen"}[trade["result"]]] += 1
    if trade["closedAt"] is not None:
        row["net"] += trade["net"]

lines = [
    "# CRT HTF Zones ZoneSL RR2 — June, July, August, September and November 2026 report",
    "",
    f"Signals counted: confirmed from **day 1, 00:00 UTC, of June, July, August, September and November 2026** to the end of each month. October is not counted, as requested; no October signal opens a simulated trade. Outcomes of late-November signals and trades are followed until **{result['to']}**.",
    "",
    "## Results",
    "",
    "| Measure | Total |",
    "|---|---:|",
    f"| Original-indicator spot entry signals | {counts['signals']} |",
    f"| Indicator targets reached | {counts['indicatorTargets']} |",
    f"| Indicator stop losses | {counts['indicatorStops']} |",
    f"| Indicator entries still open | {counts['indicatorOpen']} |",
    f"| Bot-account trades taken (historical simulation) | {counts['trades']} |",
    f"| Bot target closes | {counts['targets']} |",
    f"| Bot stop-loss closes | {counts['stops']} |",
    f"| Bot liquidation estimates | {counts['liquidations']} |",
    f"| Bot positions still open | {counts['open']} |",
    f"| Profitable bot closes after fees/funding | {counts['profitableCloses']} |",
    f"| Starting hypothetical wallet | ${result['startBalance']:.2f} |",
    f"| Ending wallet cash, including paid open-entry fees/funding | ${result['endBalance']:.6f} |",
    "",
    "Open-position unrealized P&L is not included in ending wallet cash. This is a hypothetical $100 account, not the owner's actual wallet and not money earned by the live bot.",
    "",
    "## Monthly signal and trade report",
    "",
    "Signals and trades are grouped by the month they were confirmed/opened. Signal TP/SL = the indicator's own target or stop marker. Trade TP/SL = the simulated bot trade on futures prices.",
    "",
    "| Month | Total signals | Signal TP hit | Signal SL hit | Signal still open | Trades taken | Signals skipped | Trade TP hit | Trade SL hit | Liquidations | Trade still open | Closed net P&L |",
    "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
]
for month in ["2026-06", "2026-07", "2026-08", "2026-09", "2026-11"]:
    months.setdefault(month, {"signals": 0, "targets": 0, "stops": 0, "open": 0, "trades": 0, "botTargets": 0, "botStops": 0, "liquidations": 0, "botOpen": 0, "skipped": 0, "net": 0})
for month, row in sorted(months.items()):
    lines.append(f"| {month} | {row['signals']} | {row['targets']} | {row['stops']} | {row['open']} | {row['trades']} | {row['skipped']} | {row['botTargets']} | {row['botStops']} | {row['liquidations']} | {row['botOpen']} | ${row['net']:.6f} |")
total = {key: sum(row[key] for row in months.values()) for key in ["signals", "targets", "stops", "open", "trades", "skipped", "botTargets", "botStops", "liquidations", "botOpen", "net"]}
lines.append(f"| **Total** | **{total['signals']}** | **{total['targets']}** | **{total['stops']}** | **{total['open']}** | **{total['trades']}** | **{total['skipped']}** | **{total['botTargets']}** | **{total['botStops']}** | **{total['liquidations']}** | **{total['botOpen']}** | **${total['net']:.6f}** |")
lines += [
    "",
    "## Method and limits",
    "",
    "- Exact uploaded CRT_HTF_Zones_ZoneSL_RR2 source is hash-locked (SHA-256 62911df9a320e080c4fce3e213b2a0dadb888a7bdad83cf5740ac844dbd01bfd); the previous indicator was removed. Stops are the source's Zone Based stop and targets its fixed 1 : 2 risk : reward. Signals use closed Binance spot 15m candles and UTC-aligned 1h/4h candles. Default London/NY membership is evaluated on the sweep candle, as in the source.",
    "- The source's own \"Max Bars To Analyze\" input is set to 20,000 (its permitted maximum; live default stays 10,000) so that 1 June is inside the analysed range; about one month of earlier candles is used for warm-up. Data gaps fail explicitly. Spot-only/futures-only/unlisted contracts are not substituted.",
    "- Local Pine interpreter removes only its nested-timeframe guard and substitutes non-trading visual 1m session ranges with missing values under the exact uploaded Anywhere-In-Session default. No 15m candle is misrepresented as 1m. Edge-position session mode is not certified or supported by this adapter.",
    "- Indicator outcomes come from the original indicator's own subsequent 15m TP/SL markers, not from assuming all signals win. Open entries are reported as open rather than counted as losses.",
    "- Bot simulation uses the first futures 1m open after signal confirmation as a modeled fill; real orders may fill differently. Ten slots, no aggregate open-risk cap, 5% sizing risk per trade (Plan-24) with drawdown reduction to 2.5%, dynamic leverage, current Binance order filters/maintenance-tier snapshot, per-symbol position exclusivity and margin/liquidation protections apply.",
    "- Binance conditional orders use MARK_PRICE. The simulation therefore checks real 1m mark candles for triggers/liquidation; if adverse and favorable prices are reached in the same minute, the adverse result is chosen. Stop gaps use the worse futures minute open. Exact intraminute fills, price-protection delays, spread, latency, slippage and liquidation fees cannot be reconstructed; target exits are modeled at the level, not guaranteed real fills.",
    "- Taker fees are 0.05% on entry and exit; real historical funding is applied at its timestamp. Entry fees/funding affect the available wallet before subsequent sizing. Current exchange filters and brackets are snapshots, not certified historical per-account brackets.",
    "- The current real adapter uses ISOLATED positions funded from the same wallet. This report follows that implementation, not a certified exchange-wide CROSS account simulator.",
    "- Backtesting uses theoretical Live Trading ON to evaluate opportunities; the live switch was never enabled, and no orders, hosted signal/trade writes or Telegram messages were sent by this study.",
    "",
    "## Coverage",
    "",
    f"Requested contracts: {result['requested']}; have both trading spot/futures markets: {result['eligible']}; successfully checked: {result['checked']}; failed: {len(result['failures'])}.",
]
if result["failures"]:
    lines.append("This is an incomplete study; missing coins may change the account replay and totals.")
    lines += [f"- {failure['symbol']}: {failure['error']}" for failure in result["failures"]]
lines += ["", "Excluded contracts:"]
lines += [f"- {coin['symbol']}: {coin['reason']}" for coin in result["unsupported"]]
lines += ["", "## Skipped bot opportunities", ""]
lines += [f"- {reason}: {number}" for reason, number in sorted(skips.items())] or ["- None."]
lines += ["", "## Trade result report", "", "| # | Opened (UTC) | Coin | Side | Entry | Stop | Target | Result | Closed (UTC) | Net P&L | Balance after |", "|---:|---|---|---|---:|---:|---:|---|---|---:|---:|"]
for number, trade in enumerate(trades, 1):
    after = f"${trade['balanceAfter']:.2f}" if trade["balanceAfter"] is not None else "open"
    lines.append(f"| {number} | {trade['openedAtUTC'][:16]} | {trade['symbol']} | {trade['side']} | {trade['entry']} | {trade['stop']:.8g} | {trade['target']:.8g} | {trade['result']} | {trade['closedAtUTC'][:16]} | ${trade['net']:.2f} | {after} |")
lines += ["", "## Latest two historical signals", ""]
for signal in signals[-2:]:
    lines.append(f"- {signal['confirmedAtUTC']} — {signal['symbol']} {signal['side']}; spot entry {signal['entry']}, stop {signal['stop']}, target {signal['target']}; indicator {signal['indicatorResult']}; bot {signal['botOutcome']} {signal['botReason']}.")
lines += ["", "Raw candle and exchange snapshot SHA-256 hashes are retained with the study evidence. Total-signals and total-trades CSV files include every study row, including skipped signals and open positions."]
(destination / "plan28-full-report.md").write_text("\n".join(lines) + "\n")
print(json.dumps({"counts": counts, "endBalance": result["endBalance"], "reports": [path.name for path in sorted(destination.iterdir())]}, indent=2))