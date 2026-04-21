import { NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  try {
    const body = (await request.json()) as {
      plan: "monthly" | "yearly";
      status: "active" | "inactive" | "lapsed" | "cancelled";
    };
    const { userId } = await params;
    const user = db.updateSubscription(userId, body);
    return NextResponse.json({ user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}