import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const album = await prisma.album.findUnique({
      where: { id },
      include: {
        artist: { select: { name: true, slug: true, avatar: true, userId: true } },
        tracks: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!album) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }

    return NextResponse.json(album);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch album" }, { status: 500 });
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
    const album = await prisma.album.findUnique({
      where: { id },
      include: { artist: true },
    });

    if (!album) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }

    const userId = (session.user as any).id;
    const isAdmin = (session.user as any).role === "admin";

    if (album.artist.userId !== userId && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { title, coverArt, releaseDate, genre, description, type } = body;

    const updateData: Record<string, any> = {};
    if (title !== undefined) updateData.title = title;
    if (coverArt !== undefined) updateData.coverArt = coverArt;
    if (releaseDate !== undefined) updateData.releaseDate = releaseDate ? new Date(releaseDate) : null;
    if (genre !== undefined) updateData.genre = genre;
    if (description !== undefined) updateData.description = description;
    if (type !== undefined) updateData.type = type;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    const updated = await prisma.album.update({ where: { id }, data: updateData });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Album update error:", error);
    return NextResponse.json({ error: "Failed to update album" }, { status: 500 });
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
    const album = await prisma.album.findUnique({
      where: { id },
      include: { artist: true },
    });

    if (!album) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }

    const userId = (session.user as any).id;
    const isAdmin = (session.user as any).role === "admin";

    if (album.artist.userId !== userId && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.track.updateMany({
      where: { albumId: id },
      data: { albumId: null },
    });

    await prisma.album.delete({ where: { id } });

    return NextResponse.json({ message: "Album deleted" });
  } catch (error) {
    console.error("Album delete error:", error);
    return NextResponse.json({ error: "Failed to delete album" }, { status: 500 });
  }
}
