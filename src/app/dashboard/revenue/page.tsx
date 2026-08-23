"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { LayoutDashboard, Upload, Music, Disc, User, Loader2, BarChart3, Wallet, CheckCircle, Clock, XCircle, Building2, CreditCard } from "lucide-react";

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

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

const statusBadge = (status: string) => {
  switch (status) {
    case "paid": return <span className="px-2 py-1 rounded text-xs bg-green-500/20 text-green-400 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Paid</span>;
    case "pending": return <span className="px-2 py-1 rounded text-xs bg-yellow-500/20 text-yellow-400 flex items-center gap-1"><Clock className="w-3 h-3" /> Pending</span>;
    case "rejected": return <span className="px-2 py-1 rounded text-xs bg-red-500/20 text-red-400 flex items-center gap-1"><XCircle className="w-3 h-3" /> Rejected</span>;
    default: return <span className="px-2 py-1 rounded text-xs bg-gray-500/20 text-gray-400">{status}</span>;
  }
};

export default function RevenuePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [showBankForm, setShowBankForm] = useState(false);
  const [bankDetails, setBankDetails] = useState({
    bankName: "",
    accountHolder: "",
    accountNumber: "",
    ifscCode: "",
    upiId: "",
    panNumber: "",
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const loadData = () => {
    fetch("/api/revenue")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const requestPayout = async () => {
    if (!bankDetails.bankName.trim() || !bankDetails.accountHolder.trim() || !bankDetails.accountNumber.trim() || !bankDetails.ifscCode.trim()) {
      setMessage({ type: "error", text: "Please fill in all required bank details" });
      return;
    }
    setRequesting(true);
    setMessage(null);
    const res = await fetch("/api/revenue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bankDetails),
    });
    const d = await res.json();
    if (res.ok) {
      setMessage({ type: "success", text: "Payout requested successfully! It is now pending admin approval." });
      setShowBankForm(false);
      setBankDetails({ bankName: "", accountHolder: "", accountNumber: "", ifscCode: "", upiId: "", panNumber: "" });
      loadData();
    } else {
      setMessage({ type: "error", text: d.error || "Failed to request payout" });
    }
    setRequesting(false);
  };

  if (status === "loading") return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  if (!session) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6">Revenue & Payouts</h1>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading...</div>
        ) : !data || data.error ? (
          <div className="text-center py-20 text-gray-400">No revenue data available</div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                <p className="text-gray-400 text-sm">Total Earnings</p>
                <p className="text-3xl font-bold mt-1 text-amber-400">₹{formatNumber(data.totalRevenue)}</p>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                <p className="text-gray-400 text-sm">Available Balance</p>
                <p className="text-3xl font-bold mt-1 text-green-400">₹{formatNumber(data.availableBalance)}</p>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                <p className="text-gray-400 text-sm">Paid Out</p>
                <p className="text-3xl font-bold mt-1 text-blue-400">₹{formatNumber(data.paidOut)}</p>
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mb-8">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Payout Threshold</h2>
                  <p className="text-gray-400 text-sm mt-1">
                    Minimum balance required to request a payout: <span className="text-white font-semibold">₹{data.threshold}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-red-400">{data.progressPercent}%</p>
                  <p className="text-xs text-gray-500">of threshold reached</p>
                </div>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-3 mb-4">
                <div
                  className={`h-3 rounded-full transition-all ${data.progressPercent >= 100 ? "bg-green-500" : "bg-red-600"}`}
                  style={{ width: `${Math.min(100, data.progressPercent)}%` }}
                />
              </div>

              {!showBankForm && (
                <button
                  onClick={() => setShowBankForm(true)}
                  disabled={data.availableBalance < data.threshold}
                  className="bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition flex items-center gap-2"
                >
                  <Wallet className="w-5 h-5" />
                  {data.availableBalance < data.threshold ? `Need ₹${data.threshold - data.availableBalance} more to withdraw` : "Request Payout"}
                </button>
              )}

              {showBankForm && (
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CreditCard className="w-5 h-5 text-red-400" />
                    <h3 className="font-semibold text-white">Bank Details for Payout</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Bank Name *</label>
                      <input
                        type="text"
                        value={bankDetails.bankName}
                        onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                        placeholder="e.g. HDFC Bank"
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Account Holder Name *</label>
                      <input
                        type="text"
                        value={bankDetails.accountHolder}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountHolder: e.target.value })}
                        placeholder="e.g. John Doe"
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Account Number *</label>
                      <input
                        type="text"
                        value={bankDetails.accountNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                        placeholder="e.g. 12345678901234"
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">IFSC Code *</label>
                      <input
                        type="text"
                        value={bankDetails.ifscCode}
                        onChange={(e) => setBankDetails({ ...bankDetails, ifscCode: e.target.value.toUpperCase() })}
                        placeholder="e.g. HDFC0001234"
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">UPI ID <span className="text-gray-500">(optional)</span></label>
                      <input
                        type="text"
                        value={bankDetails.upiId}
                        onChange={(e) => setBankDetails({ ...bankDetails, upiId: e.target.value })}
                        placeholder="e.g. john@okicici"
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">PAN Number <span className="text-gray-500">(optional)</span></label>
                      <input
                        type="text"
                        value={bankDetails.panNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, panNumber: e.target.value.toUpperCase() })}
                        placeholder="e.g. ABCDE1234F"
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setShowBankForm(false)}
                      className="px-6 py-2.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-white font-medium transition"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={requestPayout}
                      disabled={requesting}
                      className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg font-medium transition flex items-center gap-2"
                    >
                      {requesting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wallet className="w-5 h-5" />}
                      {requesting ? "Submitting..." : "Submit Payout Request"}
                    </button>
                  </div>
                </div>
              )}

              {message && (
                <div className={`mt-4 px-4 py-3 rounded-lg text-sm ${message.type === "success" ? "bg-green-500/10 border border-green-500/50 text-green-400" : "bg-red-500/10 border border-red-500/50 text-red-400"}`}>
                  {message.text}
                </div>
              )}
            </div>

            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h2 className="text-lg font-semibold mb-4">Payout History</h2>
              {data.payouts.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No payouts yet</p>
              ) : (
                <div className="space-y-3">
                  {data.payouts.map((p: any) => (
                    <div key={p.id} className="bg-gray-900 rounded-lg px-4 py-3 border border-gray-800">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white font-medium">₹{formatNumber(p.amount)}</p>
                          <p className="text-gray-500 text-xs">Requested {formatDate(p.requestedAt)}</p>
                        </div>
                        {statusBadge(p.status)}
                      </div>
                      {p.bankName && (
                        <div className="mt-2 pt-2 border-t border-gray-800 flex items-center gap-2 text-xs text-gray-400">
                          <Building2 className="w-3 h-3 flex-shrink-0" />
                          <span>{p.bankName}</span>
                          <span className="text-gray-600">|</span>
                          <span>****{p.accountNumber?.slice(-4)}</span>
                          {p.ifscCode && (
                            <>
                              <span className="text-gray-600">|</span>
                              <span>IFSC: {p.ifscCode}</span>
                            </>
                          )}
                          {p.upiId && (
                            <>
                              <span className="text-gray-600">|</span>
                              <span>UPI: {p.upiId}</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}