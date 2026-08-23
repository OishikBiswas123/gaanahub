"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { LayoutDashboard, Upload, Music, Disc, User, Loader2, Save, BarChart3, Wallet } from "lucide-react";

const sidebarItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Upload Track", href: "/dashboard/upload", icon: Upload },
  { label: "My Tracks", href: "/dashboard/tracks", icon: Music },
  { label: "My Albums", href: "/dashboard/albums", icon: Disc },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Revenue", href: "/dashboard/revenue", icon: Wallet },
  { label: "Profile", href: "/dashboard/profile", icon: User },
];

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [artist, setArtist] = useState<any>(null);

  const [form, setForm] = useState({
    name: "", bio: "", website: "", instagram: "", twitter: "", spotify: "",
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      fetch("/api/admin/artists")
        .then((r) => r.json())
        .then((data) => {
          const my = data.find((a: any) => a.user?.email === session.user?.email);
          if (my) {
            setArtist(my);
            setForm({
              name: my.name || "",
              bio: my.bio || "",
              website: my.website || "",
              instagram: my.instagram || "",
              twitter: my.twitter || "",
              spotify: my.spotify || "",
            });
          }
        })
        .catch(() => {});
    }
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "updateProfile", ...form }),
      });
      if (res.ok) setSaved(true);
    } catch {}
    setLoading(false);
  };

  if (status === "loading") return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  if (!session) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6">Artist Profile</h1>

        {saved && (
          <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg mb-6">
            Profile updated successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Artist/Stage Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Bio</label>
            <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={4} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" placeholder="Tell us about yourself..." />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Website</label>
              <input type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" placeholder="https://..." />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Spotify Profile</label>
              <input type="url" value={form.spotify} onChange={(e) => setForm({ ...form, spotify: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" placeholder="https://open.spotify.com/artist/..." />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Instagram</label>
              <input type="url" value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" placeholder="https://instagram.com/..." />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Twitter/X</label>
              <input type="url" value={form.twitter} onChange={(e) => setForm({ ...form, twitter: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" placeholder="https://x.com/..." />
            </div>
          </div>

          <button type="submit" disabled={loading} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg font-medium transition disabled:opacity-50 flex items-center gap-2">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}
