"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { Shield, Users, Music, Settings, Wallet, BarChart3, Loader2, CheckCircle, XCircle, Building2, CreditCard } from "lucide-react";

const sidebarItems = [
  { label: "Overview", href: "/admin", icon: Shield },
  { label: "Artists", href: "/admin/artists", icon: Users },
  { label: "Tracks", href: "/admin/tracks", icon: Music },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Payouts", href: "/admin/payouts", icon: Wallet },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

function formatNumber(n: number) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return n.toString();
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export default function AdminPayoutsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (session && (session.user as any).role !== "admin") router.push("/dashboard");
  }, [status, session, router]);

  useEffect(() => {
    fetch("/api/admin/payouts").then((r) => r.json()).then((d) => { setPayouts(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const updateStatus = async (payoutId: string, newStatus: string) => {
    await fetch("/api/admin/payouts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payoutId, status: newStatus }),
    });
    setPayouts(payouts.map((p) => p.id === payoutId ? { ...p, status: newStatus, paidAt: newStatus === "paid" ? new Date().toISOString() : null } : p));
  };

  if (status === "loading") return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  if (!session) return null;

  const pendingCount = payouts.filter((p) => p.status === "pending").length;

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6">Payout Requests {pendingCount > 0 && <span className="text-red-400 text-xl ml-2">({pendingCount} pending)</span>}</h1>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading...</div>
        ) : payouts.length === 0 ? (
          <div className="text-center py-20 text-gray-400">No payout requests yet</div>
        ) : (
          <div className="space-y-3">
            {payouts.map((p) => (
              <div key={p.id} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                <div className="flex items-center gap-4">
                  {p.artist?.avatar ? (
                    <img src={p.artist.avatar} alt={p.artist.name} className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-lg">🎵</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium">₹{formatNumber(p.amount)} — {p.artist?.name}</p>
                    <p className="text-gray-400 text-sm">{p.user?.email} · Requested {formatDate(p.requestedAt)}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    p.status === "paid" ? "bg-green-500/20 text-green-400" :
                    p.status === "pending" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-red-500/20 text-red-400"
                  }`}>
                    {p.status}
                  </span>
                  <div className="flex gap-1">
                    {p.status !== "paid" && (
                      <button onClick={() => updateStatus(p.id, "paid")} className="p-2 hover:bg-green-500/20 text-green-400 rounded-lg transition" title="Mark as paid">
                        <CheckCircle className="w-5 h-5" />
                      </button>
                    )}
                    {p.status !== "rejected" && (
                      <button onClick={() => updateStatus(p.id, "rejected")} className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition" title="Reject">
                        <XCircle className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
                {p.bankName && (
                  <div className="mt-3 pt-3 border-t border-gray-700/50 grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <Building2 className="w-3 h-3 text-red-400 flex-shrink-0" />
                      <span className="text-white">{p.bankName}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <CreditCard className="w-3 h-3 text-red-400 flex-shrink-0" />
                      <span className="text-white">{p.accountHolder}</span>
                    </div>
                    <div className="text-gray-400">
                      <span className="text-gray-500">A/c: </span>
                      <span className="text-white font-mono">{p.accountNumber}</span>
                    </div>
                    <div className="text-gray-400">
                      <span className="text-gray-500">IFSC: </span>
                      <span className="text-white font-mono">{p.ifscCode}</span>
                    </div>
                    {p.upiId && (
                      <div className="text-gray-400">
                        <span className="text-gray-500">UPI: </span>
                        <span className="text-white">{p.upiId}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}