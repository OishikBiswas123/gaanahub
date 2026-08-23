"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { Shield, Users, Music, Settings, Loader2, Save, Wallet, BarChart3 } from "lucide-react";

const sidebarItems = [
  { label: "Overview", href: "/admin", icon: Shield },
  { label: "Artists", href: "/admin/artists", icon: Users },
  { label: "Tracks", href: "/admin/tracks", icon: Music },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Payouts", href: "/admin/payouts", icon: Wallet },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const [settings, setSettings] = useState({
    platform_name: "Gaana Hub",
    allow_free_upload: "true",
    require_approval: "true",
    audio_fingerprint_service: "disabled",
    audd_api_token: "",
    max_upload_size_mb: "50",
    supported_formats: "wav,flac,mp3,aac",
    distribution_fee: "0",
    subscription_price: "0",
    royalty_split: "85",
    payout_threshold: "2000",
    contact_email: "",
    maintenance_mode: "false",
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (session && (session.user as any).role !== "admin") router.push("/dashboard");
  }, [status, session, router]);

  useEffect(() => {
    fetch("/api/settings").then((r) => r.json()).then((d) => {
      setSettings((prev) => ({ ...prev, ...d }));
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setLoading(true);
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaved(true);
    setLoading(false);
    setTimeout(() => setSaved(false), 3000);
  };

  if (status === "loading") return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  if (!session) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6">Platform Settings</h1>

        {saved && (
          <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg mb-6">
            Settings saved successfully!
          </div>
        )}

        <div className="max-w-2xl space-y-8">
          <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
            <h2 className="text-lg font-semibold mb-4">General</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Platform Name</label>
                <input type="text" value={settings.platform_name} onChange={(e) => setSettings({ ...settings, platform_name: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Contact Email</label>
                <input type="email" value={settings.contact_email} onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={settings.maintenance_mode === "true"} onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.checked ? "true" : "false" })} className="w-4 h-4 accent-red-500" />
                <label className="text-sm text-gray-400">Maintenance Mode</label>
              </div>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
            <h2 className="text-lg font-semibold mb-4">Upload & Distribution</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={settings.allow_free_upload === "true"} onChange={(e) => setSettings({ ...settings, allow_free_upload: e.target.checked ? "true" : "false" })} className="w-4 h-4 accent-red-500" />
                <label className="text-sm text-gray-400">Allow Free Uploads</label>
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={settings.require_approval === "true"} onChange={(e) => setSettings({ ...settings, require_approval: e.target.checked ? "true" : "false" })} className="w-4 h-4 accent-red-500" />
                <label className="text-sm text-gray-400">Require Admin Approval for Tracks</label>
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={settings.audio_fingerprint_service === "enabled"} onChange={(e) => setSettings({ ...settings, audio_fingerprint_service: e.target.checked ? "enabled" : "disabled" })} className="w-4 h-4 accent-red-500" />
                <label className="text-sm text-gray-400">External Audio Fingerprint Service</label>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">AudD API Token</label>
                <input
                  type="password"
                  value={settings.audd_api_token}
                  onChange={(e) => setSettings({ ...settings, audd_api_token: e.target.value })}
                  placeholder="Get a free token at dashboard.audd.io"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500"
                />
              </div>
              <p className="text-gray-500 text-xs -mt-2">
                When enabled, the security check calls a third-party worldwide song-matching service (e.g. Audd, ACRE2). Leave off to use only built-in ISRC/title/duplicate checks.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Max Upload Size (MB)</label>
                  <input type="number" value={settings.max_upload_size_mb} onChange={(e) => setSettings({ ...settings, max_upload_size_mb: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Supported Formats</label>
                  <input type="text" value={settings.supported_formats} onChange={(e) => setSettings({ ...settings, supported_formats: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
            <h2 className="text-lg font-semibold mb-4">Pricing & Royalties</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Distribution Fee ($)</label>
                  <input type="number" step="0.01" value={settings.distribution_fee} onChange={(e) => setSettings({ ...settings, distribution_fee: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Subscription Price ($/month)</label>
                  <input type="number" step="0.01" value={settings.subscription_price} onChange={(e) => setSettings({ ...settings, subscription_price: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Artist Royalty Split (%)</label>
                <input type="number" min="0" max="100" value={settings.royalty_split} onChange={(e) => setSettings({ ...settings, royalty_split: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
                <p className="text-gray-500 text-xs mt-1">Percentage of royalties that go to the artist. Platform keeps {100 - Number(settings.royalty_split)}%.</p>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Payout Threshold (₹)</label>
                <input type="number" min="0" value={settings.payout_threshold} onChange={(e) => setSettings({ ...settings, payout_threshold: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
                <p className="text-gray-500 text-xs mt-1">Minimum balance an artist must reach before they can request a payout (default ₹2000).</p>
              </div>
            </div>
          </div>

          <button onClick={handleSave} disabled={loading} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg font-medium transition disabled:opacity-50 flex items-center gap-2">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
