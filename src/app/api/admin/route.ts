import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [totalUsers, totalArtists, totalTracks, pendingTracks, approvedTracks, totalAlbums] = await Promise.all([
      prisma.user.count(),
      prisma.artist.count(),
      prisma.track.count(),
      prisma.track.count({ where: { status: "pending" } }),
      prisma.track.count({ where: { status: "approved" } }),
      prisma.album.count(),
    ]);

    return NextResponse.json({
      totalUsers,
      totalArtists,
      totalTracks,
      pendingTracks,
      approvedTracks,
      totalAlbums,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { action, userId, trackId, status } = await request.json();

    if (action === "approveUser") {
      await prisma.user.update({
        where: { id: userId },
        data: { isApproved: true },
      });
      return NextResponse.json({ message: "User approved" });
    }

    if (action === "rejectUser") {
      await prisma.user.update({
        where: { id: userId },
        data: { isApproved: false },
      });
      return NextResponse.json({ message: "User rejected" });
    }

    if (action === "updateTrackStatus") {
      await prisma.track.update({
        where: { id: trackId },
        data: { status },
      });
      return NextResponse.json({ message: "Track updated" });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
