import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payouts = await prisma.payout.findMany({
      include: {
        artist: { select: { name: true, slug: true, avatar: true } },
        user: { select: { email: true } },
      },
      orderBy: { requestedAt: "desc" },
    });

    return NextResponse.json(payouts);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch payouts" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { payoutId, status } = await request.json();

    if (!payoutId || !["paid", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const payout = await prisma.payout.update({
      where: { id: payoutId },
      data: {
        status,
        paidAt: status === "paid" ? new Date() : null,
      },
    });

    return NextResponse.json(payout);
  } catch (error) {
    console.error("Payout update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}