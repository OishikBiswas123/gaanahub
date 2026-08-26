import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const artist = await prisma.artist.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        bio: true,
        avatar: true,
        website: true,
        instagram: true,
        twitter: true,
        spotify: true,
        verified: true,
        createdAt: true,
      },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    const tracks = await prisma.track.findMany({
      where: {
        artistId: artist.id,
        status: "approved",
      },
      include: {
        album: { select: { title: true, slug: true, coverArt: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ artist, tracks });
  } catch (error) {
    console.error("Artist fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch artist" }, { status: 500 });
  }
}
