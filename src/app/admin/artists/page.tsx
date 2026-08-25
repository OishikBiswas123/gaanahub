"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

export default function AdminArtistsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [artists, setArtists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/artists").then((r) => r.json()).then((d) => { setArtists(d.artists || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const toggleApproval = async (userId: string, currentStatus: boolean) => {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: currentStatus ? "rejectUser" : "approveUser", userId }),
    });
    setArtists(artists.map((a) => a.userId === userId ? { ...a, user: { ...a.user, isApproved: !currentStatus } } : a));
  };

  return (
    <div className="p-8">
        <h1 className="text-3xl font-bold mb-6">Manage Artists</h1>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading...</div>
        ) : artists.length === 0 ? (
          <div className="text-center py-20 text-gray-400">No artists registered yet</div>
        ) : (
          <div className="space-y-3">
            {artists.map((artist) => (
              <div key={artist.id} className="bg-gray-800/50 rounded-lg p-4 flex items-center gap-4 border border-gray-700/50">
                {artist.avatar ? (
                  <img src={artist.avatar} alt={artist.name} className="w-12 h-12 rounded-full object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-lg">🎵</div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium">{artist.name}</h3>
                  <p className="text-gray-400 text-sm">{artist.user?.email}</p>
                </div>
                <div className="text-right text-sm text-gray-400">
                  <p>{artist._count?.tracks || 0} tracks · {artist._count?.albums || 0} albums</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-xs ${artist.user?.isApproved ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                    {artist.user?.isApproved ? "Approved" : "Pending"}
                  </span>
                  <button
                    onClick={() => toggleApproval(artist.userId, artist.user?.isApproved)}
                    className={`p-2 rounded-lg transition ${artist.user?.isApproved ? "hover:bg-red-500/20 text-red-400" : "hover:bg-green-500/20 text-green-400"}`}
                  >
                    {artist.user?.isApproved ? <XCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
