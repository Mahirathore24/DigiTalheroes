import { NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  try {
    const body = (await request.json()) as {
      charityId: string;
      charityPercent: number;
    };
    const { userId } = await params;
    const user = db.updateUserCharity(userId, body.charityId, body.charityPercent);
    return NextResponse.json({ user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}