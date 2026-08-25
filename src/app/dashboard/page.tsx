"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Upload, Music, User, Loader2 } from "lucide-react";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({ tracks: 0, pending: 0, approved: 0 });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      fetch("/api/tracks/mine?limit=100")
        .then((r) => r.json())
        .then((data) => {
          const myTracks = data.tracks || [];
          setStats({
            tracks: myTracks.length,
            pending: myTracks.filter((t: any) => t.status === "pending").length,
            approved: myTracks.filter((t: any) => t.status === "approved").length,
          });
        })
        .catch(() => {});
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 text-red-400 animate-spin" />
      </div>
    );
  }

  if (!session) {
    router.push("/login");
    return null;
  }

  const isApproved = (session.user as any).isApproved;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-2">Welcome, {session.user?.name}</h1>
      {!isApproved && (
        <div className="bg-yellow-500/10 border border-yellow-500/50 text-yellow-400 px-4 py-3 rounded-lg mb-6">
          Your account is pending approval. You can set up your profile while waiting.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <p className="text-gray-400 text-sm">Total Tracks</p>
          <p className="text-3xl font-bold mt-1">{stats.tracks}</p>
        </div>
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <p className="text-gray-400 text-sm">Pending Review</p>
          <p className="text-3xl font-bold mt-1 text-yellow-400">{stats.pending}</p>
        </div>
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <p className="text-gray-400 text-sm">Approved & Live</p>
          <p className="text-3xl font-bold mt-1 text-green-400">{stats.approved}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/dashboard/upload" className="bg-gray-800/50 hover:bg-gray-800 rounded-xl p-6 border border-gray-700 transition group">
          <Upload className="w-8 h-8 text-red-400 mb-3 group-hover:scale-110 transition" />
          <h3 className="text-lg font-semibold">Upload New Track</h3>
          <p className="text-gray-400 text-sm mt-1">Upload audio files with metadata for distribution</p>
        </Link>
        <Link href="/dashboard/profile" className="bg-gray-800/50 hover:bg-gray-800 rounded-xl p-6 border border-gray-700 transition group">
          <User className="w-8 h-8 text-red-400 mb-3 group-hover:scale-110 transition" />
          <h3 className="text-lg font-semibold">Edit Profile</h3>
          <p className="text-gray-400 text-sm mt-1">Update your artist profile and social links</p>
        </Link>
      </div>
    </div>
  );
}
