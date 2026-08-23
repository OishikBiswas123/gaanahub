import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const artists = await prisma.artist.findMany({
      include: {
        user: {
          select: { email: true, isApproved: true, createdAt: true },
        },
        _count: {
          select: { tracks: true, albums: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(artists);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch artists" },
      { status: 500 }
    );
  }
}
