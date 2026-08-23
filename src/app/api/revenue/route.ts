import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export const PAYOUT_THRESHOLD = 2000;

async function getArtistData(userId: string) {
  const artist = await prisma.artist.findUnique({
    where: { userId },
    include: {
      tracks: {
        include: { analytics: true },
      },
      payouts: true,
    },
  });
  return artist;
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const artist = await getArtistData((session.user as any).id);

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    const totalRevenue = artist.tracks.reduce(
      (sum, t) => sum + t.analytics.reduce((a, b) => a + b.revenue, 0),
      0
    );

    const requestedPayouts = artist.payouts
      .filter((p) => p.status !== "rejected")
      .reduce((sum, p) => sum + p.amount, 0);

    const paidOut = artist.payouts
      .filter((p) => p.status === "paid")
      .reduce((sum, p) => sum + p.amount, 0);

    const availableBalance = Math.max(0, totalRevenue - requestedPayouts);

    const settings = await prisma.platformSettings.findUnique({
      where: { key: "payout_threshold" },
    });
    const threshold = settings ? Number(settings.value) || PAYOUT_THRESHOLD : PAYOUT_THRESHOLD;

    return NextResponse.json({
      totalRevenue,
      paidOut,
      availableBalance,
      threshold,
      progressPercent: Math.min(100, Math.round((availableBalance / threshold) * 100)),
      payouts: artist.payouts.sort(
        (a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()
      ),
    });
  } catch (error) {
    console.error("Revenue error:", error);
    return NextResponse.json(
      { error: "Failed to fetch revenue" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const artist = await getArtistData(userId);

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const { bankName, accountHolder, accountNumber, ifscCode, upiId, panNumber } = body;

    if (!bankName || !accountHolder || !accountNumber || !ifscCode) {
      return NextResponse.json(
        { error: "Bank name, account holder name, account number, and IFSC code are required" },
        { status: 400 }
      );
    }

    const totalRevenue = artist.tracks.reduce(
      (sum, t) => sum + t.analytics.reduce((a, b) => a + b.revenue, 0),
      0
    );

    const requestedPayouts = artist.payouts
      .filter((p) => p.status !== "rejected")
      .reduce((sum, p) => sum + p.amount, 0);

    const availableBalance = Math.max(0, totalRevenue - requestedPayouts);

    const settings = await prisma.platformSettings.findUnique({
      where: { key: "payout_threshold" },
    });
    const threshold = settings ? Number(settings.value) || PAYOUT_THRESHOLD : PAYOUT_THRESHOLD;

    if (availableBalance < threshold) {
      return NextResponse.json(
        { error: `Available balance (₹${availableBalance}) is below the payout threshold of ₹${threshold}` },
        { status: 400 }
      );
    }

    const payout = await prisma.payout.create({
      data: {
        artistId: artist.id,
        userId,
        amount: availableBalance,
        status: "pending",
        bankName,
        accountHolder,
        accountNumber,
        ifscCode,
        upiId: upiId || null,
        panNumber: panNumber || null,
      },
    });

    return NextResponse.json(payout, { status: 201 });
  } catch (error) {
    console.error("Payout request error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}