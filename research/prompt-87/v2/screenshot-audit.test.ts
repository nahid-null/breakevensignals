import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'bun:test';

interface SavedSignal {
  side: 'LONG' | 'SHORT';
  entryTime: number;
  entry: number;
  target: number;
}

interface SavedSignalFile {
  signals: SavedSignal[];
}

function signalsFor(symbol: string): SavedSignal[] {
  const saved = JSON.parse(readFileSync(new URL(`./data/${symbol}.pine-signals.json`, import.meta.url), 'utf8')) as SavedSignalFile;
  return saved.signals;
}

describe('Prompt-87 v2 TradingView screenshot audit', () => {
  it('does not report the unsupported LINK entry shown in the Nov 2–12 chart window', () => {
    const novemberStart = Date.UTC(2026, 10, 2);
    const novemberEnd = Date.UTC(2026, 10, 13);
    const linkInScreenshotWindow = signalsFor('LINKUSDT').filter((signal) => signal.entryTime >= novemberStart && signal.entryTime < novemberEnd);
    expect(linkInScreenshotWindow).toEqual([]);
  });

  it('matches the SEI screenshot with zero confirmed entries', () => {
    expect(signalsFor('SEIUSDT')).toEqual([]);
  });

  it('matches the DOT screenshot sell at 0.634 with a displayed 0.610 target', () => {
    const dotSignals = signalsFor('DOTUSDT');
    expect(dotSignals).toHaveLength(1);
    const signal = dotSignals[0];
    expect(signal?.side).toBe('SHORT');
    expect(signal?.entry).toBe(0.634);
    expect(signal?.target.toFixed(3)).toBe('0.610');
  });
});