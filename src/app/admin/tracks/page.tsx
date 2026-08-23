"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { Shield, Users, Music, Settings, Loader2, CheckCircle, XCircle, Eye, ExternalLink, Wallet, BarChart3 } from "lucide-react";

const sidebarItems = [
  { label: "Overview", href: "/admin", icon: Shield },
  { label: "Artists", href: "/admin/artists", icon: Users },
  { label: "Tracks", href: "/admin/tracks", icon: Music },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Payouts", href: "/admin/payouts", icon: Wallet },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

function formatDuration(s: number | null) {
  if (!s) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export default function AdminTracksPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tracks, setTracks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (session && (session.user as any).role !== "admin") router.push("/dashboard");
  }, [status, session, router]);

  useEffect(() => {
    fetch("/api/admin/tracks").then((r) => r.json()).then((d) => { setTracks(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const updateStatus = async (trackId: string, newStatus: string) => {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "updateTrackStatus", trackId, status: newStatus }),
    });
    setTracks(tracks.map((t) => t.id === trackId ? { ...t, status: newStatus } : t));
  };

  const filtered = tracks.filter((t) => filter === "all" || t.status === filter);

  if (status === "loading") return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  if (!session) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Manage Tracks</h1>
          <div className="flex gap-2">
            {["all", "pending", "approved", "rejected"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-sm transition ${filter === f ? "bg-red-600 text-white" : "bg-gray-800 text-gray-400 hover:text-white"}`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
                {f === "pending" && ` (${tracks.filter((t) => t.status === "pending").length})`}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">No tracks found</div>
        ) : (
          <div className="space-y-3">
            {filtered.map((track) => (
              <div key={track.id} className="bg-gray-800/50 rounded-lg p-4 flex items-center gap-4 border border-gray-700/50">
                {track.coverArt ? (
                  <img src={track.coverArt} alt={track.title} className="w-14 h-14 rounded object-cover" />
                ) : (
                  <div className="w-14 h-14 rounded bg-gray-700 flex items-center justify-center text-2xl">🎵</div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium truncate">{track.title}</h3>
                  <p className="text-gray-400 text-sm">
                    {track.artist?.name} · {track.genre || "No genre"} · {formatDuration(track.duration)}
                  </p>
                  {track.isrc && <p className="text-gray-500 text-xs">ISRC: {track.isrc}</p>}
                </div>
                <span className={`px-2 py-1 rounded text-xs ${
                  track.status === "approved" ? "bg-green-500/20 text-green-400" :
                  track.status === "pending" ? "bg-yellow-500/20 text-yellow-400" :
                  "bg-red-500/20 text-red-400"
                }`}>
                  {track.status}
                </span>
                <div className="flex gap-1">
                  {track.status !== "approved" && (
                    <button onClick={() => updateStatus(track.id, "approved")} className="p-2 hover:bg-green-500/20 text-green-400 rounded-lg transition" title="Approve">
                      <CheckCircle className="w-5 h-5" />
                    </button>
                  )}
                  {track.status !== "rejected" && (
                    <button onClick={() => updateStatus(track.id, "rejected")} className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition" title="Reject">
                      <XCircle className="w-5 h-5" />
                    </button>
                  )}
                  {track.status === "approved" && (
                    <button onClick={() => updateStatus(track.id, "pending")} className="p-2 hover:bg-yellow-500/20 text-yellow-400 rounded-lg transition" title="Unpublish">
                      <Eye className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
