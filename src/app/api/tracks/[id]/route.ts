import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const track = await prisma.track.findUnique({
      where: { id },
      include: {
        artist: { select: { name: true, slug: true, avatar: true, userId: true } },
        album: { select: { title: true, slug: true, coverArt: true } },
      },
    });

    if (!track) {
      return NextResponse.json({ error: "Track not found" }, { status: 404 });
    }

    if (track.status !== "approved") {
      const session = await auth();
      if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const userId = (session.user as any).id;
      const isAdmin = (session.user as any).role === "admin";
      if (track.userId !== userId && !isAdmin) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    return NextResponse.json(track);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch track" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const track = await prisma.track.findUnique({ where: { id } });

    if (!track) {
      return NextResponse.json({ error: "Track not found" }, { status: 404 });
    }

    const userId = (session.user as any).id;
    const isAdmin = (session.user as any).role === "admin";

    if (track.userId !== userId && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!isAdmin && track.status === "approved") {
      return NextResponse.json(
        { error: "Cannot edit an approved track. Contact admin to unpublish first." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      title, isrc, genre, subGenre, mood, bpm, key, releaseDate,
      isExplicit, tags, lyrics, countries, platforms,
      youtubeContentId, facebookAudio, instagramAudio, whatsappAudio,
      priceTier, releaseType, songLanguage, titleLanguage, coverArt, albumId,
    } = body;

    const updateData: Record<string, any> = {};

    if (title !== undefined) updateData.title = title;
    if (isrc !== undefined) updateData.isrc = isrc;
    if (genre !== undefined) updateData.genre = genre;
    if (subGenre !== undefined) updateData.subGenre = subGenre;
    if (mood !== undefined) updateData.mood = mood;
    if (bpm !== undefined) updateData.bpm = bpm ? parseInt(bpm) : null;
    if (key !== undefined) updateData.key = key;
    if (releaseDate !== undefined) updateData.releaseDate = releaseDate ? new Date(releaseDate) : null;
    if (isExplicit !== undefined) updateData.isExplicit = isExplicit;
    if (tags !== undefined) updateData.tags = tags;
    if (lyrics !== undefined) updateData.lyrics = lyrics;
    if (countries !== undefined) updateData.countries = Array.isArray(countries) ? countries.join(",") : countries;
    if (platforms !== undefined) updateData.platforms = Array.isArray(platforms) ? platforms.join(",") : platforms;
    if (youtubeContentId !== undefined) updateData.youtubeContentId = youtubeContentId;
    if (facebookAudio !== undefined) updateData.facebookAudio = facebookAudio;
    if (instagramAudio !== undefined) updateData.instagramAudio = instagramAudio;
    if (whatsappAudio !== undefined) updateData.whatsappAudio = whatsappAudio;
    if (priceTier !== undefined) updateData.priceTier = priceTier;
    if (releaseType !== undefined) updateData.releaseType = releaseType;
    if (songLanguage !== undefined) updateData.songLanguage = songLanguage;
    if (titleLanguage !== undefined) updateData.titleLanguage = titleLanguage;
    if (coverArt !== undefined) updateData.coverArt = coverArt;
    if (albumId !== undefined) updateData.albumId = albumId || null;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    if (!isAdmin) {
      updateData.status = "pending";
    }

    const updated = await prisma.track.update({ where: { id }, data: updateData });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Track update error:", error);
    return NextResponse.json({ error: "Failed to update track" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const track = await prisma.track.findUnique({ where: { id } });

    if (!track) {
      return NextResponse.json({ error: "Track not found" }, { status: 404 });
    }

    const userId = (session.user as any).id;
    const isAdmin = (session.user as any).role === "admin";

    if (track.userId !== userId && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.track.delete({ where: { id } });

    return NextResponse.json({ message: "Track deleted" });
  } catch (error) {
    console.error("Track delete error:", error);
    return NextResponse.json({ error: "Failed to delete track" }, { status: 500 });
  }
}
