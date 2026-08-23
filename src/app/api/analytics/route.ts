import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const artist = await prisma.artist.findUnique({
      where: { userId: (session.user as any).id },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    const tracks = await prisma.track.findMany({
      where: { artistId: artist.id },
      include: {
        analytics: {
          orderBy: { month: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const monthly = await prisma.trackAnalytics.findMany({
      where: { track: { artistId: artist.id } },
      orderBy: { month: "asc" },
    });

    const monthlyAgg: Record<string, { month: string; streams: number; downloads: number; likes: number; saves: number; revenue: number }> = {};

    monthly.forEach((m) => {
      if (!monthlyAgg[m.month]) {
        monthlyAgg[m.month] = { month: m.month, streams: 0, downloads: 0, likes: 0, saves: 0, revenue: 0 };
      }
      monthlyAgg[m.month].streams += m.streams;
      monthlyAgg[m.month].downloads += m.downloads;
      monthlyAgg[m.month].likes += m.likes;
      monthlyAgg[m.month].saves += m.saves;
      monthlyAgg[m.month].revenue += m.revenue;
    });

    const totals = {
      streams: Object.values(monthlyAgg).reduce((a, b) => a + b.streams, 0),
      downloads: Object.values(monthlyAgg).reduce((a, b) => a + b.downloads, 0),
      likes: Object.values(monthlyAgg).reduce((a, b) => a + b.likes, 0),
      saves: Object.values(monthlyAgg).reduce((a, b) => a + b.saves, 0),
      revenue: Object.values(monthlyAgg).reduce((a, b) => a + b.revenue, 0),
    };

    const trackStats = tracks.map((t) => ({
      id: t.id,
      title: t.title,
      slug: t.slug,
      coverArt: t.coverArt,
      status: t.status,
      streams: t.analytics.reduce((a, b) => a + b.streams, 0),
      downloads: t.analytics.reduce((a, b) => a + b.downloads, 0),
      likes: t.analytics.reduce((a, b) => a + b.likes, 0),
      saves: t.analytics.reduce((a, b) => a + b.saves, 0),
      revenue: t.analytics.reduce((a, b) => a + b.revenue, 0),
    }));

    return NextResponse.json({
      totals,
      monthly: Object.values(monthlyAgg).sort((a, b) => a.month.localeCompare(b.month)),
      tracks: trackStats,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}