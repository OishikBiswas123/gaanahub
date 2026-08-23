"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { LayoutDashboard, Upload, Music, Disc, User, Loader2, BarChart3, Wallet } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";

const sidebarItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Upload Track", href: "/dashboard/upload", icon: Upload },
  { label: "My Tracks", href: "/dashboard/tracks", icon: Music },
  { label: "My Albums", href: "/dashboard/albums", icon: Disc },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Revenue", href: "/dashboard/revenue", icon: Wallet },
  { label: "Profile", href: "/dashboard/profile", icon: User },
];

function formatNumber(n: number) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return n.toString();
}

export default function AnalyticsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (status === "loading") return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  if (!session) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6">Song Performance Analytics</h1>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading...</div>
        ) : !data || data.error ? (
          <div className="text-center py-20 text-gray-400">No analytics data available yet</div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
                <p className="text-gray-400 text-sm">Total Streams</p>
                <p className="text-3xl font-bold mt-1 text-red-400">{formatNumber(data.totals.streams)}</p>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
                <p className="text-gray-400 text-sm">Downloads</p>
                <p className="text-3xl font-bold mt-1 text-blue-400">{formatNumber(data.totals.downloads)}</p>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
                <p className="text-gray-400 text-sm">Likes & Saves</p>
                <p className="text-3xl font-bold mt-1 text-green-400">{formatNumber(data.totals.likes + data.totals.saves)}</p>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
                <p className="text-gray-400 text-sm">Revenue (₹)</p>
                <p className="text-3xl font-bold mt-1 text-amber-400">₹{formatNumber(data.totals.revenue)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                <h2 className="text-lg font-semibold mb-4">Streams by Month</h2>
                {data.monthly.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={data.monthly}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                      <YAxis stroke="#9ca3af" fontSize={12} />
                      <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: 8 }} />
                      <Bar dataKey="streams" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 text-center py-10">No monthly data yet</p>
                )}
              </div>

              <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                <h2 className="text-lg font-semibold mb-4">Revenue by Month</h2>
                {data.monthly.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={data.monthly}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                      <YAxis stroke="#9ca3af" fontSize={12} />
                      <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: 8 }} />
                      <Area type="monotone" dataKey="revenue" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 text-center py-10">No monthly data yet</p>
                )}
              </div>
            </div>

            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h2 className="text-lg font-semibold mb-4">Track Performance</h2>
              {data.tracks.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No tracks uploaded yet</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-gray-400 text-left border-b border-gray-700">
                        <th className="pb-3 pr-4">Track</th>
                        <th className="pb-3 pr-4 text-right">Streams</th>
                        <th className="pb-3 pr-4 text-right">Downloads</th>
                        <th className="pb-3 pr-4 text-right">Likes</th>
                        <th className="pb-3 pr-4 text-right">Saves</th>
                        <th className="pb-3 text-right">Revenue (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.tracks.map((t: any) => (
                        <tr key={t.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition">
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3">
                              {t.coverArt ? (
                                <img src={t.coverArt} alt={t.title} className="w-10 h-10 rounded object-cover" />
                              ) : (
                                <div className="w-10 h-10 rounded bg-gray-700 flex items-center justify-center">🎵</div>
                              )}
                              <span className="text-white font-medium truncate max-w-52">{t.title}</span>
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-right text-red-400">{formatNumber(t.streams)}</td>
                          <td className="py-3 pr-4 text-right text-blue-400">{formatNumber(t.downloads)}</td>
                          <td className="py-3 pr-4 text-right text-green-400">{formatNumber(t.likes)}</td>
                          <td className="py-3 pr-4 text-right text-gray-300">{formatNumber(t.saves)}</td>
                          <td className="py-3 text-right text-amber-400">₹{formatNumber(t.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}