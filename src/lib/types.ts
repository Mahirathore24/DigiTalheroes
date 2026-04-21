export type SubscriptionPlan = "monthly" | "yearly";

export type SubscriptionStatus = "active" | "inactive" | "lapsed" | "cancelled";

export type DrawMode = "random" | "algorithmic";

export type WinnerProofStatus = "pending" | "approved" | "rejected";

export type PaymentStatus = "pending" | "paid";

export interface Subscription {
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  startedAt: string;
  renewalDate: string;
  charityPercent: number;
}

export interface ScoreEntry {
  value: number;
  date: string;
  createdAt: string;
}

export interface Charity {
  id: string;
  name: string;
  description: string;
  events: string[];
  featured: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  selectedCharityId: string;
  subscription: Subscription;
  scores: ScoreEntry[];
  totalWinnings: number;
  payoutStatus: PaymentStatus;
}

export interface DrawResult {
  id: string;
  monthKey: string;
  mode: DrawMode;
  numbers: number[];
  published: boolean;
  prizePools: {
    fiveMatch: number;
    fourMatch: number;
    threeMatch: number;
  };
  winners: {
    fiveMatch: string[];
    fourMatch: string[];
    threeMatch: string[];
  };
}

export interface WinnerProof {
  id: string;
  userId: string;
  drawId: string;
  imageUrl: string;
  status: WinnerProofStatus;
}