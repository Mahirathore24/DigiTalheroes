import { NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET() {
  return NextResponse.json({ proofs: db.listWinnerProofs() });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      userId: string;
      drawId: string;
      imageUrl: string;
    };

    const proof = db.uploadWinnerProof(body);
    return NextResponse.json({ proof });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      proofId: string;
      status: "approved" | "rejected";
    };

    const proof = db.reviewWinnerProof(body.proofId, body.status);
    return NextResponse.json({ proof });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}