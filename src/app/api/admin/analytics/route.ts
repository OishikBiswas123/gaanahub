import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { trackId, month, streams, downloads, likes, saves, revenue } = await request.json();

    if (!trackId || !month) {
      return NextResponse.json({ error: "trackId and month are required" }, { status: 400 });
    }

    const track = await prisma.track.findUnique({ where: { id: trackId } });
    if (!track) {
      return NextResponse.json({ error: "Track not found" }, { status: 404 });
    }

    const analytics = await prisma.trackAnalytics.upsert({
      where: { trackId_month: { trackId, month } },
      update: {
        streams: streams !== undefined ? Number(streams) : undefined,
        downloads: downloads !== undefined ? Number(downloads) : undefined,
        likes: likes !== undefined ? Number(likes) : undefined,
        saves: saves !== undefined ? Number(saves) : undefined,
        revenue: revenue !== undefined ? Number(revenue) : undefined,
      },
      create: {
        trackId,
        month,
        streams: Number(streams || 0),
        downloads: Number(downloads || 0),
        likes: Number(likes || 0),
        saves: Number(saves || 0),
        revenue: Number(revenue || 0),
      },
    });

    return NextResponse.json(analytics, { status: 201 });
  } catch (error) {
    console.error("Analytics update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}