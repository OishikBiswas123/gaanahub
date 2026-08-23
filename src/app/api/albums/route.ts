import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const albums = await prisma.album.findMany({
      include: {
        artist: {
          select: { name: true, slug: true, avatar: true },
        },
        tracks: {
          where: { status: "approved" },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(albums);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch albums" },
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

    const body = await request.json();
    const { title, coverArt, releaseDate, genre, description, type } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const artist = await prisma.artist.findUnique({
      where: { userId: (session.user as any).id },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    const slug = title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-") + "-" + Date.now().toString(36);

    const album = await prisma.album.create({
      data: {
        title,
        slug,
        coverArt: coverArt || null,
        releaseDate: releaseDate ? new Date(releaseDate) : null,
        genre: genre || null,
        description: description || null,
        type: type || "album",
        artistId: artist.id,
      },
    });

    return NextResponse.json(album, { status: 201 });
  } catch (error) {
    console.error("Album creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
