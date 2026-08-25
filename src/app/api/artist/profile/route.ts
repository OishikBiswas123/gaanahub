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
      include: {
        user: {
          select: { email: true, createdAt: true },
        },
      },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist profile not found" }, { status: 404 });
    }

    return NextResponse.json(artist);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, bio, website, instagram, twitter, spotify } = body;

    const artist = await prisma.artist.findUnique({
      where: { userId: (session.user as any).id },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist profile not found" }, { status: 404 });
    }

    const updated = await prisma.artist.update({
      where: { id: artist.id },
      data: {
        ...(name !== undefined && { name }),
        ...(bio !== undefined && { bio }),
        ...(website !== undefined && { website }),
        ...(instagram !== undefined && { instagram }),
        ...(twitter !== undefined && { twitter }),
        ...(spotify !== undefined && { spotify }),
      },
    });

    if (name !== undefined) {
      await prisma.user.update({
        where: { id: (session.user as any).id },
        data: { name },
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
