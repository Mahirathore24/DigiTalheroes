import { NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const { userId } = await params;
  const user = db.getUser(userId);

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const charity = db.listCharities().find((c) => c.id === user.selectedCharityId) ?? null;
  const draws = db.listDraws();

  return NextResponse.json({
    user,
    charity,
    draws,
    proofs: db.listWinnerProofs().filter((p) => p.userId === userId),
  });
}