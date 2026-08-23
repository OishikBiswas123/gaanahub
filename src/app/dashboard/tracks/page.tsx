"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { LayoutDashboard, Upload, Music, Disc, User, Loader2, CheckCircle, Clock, XCircle, BarChart3, Wallet } from "lucide-react";

const sidebarItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Upload Track", href: "/dashboard/upload", icon: Upload },
  { label: "My Tracks", href: "/dashboard/tracks", icon: Music },
  { label: "My Albums", href: "/dashboard/albums", icon: Disc },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Revenue", href: "/dashboard/revenue", icon: Wallet },
  { label: "Profile", href: "/dashboard/profile", icon: User },
];

function formatDuration(s: number | null) {
  if (!s) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

const statusIcon = (status: string) => {
  switch (status) {
    case "approved": return <CheckCircle className="w-4 h-4 text-green-400" />;
    case "pending": return <Clock className="w-4 h-4 text-yellow-400" />;
    case "rejected": return <XCircle className="w-4 h-4 text-red-400" />;
    default: return <Clock className="w-4 h-4 text-gray-400" />;
  }
};

export default function MyTracksPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tracks, setTracks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      fetch("/api/tracks")
        .then((r) => r.json())
        .then((data) => { setTracks(data); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, [session]);

  if (status === "loading") return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  if (!session) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">My Tracks</h1>
          <a href="/dashboard/upload" className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition">Upload New</a>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading...</div>
        ) : tracks.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Music className="w-12 h-12 mx-auto mb-4 text-gray-600" />
            <p className="text-lg">No tracks yet</p>
            <a href="/dashboard/upload" className="text-red-400 hover:text-red-300 text-sm mt-2 inline-block">Upload your first track</a>
          </div>
        ) : (
          <div className="space-y-3">
            {tracks.map((track) => (
              <div key={track.id} className="bg-gray-800/50 rounded-lg p-4 flex items-center gap-4 border border-gray-700/50 hover:bg-gray-800 transition">
                {track.coverArt ? (
                  <img src={track.coverArt} alt={track.title} className="w-14 h-14 rounded object-cover" />
                ) : (
                  <div className="w-14 h-14 rounded bg-gray-700 flex items-center justify-center text-2xl">🎵</div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium truncate">{track.title}</h3>
                  <p className="text-gray-400 text-sm">{track.genre || "No genre"} · {formatDuration(track.duration)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {statusIcon(track.status)}
                  <span className="text-sm text-gray-400 capitalize">{track.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
