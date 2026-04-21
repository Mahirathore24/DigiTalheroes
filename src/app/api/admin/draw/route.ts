import { NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET() {
  return NextResponse.json({
    draws: db.listDraws(),
    jackpotRollover: db.getRolloverJackpot(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      monthKey: string;
      mode: "random" | "algorithmic";
      publish: boolean;
    };

    const draw = db.runMonthlyDraw({
      monthKey: body.monthKey,
      mode: body.mode,
      publish: body.publish,
    });

    return NextResponse.json({ draw, jackpotRollover: db.getRolloverJackpot() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}