import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'bun:test';

interface ResearchResult {
  summary: {
    periodStart: string;
    periodEnd: string;
    listedCoinCount: number;
  };
  settings: Record<string, unknown>;
  signals: {
    requestedSymbol: string;
    side: string;
    signalBarOpen: number;
    entryTime: number;
    signalContractPrice: number;
    stopContractPrice: number;
    targetContractPrice: number;
  }[];
  dataManifest: {
    sourceSha256: string;
    candleDataSha256ByMarketSymbol: Record<string, string>;
  };
}

async function loadResult(path: string): Promise<ResearchResult> {
  return JSON.parse(await readFile(path, 'utf8')) as ResearchResult;
}

describe('prompt-86 comparison with the prior 300x run', () => {
  it('changes leverage only and preserves every indicator signal and candle input', async () => {
    const [prior, current] = await Promise.all([
      loadResult('research/prompt-85/result.json'),
      loadResult('research/prompt-86/result.json'),
    ]);
    const { leverage: priorLeverage, ...priorSettings } = prior.settings;
    const { leverage: currentLeverage, ...currentSettings } = current.settings;
    const signature = (signal: ResearchResult['signals'][number]) => [
      signal.requestedSymbol,
      signal.side,
      signal.signalBarOpen,
      signal.entryTime,
      signal.signalContractPrice,
      signal.stopContractPrice,
      signal.targetContractPrice,
    ].join('|');

    expect(priorLeverage).toBe(300);
    expect(currentLeverage).toBe(10);
    expect(currentSettings).toEqual(priorSettings);
    expect(current.summary.periodStart).toBe(prior.summary.periodStart);
    expect(current.summary.periodEnd).toBe(prior.summary.periodEnd);
    expect(current.summary.listedCoinCount).toBe(14);
    expect(current.dataManifest.sourceSha256).toBe(prior.dataManifest.sourceSha256);
    expect(current.dataManifest.candleDataSha256ByMarketSymbol).toEqual(prior.dataManifest.candleDataSha256ByMarketSymbol);
    expect(current.signals.map(signature)).toEqual(prior.signals.map(signature));
  });
});