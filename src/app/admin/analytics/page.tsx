"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { Shield, Users, Music, Settings, Wallet, BarChart3, Loader2, Save } from "lucide-react";

const sidebarItems = [
  { label: "Overview", href: "/admin", icon: Shield },
  { label: "Artists", href: "/admin/artists", icon: Users },
  { label: "Tracks", href: "/admin/tracks", icon: Music },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Payouts", href: "/admin/payouts", icon: Wallet },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminAnalyticsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tracks, setTracks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    trackId: "",
    month: new Date().toISOString().slice(0, 7),
    streams: "0",
    downloads: "0",
    likes: "0",
    saves: "0",
    revenue: "0",
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (session && (session.user as any).role !== "admin") router.push("/dashboard");
  }, [status, session, router]);

  useEffect(() => {
    fetch("/api/admin/tracks").then((r) => r.json()).then((d) => {
      setTracks(d);
      if (d.length > 0) setForm((f) => ({ ...f, trackId: d[0].id }));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.trackId) { alert("Select a track"); return; }
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/admin/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        trackId: form.trackId,
        month: form.month,
        streams: Number(form.streams),
        downloads: Number(form.downloads),
        likes: Number(form.likes),
        saves: Number(form.saves),
        revenue: Number(form.revenue),
      }),
    });
    if (res.ok) setSaved(true);
    else alert("Failed to save analytics");
    setSaving(false);
  };

  if (status === "loading") return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  if (!session) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6">Record Track Analytics</h1>
        <p className="text-gray-400 mb-6">Enter the monthly performance data for a track. This feeds the artist analytics and revenue dashboard.</p>

        {saved && (
          <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg mb-6">
            Analytics saved successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Track</label>
            <select value={form.trackId} onChange={(e) => setForm({ ...form, trackId: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500">
              {tracks.length === 0 && <option value="">No tracks available</option>}
              {tracks.map((t) => (
                <option key={t.id} value={t.id}>{t.title} — {t.artist?.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Month</label>
            <input
              type="month"
              value={form.month}
              onChange={(e) => setForm({ ...form, month: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Streams</label>
              <input type="number" min="0" value={form.streams} onChange={(e) => setForm({ ...form, streams: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Downloads</label>
              <input type="number" min="0" value={form.downloads} onChange={(e) => setForm({ ...form, downloads: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Likes</label>
              <input type="number" min="0" value={form.likes} onChange={(e) => setForm({ ...form, likes: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Saves</label>
              <input type="number" min="0" value={form.saves} onChange={(e) => setForm({ ...form, saves: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Revenue (₹)</label>
              <input type="number" min="0" step="0.01" value={form.revenue} onChange={(e) => setForm({ ...form, revenue: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
          </div>

          <button type="submit" disabled={saving} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg font-medium transition disabled:opacity-50 flex items-center gap-2">
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Analytics
          </button>
        </form>
      </div>
    </div>
  );
}