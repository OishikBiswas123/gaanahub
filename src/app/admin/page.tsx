"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Shield, Users, Music, Disc, Clock, CheckCircle, Settings } from "lucide-react";

export default function AdminPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin").then((r) => r.json()).then(setStats).catch(() => {});
  }, []);

  if (!stats) {
    return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-4 border-red-400 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="p-8">
        <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
            <Users className="w-6 h-6 text-red-400 mb-2" />
            <p className="text-2xl font-bold">{stats.totalUsers}</p>
            <p className="text-gray-400 text-xs">Total Users</p>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
            <Users className="w-6 h-6 text-blue-400 mb-2" />
            <p className="text-2xl font-bold">{stats.totalArtists}</p>
            <p className="text-gray-400 text-xs">Artists</p>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
            <Music className="w-6 h-6 text-green-400 mb-2" />
            <p className="text-2xl font-bold">{stats.totalTracks}</p>
            <p className="text-gray-400 text-xs">Total Tracks</p>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
            <Clock className="w-6 h-6 text-yellow-400 mb-2" />
            <p className="text-2xl font-bold">{stats.pendingTracks}</p>
            <p className="text-gray-400 text-xs">Pending Review</p>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
            <CheckCircle className="w-6 h-6 text-green-400 mb-2" />
            <p className="text-2xl font-bold">{stats.approvedTracks}</p>
            <p className="text-gray-400 text-xs">Approved</p>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
            <Disc className="w-6 h-6 text-pink-400 mb-2" />
            <p className="text-2xl font-bold">{stats.totalAlbums}</p>
            <p className="text-gray-400 text-xs">Albums</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/admin/artists" className="bg-gray-800/50 hover:bg-gray-800 rounded-xl p-6 border border-gray-700 transition">
            <Users className="w-8 h-8 text-red-400 mb-3" />
            <h3 className="text-lg font-semibold">Manage Artists</h3>
            <p className="text-gray-400 text-sm mt-1">Approve or reject artist registrations</p>
          </Link>
          <Link href="/admin/tracks" className="bg-gray-800/50 hover:bg-gray-800 rounded-xl p-6 border border-gray-700 transition">
            <Music className="w-8 h-8 text-red-400 mb-3" />
            <h3 className="text-lg font-semibold">Review Tracks</h3>
            <p className="text-gray-400 text-sm mt-1">Approve or reject submitted tracks</p>
          </Link>
          <Link href="/admin/settings" className="bg-gray-800/50 hover:bg-gray-800 rounded-xl p-6 border border-gray-700 transition">
            <Settings className="w-8 h-8 text-red-400 mb-3" />
            <h3 className="text-lg font-semibold">Platform Settings</h3>
            <p className="text-gray-400 text-sm mt-1">Configure pricing and platform options</p>
          </Link>
        </div>
    </div>
  );
}
