"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Disc, Loader2, Pencil, Trash2, X, Save } from "lucide-react";

export default function AlbumsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [albums, setAlbums] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", genre: "", description: "", type: "album" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: "", genre: "", description: "", type: "album" });
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user) {
      fetch("/api/albums/mine").then((r) => r.json()).then((d) => { setAlbums(d.albums || []); setLoading(false); }).catch(() => setLoading(false));
    }
  }, [session]);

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

  const handleEdit = (album: any) => {
    setEditingId(album.id);
    setEditForm({ title: album.title, genre: album.genre || "", description: album.description || "", type: album.type || "album" });
  };

  const handleSaveEdit = async (albumId: string) => {
    const res = await fetch(`/api/albums/${albumId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    if (res.ok) {
      setAlbums((prev) => prev.map((a) => a.id === albumId ? { ...a, ...editForm } : a));
      setEditingId(null);
    }
  };

  const handleDelete = async (albumId: string) => {
    setDeleting(albumId);
    const res = await fetch(`/api/albums/${albumId}`, { method: "DELETE" });
    if (res.ok) {
      setAlbums((prev) => prev.filter((a) => a.id !== albumId));
      setConfirmDelete(null);
    }
    setDeleting(null);
  };

  return (
    <div className="p-8">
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

                {editingId === album.id ? (
                  <div className="space-y-2">
                    <input type="text" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-1.5 text-white text-sm focus:outline-none focus:border-red-500" />
                    <div className="grid grid-cols-2 gap-2">
                      <select value={editForm.type} onChange={(e) => setEditForm({ ...editForm, type: e.target.value })} className="bg-gray-700 border border-gray-600 rounded px-3 py-1.5 text-white text-sm focus:outline-none focus:border-red-500">
                        <option value="album">Album</option>
                        <option value="ep">EP</option>
                        <option value="single">Single</option>
                      </select>
                      <input type="text" value={editForm.genre} onChange={(e) => setEditForm({ ...editForm, genre: e.target.value })} placeholder="Genre" className="bg-gray-700 border border-gray-600 rounded px-3 py-1.5 text-white text-sm focus:outline-none focus:border-red-500" />
                    </div>
                    <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={2} className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-1.5 text-white text-sm focus:outline-none focus:border-red-500" />
                    <div className="flex gap-2">
                      <button onClick={() => handleSaveEdit(album.id)} className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-xs transition"><Save className="w-3 h-3" /> Save</button>
                      <button onClick={() => setEditingId(null)} className="flex items-center gap-1 bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded text-xs transition"><X className="w-3 h-3" /> Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-medium truncate">{album.title}</h3>
                        <p className="text-gray-400 text-sm capitalize">{album.type} · {album.genre || "No genre"}</p>
                        <p className="text-gray-500 text-xs mt-1">{album.tracks?.length || 0} tracks</p>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        <button onClick={() => handleEdit(album)} className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition" title="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                        {confirmDelete === album.id ? (
                          <div className="flex gap-1">
                            <button onClick={() => handleDelete(album.id)} disabled={deleting === album.id} className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white text-xs rounded transition">{deleting === album.id ? "..." : "Yes"}</button>
                            <button onClick={() => setConfirmDelete(null)} className="px-2 py-0.5 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded transition">No</button>
                          </div>
                        ) : (
                          <button onClick={() => setConfirmDelete(album.id)} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded transition" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
