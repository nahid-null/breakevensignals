// Frozen offline protocol. No database, Telegram, credentials or live orders.
export const MONTHS = [6, 7, 8, 9, 11] as const;
export const FROM = Date.UTC(2026, 5, 1);
export const SIGNAL_END = Date.UTC(2026, 11, 1);
export const END = Date.UTC(2026, 11, 10, 4, 30);
// The uploaded input permits 20,000 analysis bars. Its live default remains 10,000.
// Without this disclosed research input, a December-ending replay excludes June–August.
export const ANALYSIS_BARS = 20_000;
export const SPOT_BARS = 21_618;
export const OUTPUT = "/tmp/plan28/study";
export const REPORTS = "/tmp/plan28/reports";