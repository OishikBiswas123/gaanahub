"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { Shield, Users, Music, Disc, Clock, CheckCircle, Settings, Loader2, Wallet, BarChart3 } from "lucide-react";

const sidebarItems = [
  { label: "Overview", href: "/admin", icon: Shield },
  { label: "Artists", href: "/admin/artists", icon: Users },
  { label: "Tracks", href: "/admin/tracks", icon: Music },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Payouts", href: "/admin/payouts", icon: Wallet },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (session && (session.user as any).role !== "admin") router.push("/dashboard");
  }, [status, session, router]);

  useEffect(() => {
    fetch("/api/admin").then((r) => r.json()).then(setStats).catch(() => {});
  }, []);

  if (status === "loading" || !stats) {
    return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  }
  if (!session) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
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
    </div>
  );
}
