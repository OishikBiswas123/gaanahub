"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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

export default function AlbumsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [albums, setAlbums] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", genre: "", description: "", type: "album" });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    fetch("/api/albums").then((r) => r.json()).then((d) => { setAlbums(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const createAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/albums", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const album = await res.json();
      setAlbums([album, ...albums]);
      setShowForm(false);
      setForm({ title: "", genre: "", description: "", type: "album" });
    }
  };

  if (status === "loading") return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  if (!session) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">My Albums</h1>
          <button onClick={() => setShowForm(!showForm)} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition">
            {showForm ? "Cancel" : "Create Album"}
          </button>
        </div>

        {showForm && (
          <form onSubmit={createAlbum} className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 mb-6 max-w-xl space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Album Title *</label>
              <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500">
                  <option value="album">Album</option>
                  <option value="ep">EP</option>
                  <option value="single">Single</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Genre</label>
                <input type="text" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
            <button type="submit" className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition">Create</button>
          </form>
        )}

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading...</div>
        ) : albums.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Disc className="w-12 h-12 mx-auto mb-4 text-gray-600" />
            <p className="text-lg">No albums yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {albums.map((album) => (
              <div key={album.id} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                {album.coverArt ? (
                  <img src={album.coverArt} alt={album.title} className="w-full aspect-square rounded-lg object-cover mb-3" />
                ) : (
                  <div className="w-full aspect-square rounded-lg bg-gray-700 flex items-center justify-center mb-3 text-4xl">💿</div>
                )}
                <h3 className="text-white font-medium">{album.title}</h3>
                <p className="text-gray-400 text-sm capitalize">{album.type} · {album.genre || "No genre"}</p>
                <p className="text-gray-500 text-xs mt-1">{album.tracks?.length || 0} tracks</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
