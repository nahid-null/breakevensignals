// Plan-13 section 9: the user's coin list, verified against Binance USDT-M exchange info at runtime. Never substituted.
export const REQUESTED_SYMBOLS: readonly string[] = ["JTOUSDT", "NEARUSDT", "DOGEUSDT", "LINKUSDT", "BNBUSDT", "PEPEUSDT", "ADAUSDT", "AVAXUSDT", "ENAUSDT", "LTCUSDT", "UNIUSDT", "TAOUSDT", "INJUSDT", "FETUSDT", "XLMUSDT", "ALGOUSDT", "HBARUSDT", "ARBUSDT", "DOTUSDT", "ONDOUSDT", "ZROUSDT", "JUPUSDT", "RENDERUSDT", "WLDUSDT", "BCHUSDT", "ICPUSDT", "CRVUSDT", "FILUSDT", "OPUSDT", "SEIUSDT", "XPLUSDT", "SHIBUSDT", "ATOMUSDT", "RAYUSDT", "VETUSDT", "TIAUSDT", "ZKUSDT", "MEWUSDT", "LISTAUSDT", "BANANAUSDT", "RAREUSDT", "GUSDT", "SYNUSDT", "PENGUUSDT", "LUMIAUSDT", "BIOUSDT", "ARCUSDT", "TRUMPUSDT", "HEIUSDT", "KAITOUSDT", "REDUSDT", "MUBARAKUSDT", "BRUSDT", "CAKEUSDT", "MEMEUSDT", "WIFUSDT", "MANTAUSDT", "RONINUSDT", "DYMUSDT", "GLMUSDT", "PORTALUSDT", "BOMEUSDT", "TURBOUSDT", "SUNUSDT", "FLUXUSDT", "RPLUSDT", "POLUSDT", "FIDAUSDT", "CATIUSDT", "EIGENUSDT", "DIAUSDT", "SANTOSUSDT", "CETUSUSDT", "COWUSDT", "PNUTUSDT", "ACTUSDT", "THEUSDT", "MORPHOUSDT", "AEROUSDT", "ORCAUSDT", "MOVEUSDT", "AVAUSDT", "VANAUSDT", "USUALUSDT", "KMNOUSDT", "CGPTUSDT", "AIXBTUSDT", "HIVEUSDT", "DEXEUSDT", "PHAUSDT", "COOKIEUSDT", "PROMUSDT", "SUSDT", "SOLVUSDT", "BERAUSDT", "LAYERUSDT", "GPSUSDT", "SHELLUSDT", "TUTUSDT", "BABYUSDT", "STOUSDT", "BANKUSDT", "HYPERUSDT", "JSTUSDT", "SIGNUSDT", "NILUSDT", "PUNDIXUSDT", "DOLOUSDT", "SXTUSDT", "ALPINEUSDT", "ASRUSDT", "SYRUPUSDT", "OGUSDT", "AUSDT", "SOPHUSDT", "FUSDT", "NEWTUSDT", "SLPUSDT", "TREEUSDT", "PROVEUSDT", "HUMAUSDT", "LAUSDT", "SPKUSDT", "LINEAUSDT", "HOMEUSDT", "SKYUSDT", "AVNTUSDT", "HOLOUSDT", "ASTERUSDT", "MONUSDT", "YBUSDT", "METUSDT", "EULUSDT", "KITEUSDT", "NIGHTUSDT", "ZAMAUSDT", "FOGOUSDT", "FRAXUSDT"];

/** Plan-34: the live bot scans ONLY these three coins, one fixed slot each (slot 1 BCHUSDT, slot 2 NEARUSDT, slot 3 LINKUSDT). */
export const HOLD_SLOTS: Readonly<Record<string, number>> = { BCHUSDT: 1, NEARUSDT: 2, LINKUSDT: 3 };
export const HOLD_SYMBOLS: readonly string[] = Object.keys(HOLD_SLOTS);

/** Archived Plan-32 research list (no longer scanned live). The bot scanned only these 40 coins from the owner's list: the most traded Binance USDT-M contracts with a trading
 * spot pair (30-day average futures quote volume to 12 Dec 2026, each at least about $13M a day). Frozen, never re-ranked automatically. */
export const SNIPER_SYMBOLS: readonly string[] = ["NEARUSDT", "BNBUSDT", "DOGEUSDT", "ENAUSDT", "ADAUSDT", "UNIUSDT", "LINKUSDT", "TRUMPUSDT", "WLDUSDT", "AVAXUSDT",
  "TAOUSDT", "INJUSDT", "LTCUSDT", "FILUSDT", "ASTERUSDT", "BCHUSDT", "ARBUSDT", "ALGOUSDT", "XLMUSDT", "MEMEUSDT", "PORTALUSDT", "ONDOUSDT", "DOTUSDT", "FETUSDT",
  "ZROUSDT", "EULUSDT", "HBARUSDT", "XPLUSDT", "LISTAUSDT", "PENGUUSDT", "SOPHUSDT", "SHELLUSDT", "HUMAUSDT", "RAREUSDT", "OPUSDT", "ICPUSDT", "TIAUSDT", "VANAUSDT",
  "PROMUSDT", "JUPUSDT"];

export interface ExchangeSymbol { symbol: string; status: string; contractType: string; quoteAsset: string; filters: { filterType: string; [k: string]: unknown }[] }
export interface SymbolCheck { symbol: string; requested: string; supported: boolean; reason: string | null; tick: number | null; step: number | null; min_qty: number | null; max_qty: number | null; min_notional: number | null }

/** Obvious incomplete names only (JTOUSD -> JTOUSDT, NEARUS -> NEARUSDT), accepted only when that exact contract exists. */
export function normalizeSymbol(raw: string, known: Set<string>): string {
  const s = raw.trim().toUpperCase();
  if (known.has(s)) return s;
  for (const fix of [s + "T", s + "DT", s + "SDT", s + "USDT"]) if (fix.endsWith("USDT") && known.has(fix)) return fix;
  return s;
}

export function verifySymbols(requested: readonly string[], exchange: ExchangeSymbol[]): SymbolCheck[] {
  const bySymbol = new Map(exchange.map((e) => [e.symbol, e]));
  const out = new Map<string, SymbolCheck>();
  for (const raw of requested) {
    const symbol = normalizeSymbol(raw, new Set(bySymbol.keys()));
    if (out.has(symbol)) continue;
    const e = bySymbol.get(symbol);
    const thousand = bySymbol.get(`1000${symbol}`);
    let reason: string | null = null;
    if (!e) reason = thousand ? `Not listed; Binance only lists 1000${symbol} (different price scale, not substituted)` : "Not listed on Binance USDT-M Futures";
    else if (e.contractType !== "PERPETUAL" || e.quoteAsset !== "USDT") reason = "Not a USDT perpetual contract";
    else if (e.status !== "TRADING") reason = `Binance status ${e.status}`;
    const f = (t: string, k: string) => { const v = Number(e?.filters.find((x) => x.filterType === t)?.[k]); return Number.isFinite(v) ? v : null; };
    out.set(symbol, { symbol, requested: raw, supported: reason === null, reason,
      tick: f("PRICE_FILTER", "tickSize"), step: f("MARKET_LOT_SIZE", "stepSize") || f("LOT_SIZE", "stepSize"),
      min_qty: Math.max(f("MARKET_LOT_SIZE", "minQty") ?? 0, f("LOT_SIZE", "minQty") ?? 0) || null,
      max_qty: Math.min(f("MARKET_LOT_SIZE", "maxQty") ?? Infinity, f("LOT_SIZE", "maxQty") ?? Infinity),
      min_notional: f("MIN_NOTIONAL", "notional") });
  }
  return [...out.values()].map((c) => (c.max_qty === Infinity ? { ...c, max_qty: null } : c));
}
