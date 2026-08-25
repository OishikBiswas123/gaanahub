import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { generateISRC } from "@/lib/utils";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const skip = (page - 1) * limit;

    const [tracks, total] = await Promise.all([
      prisma.track.findMany({
        where: { status: "approved" },
        include: {
          artist: { select: { name: true, slug: true, avatar: true } },
          album: { select: { title: true, slug: true, coverArt: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.track.count({ where: { status: "approved" } }),
    ]);

    return NextResponse.json({ tracks, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch tracks" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rlKey = `track-create:${(session.user as any).id}`;
    const { allowed, resetAt } = rateLimit(rlKey, 30, 60 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many track submissions. Try again later." },
        { status: 429, headers: { "Retry-After": String(Math.ceil((resetAt - Date.now()) / 1000)) } }
      );
    }

    const body = await request.json();
    const { title, isrc, isrcOption, genre, subGenre, mood, bpm, key, releaseDate, isExplicit, tags, lyrics, audioFile, coverArt, duration, albumId, countries, platforms, youtubeContentId, facebookAudio, instagramAudio, whatsappAudio, priceTier, releaseType, songLanguage, titleLanguage } = body;

    if (!title || !audioFile) {
      return NextResponse.json(
        { error: "Title and audio file are required" },
        { status: 400 }
      );
    }

    const finalIsrc = isrcOption === "generate" ? generateISRC() : isrc || null;

    const artist = await prisma.artist.findUnique({
      where: { userId: (session.user as any).id },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist profile not found" }, { status: 404 });
    }

    const slug = title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-") + "-" + Date.now().toString(36);

    const track = await prisma.track.create({
      data: {
        title,
        slug,
        isrc: finalIsrc,
        isrcOption: isrcOption || "manual",
        genre: genre || null,
        subGenre: subGenre || null,
        mood: mood || null,
        bpm: bpm ? parseInt(bpm) : null,
        key: key || null,
        releaseDate: releaseDate ? new Date(releaseDate) : null,
        isExplicit: isExplicit || false,
        tags: tags || null,
        lyrics: lyrics || null,
        countries: Array.isArray(countries) ? countries.join(",") : null,
        platforms: Array.isArray(platforms) ? platforms.join(",") : null,
        youtubeContentId: youtubeContentId || false,
        facebookAudio: facebookAudio !== false,
        instagramAudio: instagramAudio !== false,
        whatsappAudio: whatsappAudio !== false,
        priceTier: priceTier || "low",
        releaseType: releaseType || "fresh",
        songLanguage: songLanguage || null,
        titleLanguage: titleLanguage || null,
        audioFile,
        coverArt: coverArt || null,
        duration: duration || null,
        status: "pending",
        artistId: artist.id,
        userId: (session.user as any).id,
        albumId: albumId || null,
      },
    });

    return NextResponse.json(track, { status: 201 });
  } catch (error) {
    console.error("Track creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
