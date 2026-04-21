import { APP_CONFIG } from "@/lib/config";
import type { DrawMode, DrawResult, User } from "@/lib/types";

function uniqueRandomNumbers(count: number, min: number, max: number): number[] {
  const set = new Set<number>();
  while (set.size < count) {
    const n = Math.floor(Math.random() * (max - min + 1)) + min;
    set.add(n);
  }
  return [...set].sort((a, b) => a - b);
}

function weightedNumbersFromScores(users: User[]): number[] {
  const frequency = new Map<number, number>();

  users.forEach((u) => {
    u.scores.forEach((score) => {
      frequency.set(score.value, (frequency.get(score.value) ?? 0) + 1);
    });
  });

  const sorted = [...frequency.entries()].sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, APP_CONFIG.draws.picksPerDraw).map(([score]) => score);

  if (top.length < APP_CONFIG.draws.picksPerDraw) {
    const filler = uniqueRandomNumbers(
      APP_CONFIG.draws.picksPerDraw - top.length,
      APP_CONFIG.scores.minValue,
      APP_CONFIG.scores.maxValue,
    );
    return [...new Set([...top, ...filler])]
      .slice(0, APP_CONFIG.draws.picksPerDraw)
      .sort((a, b) => a - b);
  }

  return top.sort((a, b) => a - b);
}

function countMatches(drawNumbers: number[], userScores: number[]): number {
  const drawSet = new Set(drawNumbers);
  return userScores.filter((n) => drawSet.has(n)).length;
}

export function calculatePrizePools(
  activeSubscribers: number,
  monthlyFee: number,
  rolloverJackpot: number,
): DrawResult["prizePools"] {
  const totalPool = activeSubscribers * monthlyFee;
  return {
    fiveMatch:
      totalPool * APP_CONFIG.prizePoolShare.fiveMatch + rolloverJackpot,
    fourMatch: totalPool * APP_CONFIG.prizePoolShare.fourMatch,
    threeMatch: totalPool * APP_CONFIG.prizePoolShare.threeMatch,
  };
}

export function runDraw(params: {
  users: User[];
  monthKey: string;
  mode: DrawMode;
  monthlyFee: number;
  rolloverJackpot: number;
  publish: boolean;
}): DrawResult {
  const activeUsers = params.users.filter((u) => u.subscription.status === "active");

  const drawNumbers =
    params.mode === "algorithmic"
      ? weightedNumbersFromScores(activeUsers)
      : uniqueRandomNumbers(
          APP_CONFIG.draws.picksPerDraw,
          APP_CONFIG.scores.minValue,
          APP_CONFIG.scores.maxValue,
        );

  const winners = {
    fiveMatch: [] as string[],
    fourMatch: [] as string[],
    threeMatch: [] as string[],
  };

  activeUsers.forEach((user) => {
    const userNumbers = [...new Set(user.scores.map((s) => s.value))].slice(
      0,
      APP_CONFIG.draws.picksPerDraw,
    );
    const matches = countMatches(drawNumbers, userNumbers);

    if (matches >= 5) winners.fiveMatch.push(user.id);
    else if (matches === 4) winners.fourMatch.push(user.id);
    else if (matches === 3) winners.threeMatch.push(user.id);
  });

  const prizePools = calculatePrizePools(
    activeUsers.length,
    params.monthlyFee,
    params.rolloverJackpot,
  );

  return {
    id: `draw-${params.monthKey}`,
    monthKey: params.monthKey,
    mode: params.mode,
    numbers: drawNumbers,
    published: params.publish,
    prizePools,
    winners,
  };
}

export function splitPrize(amount: number, winnerCount: number): number {
  if (winnerCount <= 0) return 0;
  return Number((amount / winnerCount).toFixed(2));
}