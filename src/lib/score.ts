import { APP_CONFIG } from "@/lib/config";
import type { ScoreEntry } from "@/lib/types";

function assertDateString(date: string): void {
  const parsed = Date.parse(date);
  if (Number.isNaN(parsed)) {
    throw new Error("Invalid date format.");
  }
}

export function validateScoreValue(value: number): void {
  if (value < APP_CONFIG.scores.minValue || value > APP_CONFIG.scores.maxValue) {
    throw new Error("Score must be between 1 and 45.");
  }
}

export function upsertScore(
  current: ScoreEntry[],
  incoming: { date: string; value: number },
): ScoreEntry[] {
  assertDateString(incoming.date);
  validateScoreValue(incoming.value);

  const existingIndex = current.findIndex((s) => s.date === incoming.date);
  const nowIso = new Date().toISOString();

  const next = [...current];

  if (existingIndex >= 0) {
    next[existingIndex] = {
      ...next[existingIndex],
      value: incoming.value,
    };
  } else {
    next.push({
      date: incoming.date,
      value: incoming.value,
      createdAt: nowIso,
    });
  }

  next.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  return next.slice(0, APP_CONFIG.scores.maxStored);
}

export function removeScoreByDate(current: ScoreEntry[], date: string): ScoreEntry[] {
  return current.filter((s) => s.date !== date);
}