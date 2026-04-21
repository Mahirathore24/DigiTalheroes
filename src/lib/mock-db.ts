import { APP_CONFIG } from "@/lib/config";
import type {
  Charity,
  DrawResult,
  DrawMode,
  User,
  WinnerProof,
  WinnerProofStatus,
} from "@/lib/types";
import { runDraw, splitPrize } from "@/lib/draw";
import { removeScoreByDate, upsertScore } from "@/lib/score";

const charities: Charity[] = [
  {
    id: "charity-1",
    name: "Drive for Education",
    description: "Funds scholarships for underrepresented youth in sports.",
    events: ["Annual Golf Day", "Junior Mentorship Camp"],
    featured: true,
  },
  {
    id: "charity-2",
    name: "Fairway Food Relief",
    description: "Community food partnerships for families in need.",
    events: ["Weekend Pantry Drive"],
    featured: false,
  },
  {
    id: "charity-3",
    name: "Green Future Trust",
    description: "Restores local ecosystems through youth volunteering.",
    events: ["Tree & Tee Initiative"],
    featured: false,
  },
];

const users: User[] = [
  {
    id: "user-1",
    name: "Aarav Singh",
    email: "aarav@example.com",
    selectedCharityId: "charity-1",
    subscription: {
      plan: "monthly",
      status: "active",
      startedAt: "2026-03-01",
      renewalDate: "2026-05-01",
      charityPercent: 12,
    },
    scores: [
      { value: 36, date: "2026-04-18", createdAt: "2026-04-18T12:00:00.000Z" },
      { value: 34, date: "2026-04-10", createdAt: "2026-04-10T12:00:00.000Z" },
      { value: 31, date: "2026-04-03", createdAt: "2026-04-03T12:00:00.000Z" },
      { value: 28, date: "2026-03-27", createdAt: "2026-03-27T12:00:00.000Z" },
      { value: 33, date: "2026-03-20", createdAt: "2026-03-20T12:00:00.000Z" },
    ],
    totalWinnings: 120,
    payoutStatus: "pending",
  },
  {
    id: "user-2",
    name: "Maya Patel",
    email: "maya@example.com",
    selectedCharityId: "charity-2",
    subscription: {
      plan: "yearly",
      status: "active",
      startedAt: "2026-01-15",
      renewalDate: "2027-01-15",
      charityPercent: 15,
    },
    scores: [
      { value: 29, date: "2026-04-19", createdAt: "2026-04-19T12:00:00.000Z" },
      { value: 30, date: "2026-04-11", createdAt: "2026-04-11T12:00:00.000Z" },
      { value: 35, date: "2026-04-05", createdAt: "2026-04-05T12:00:00.000Z" },
      { value: 32, date: "2026-03-28", createdAt: "2026-03-28T12:00:00.000Z" },
      { value: 38, date: "2026-03-21", createdAt: "2026-03-21T12:00:00.000Z" },
    ],
    totalWinnings: 0,
    payoutStatus: "paid",
  },
];

const draws: DrawResult[] = [];
const winnerProofs: WinnerProof[] = [];
let jackpotRollover = 0;

export const db = {
  listUsers(): User[] {
    return users;
  },
  getUser(id: string): User | undefined {
    return users.find((u) => u.id === id);
  },
  listCharities(): Charity[] {
    return charities;
  },
  updateUserCharity(userId: string, charityId: string, charityPercent: number): User {
    if (charityPercent < APP_CONFIG.subscription.minCharityPercent) {
      throw new Error("Charity percentage must be at least 10%.");
    }
    const user = this.getUser(userId);
    if (!user) throw new Error("User not found.");

    user.selectedCharityId = charityId;
    user.subscription.charityPercent = charityPercent;
    return user;
  },
  upsertUserScore(userId: string, payload: { date: string; value: number }): User {
    const user = this.getUser(userId);
    if (!user) throw new Error("User not found.");
    user.scores = upsertScore(user.scores, payload);
    return user;
  },
  deleteUserScore(userId: string, date: string): User {
    const user = this.getUser(userId);
    if (!user) throw new Error("User not found.");
    user.scores = removeScoreByDate(user.scores, date);
    return user;
  },
  updateSubscription(
    userId: string,
    payload: { plan: "monthly" | "yearly"; status: User["subscription"]["status"] },
  ): User {
    const user = this.getUser(userId);
    if (!user) throw new Error("User not found.");

    user.subscription.plan = payload.plan;
    user.subscription.status = payload.status;
    return user;
  },
  runMonthlyDraw(params: { monthKey: string; mode: DrawMode; publish: boolean }): DrawResult {
    const draw = runDraw({
      users,
      monthKey: params.monthKey,
      mode: params.mode,
      monthlyFee: APP_CONFIG.subscription.monthlyFee,
      rolloverJackpot: jackpotRollover,
      publish: params.publish,
    });

    draws.unshift(draw);

    if (draw.winners.fiveMatch.length === 0) {
      jackpotRollover = draw.prizePools.fiveMatch;
    } else {
      const perWinner = splitPrize(draw.prizePools.fiveMatch, draw.winners.fiveMatch.length);
      draw.winners.fiveMatch.forEach((userId) => {
        const user = this.getUser(userId);
        if (user) {
          user.totalWinnings += perWinner;
          user.payoutStatus = "pending";
        }
      });
      jackpotRollover = 0;
    }

    const fourWinnerShare = splitPrize(
      draw.prizePools.fourMatch,
      draw.winners.fourMatch.length,
    );
    const threeWinnerShare = splitPrize(
      draw.prizePools.threeMatch,
      draw.winners.threeMatch.length,
    );

    draw.winners.fourMatch.forEach((userId) => {
      const user = this.getUser(userId);
      if (user) {
        user.totalWinnings += fourWinnerShare;
        user.payoutStatus = "pending";
      }
    });

    draw.winners.threeMatch.forEach((userId) => {
      const user = this.getUser(userId);
      if (user) {
        user.totalWinnings += threeWinnerShare;
        user.payoutStatus = "pending";
      }
    });

    return draw;
  },
  listDraws(): DrawResult[] {
    return draws;
  },
  getRolloverJackpot(): number {
    return jackpotRollover;
  },
  uploadWinnerProof(payload: Omit<WinnerProof, "id" | "status">): WinnerProof {
    const proof: WinnerProof = {
      ...payload,
      id: `proof-${winnerProofs.length + 1}`,
      status: "pending",
    };
    winnerProofs.push(proof);
    return proof;
  },
  listWinnerProofs(): WinnerProof[] {
    return winnerProofs;
  },
  reviewWinnerProof(proofId: string, status: WinnerProofStatus): WinnerProof {
    const proof = winnerProofs.find((p) => p.id === proofId);
    if (!proof) throw new Error("Proof not found.");
    proof.status = status;
    return proof;
  },
};