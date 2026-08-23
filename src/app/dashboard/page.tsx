"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { LayoutDashboard, Upload, Music, Disc, User, Loader2, BarChart3, Wallet } from "lucide-react";

const sidebarItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Upload Track", href: "/dashboard/upload", icon: Upload },
  { label: "My Tracks", href: "/dashboard/tracks", icon: Music },
  { label: "My Albums", href: "/dashboard/albums", icon: Disc },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Revenue", href: "/dashboard/revenue", icon: Wallet },
  { label: "Profile", href: "/dashboard/profile", icon: User },
];

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({ tracks: 0, pending: 0, approved: 0 });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      fetch("/api/tracks")
        .then((r) => r.json())
        .then((data) => {
          const myTracks = data.filter((t: any) => t.artist?.slug);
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

  if (!session) return null;

  const isApproved = (session.user as any).isApproved;

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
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
    </div>
  );
}
