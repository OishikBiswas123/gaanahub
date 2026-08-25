"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Music, Loader2, CheckCircle, Clock, XCircle, Pencil, Trash2 } from "lucide-react";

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
  const { data: session } = useSession();
  const router = useRouter();
  const [tracks, setTracks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user) {
      fetch("/api/tracks/mine")
        .then((r) => r.json())
        .then((data) => { setTracks(data.tracks || []); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, [session]);

  const handleDelete = async (trackId: string) => {
    setDeleting(trackId);
    try {
      const res = await fetch(`/api/tracks/${trackId}`, { method: "DELETE" });
      if (res.ok) {
        setTracks((prev) => prev.filter((t) => t.id !== trackId));
        setConfirmDelete(null);
      }
    } catch {}
    setDeleting(null);
  };

  return (
    <div className="p-8">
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
                <div className="flex items-center gap-1">
                  {track.status !== "approved" && (
                    <a
                      href={`/dashboard/tracks/${track.id}/edit`}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </a>
                  )}
                  {confirmDelete === track.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(track.id)}
                        disabled={deleting === track.id}
                        className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded transition"
                      >
                        {deleting === track.id ? "..." : "Yes"}
                      </button>
                      <button
                        onClick={() => setConfirmDelete(null)}
                        className="px-2 py-1 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded transition"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDelete(track.id)}
                      className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded transition"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
