import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const skip = (page - 1) * limit;
    const userId = (session.user as any).id;

    const artist = await prisma.artist.findUnique({ where: { userId } });
    if (!artist) return NextResponse.json({ albums: [], total: 0, page: 1, totalPages: 0 });

    const [albums, total] = await Promise.all([
      prisma.album.findMany({
        where: { artistId: artist.id },
        include: { tracks: { orderBy: { createdAt: "asc" } } },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.album.count({ where: { artistId: artist.id } }),
    ]);

    return NextResponse.json({ albums, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch albums" }, { status: 500 });
  }
}
