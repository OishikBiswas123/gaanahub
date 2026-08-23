"use client";

import { useEffect, useState } from "react";
import { Loader2, CheckCircle, XCircle, AlertTriangle, ShieldCheck, ShieldAlert, Lock } from "lucide-react";

interface CheckItem {
  id: string;
  label: string;
  status: "passed" | "warning" | "failed" | "skipped";
  detail: string;
}

interface SecurityCheckModalProps {
  open: boolean;
  data: {
    title: string;
    isrc?: string;
    audioFile?: string;
    artistName?: string;
    excludeTrackId?: string;
  };
  onClose: () => void;
  onApprove: () => void;
}

export default function SecurityCheckModal({ open, data, onClose, onApprove }: SecurityCheckModalProps) {
  const [phase, setPhase] = useState<"running" | "done">("running");
  const [checks, setChecks] = useState<CheckItem[]>([]);
  const [overall, setOverall] = useState<"passed" | "warning" | "blocked">("passed");
  const [externalEnabled, setExternalEnabled] = useState(true);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setPhase("running");
    setChecks([]);
    setConfirmed(false);
    setError("");

    const timeout = setTimeout(async () => {
      try {
        const res = await fetch("/api/security-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const result = await res.json();
        if (!res.ok) {
          setError(result.error || "Security check failed");
          setPhase("done");
          setOverall("blocked");
          return;
        }
        setChecks(result.checks);
        setOverall(result.overall);
        setExternalEnabled(result.externalFingerprintEnabled ?? true);
      } catch {
        setError("Could not reach the security check service");
        setOverall("blocked");
      }
      setPhase("done");
    }, 1200);

    return () => clearTimeout(timeout);
  }, [open, data]);

  if (!open) return null;

  const blocked = overall === "blocked";

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-xl overflow-hidden">
        <div className="p-6 border-b border-gray-800 flex items-center gap-3">
          {blocked ? (
            <ShieldAlert className="w-8 h-8 text-red-500" />
          ) : (
            <ShieldCheck className="w-8 h-8 text-green-500" />
          )}
          <div>
            <h2 className="text-xl font-bold">Final Security Check</h2>
            <p className="text-gray-400 text-sm">Verifying originality of "{data.title}" before submission</p>
          </div>
        </div>

        <div className="p-6 space-y-4 max-h-80 overflow-y-auto">
          {phase === "running" ? (
            <>
              {[
                "Checking ISRC registration...",
                "Scanning worldwide catalog for similar titles...",
                "Analyzing audio fingerprint...",
              ].map((label, i) => (
                <div key={i} className="flex items-center gap-3 text-gray-300 text-sm">
                  <Loader2 className="w-5 h-5 text-red-400 animate-spin" />
                  {label}
                </div>
              ))}
            </>
          ) : (
            <>
              {checks.map((check) => (
                <div key={check.id} className={`rounded-lg border p-4 ${check.status === "failed" ? "border-red-500/50 bg-red-500/10" : check.status === "warning" ? "border-yellow-500/50 bg-yellow-500/10" : "border-green-500/50 bg-green-500/10"}`}>
                  <div className="flex items-center justify-between">
                    <p className={`font-medium ${check.status === "failed" ? "text-red-400" : check.status === "warning" ? "text-yellow-400" : check.status === "passed" ? "text-green-400" : "text-gray-400"}`}>
                      {check.label}
                    </p>
                    {check.status === "failed" && <XCircle className="w-5 h-5 text-red-400" />}
                    {check.status === "warning" && <AlertTriangle className="w-5 h-5 text-yellow-400" />}
                    {check.status === "passed" && <CheckCircle className="w-5 h-5 text-green-400" />}
                    {check.status === "skipped" && <AlertTriangle className="w-5 h-5 text-gray-400" />}
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{check.detail}</p>
                </div>
              ))}

              {error && (
                <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400 text-sm">
                  {error}
                </div>
              )}
            </>
          )}
        </div>

        <div className="p-6 border-t border-gray-800 space-y-4">
          {phase === "done" && blocked && (
            <div className="flex items-start gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/50 rounded-lg p-3">
              <Lock className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>
                Submission blocked: the system detected content that appears copied from an existing release. Please upload an original track.
              </span>
            </div>
          )}

          {phase === "done" && !externalEnabled && !blocked && (
            <p className="text-xs text-yellow-400/80 bg-yellow-500/10 border border-yellow-500/40 rounded-lg p-3">
              Note: The external worldwide fingerprint service (AudD) is not enabled. Only ISRC, title, and in-catalog audio checks ran. Enable it in Admin &gt; Settings for full worldwide detection.
            </p>
          )}

          {phase === "done" && !blocked && (
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="w-4 h-4 accent-red-500 mt-0.5"
              />
              <span className="text-sm text-gray-300">
                I confirm this is my original work and I own 100% of the rights to this song. I have not copied it from any other artist or release worldwide.
              </span>
            </label>
          )}

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2.5 rounded-lg font-medium transition"
            >
              Cancel
            </button>
            {phase === "done" && !blocked && (
              <button
                onClick={onApprove}
                disabled={!confirmed}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-lg font-medium transition flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-5 h-5" />
                Approve & Submit
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}