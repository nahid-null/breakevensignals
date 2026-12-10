import { createHash } from "node:crypto";

export function includesSignal(time: number, from: number, end: number, months: readonly number[]): boolean {
  return time >= from && time < end && (months.length === 0 || months.includes(new Date(time).getUTCMonth() + 1));
}

export function studyFingerprint(sourceHash: string, from: number, end: number, signalEnd: number, spotBars: number | undefined, analysisBars: number | undefined, months: readonly number[]): string {
  return createHash("sha256").update(JSON.stringify({ sourceHash, from, end, signalEnd, spotBars, analysisBars, months })).digest("hex");
}