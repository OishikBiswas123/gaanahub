"use client";

import { useState } from "react";
import { FileCheck, Edit3, CheckCircle, Globe, Music, UploadCloud, XCircle, AlertTriangle } from "lucide-react";

interface TrackData {
  title: string;
  isrc: string;
  genre: string;
  subGenre: string;
  mood: string;
  bpm: string;
  key: string;
  releaseDate: string;
  isExplicit: boolean;
  tags: string;
  lyrics: string;
  songLanguage: string;
  titleLanguage: string;
  releaseType: string;
  priceTier: string;
  countries: string[];
  platforms: string[];
  audioFileName: string;
  coverFileName: string;
}

interface ReviewPublishModalProps {
  open: boolean;
  track: TrackData;
  onEdit: () => void;
  onPublish: () => void;
  loading: boolean;
}

export default function ReviewPublishModal({ open, track, onEdit, onPublish, loading }: ReviewPublishModalProps) {
  const [copyrightAgreed, setCopyrightAgreed] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showCopyright, setShowCopyright] = useState(false);

  if (!open) return null;

  const canPublish = copyrightAgreed && termsAgreed;

  const tierLabels: Record<string, string> = {
    backward: "Backward Compatible",
    low: "Low Price Tier",
    budget: "Budget",
    front: "Front Price",
    premium: "Premium",
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto">

        <div className="p-6 border-b border-gray-700 flex items-center justify-between sticky top-0 bg-gray-900 z-10">
          <div className="flex items-center gap-3">
            <FileCheck className="w-7 h-7 text-red-400" />
            <div>
              <h2 className="text-xl font-bold">Review Your Track</h2>
              <p className="text-gray-400 text-sm">Please review all details before publishing</p>
            </div>
          </div>
          <button onClick={onEdit} className="text-gray-400 hover:text-white text-sm flex items-center gap-1 transition">
            <Edit3 className="w-4 h-4" /> Edit
          </button>
        </div>

        <div className="p-6 space-y-5">

          <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Music className="w-4 h-4 text-red-400" /> Track Details
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Title</p>
                <p className="text-white font-medium">{track.title || "—"}</p>
              </div>
              <div>
                <p className="text-gray-500">ISRC</p>
                <p className="text-white font-mono">{track.isrc || "Auto-generated"}</p>
              </div>
              <div>
                <p className="text-gray-500">Genre</p>
                <p className="text-white">{track.genre || "—"}</p>
              </div>
              <div>
                <p className="text-gray-500">Sub-Genre</p>
                <p className="text-white">{track.subGenre || "—"}</p>
              </div>
              <div>
                <p className="text-gray-500">Mood</p>
                <p className="text-white">{track.mood || "—"}</p>
              </div>
              <div>
                <p className="text-gray-500">BPM / Key</p>
                <p className="text-white">{track.bpm || "—"} / {track.key || "—"}</p>
              </div>
              <div>
                <p className="text-gray-500">Release Date</p>
                <p className="text-white">{track.releaseDate || "—"}</p>
              </div>
              <div>
                <p className="text-gray-500">Explicit Content</p>
                <p className="text-white">{track.isExplicit ? "Yes" : "No"}</p>
              </div>
              <div>
                <p className="text-gray-500">Song Language</p>
                <p className="text-white">{track.songLanguage || "—"}</p>
              </div>
              <div>
                <p className="text-gray-500">Title Language</p>
                <p className="text-white">{track.titleLanguage || "—"}</p>
              </div>
              <div>
                <p className="text-gray-500">Release Type</p>
                <p className="text-white capitalize">{track.releaseType || "fresh"}</p>
              </div>
              <div>
                <p className="text-gray-500">Price Tier</p>
                <p className="text-white">{tierLabels[track.priceTier] || track.priceTier}</p>
              </div>
            </div>
            {track.tags && (
              <div className="mt-3 pt-3 border-t border-gray-700">
                <p className="text-gray-500 text-sm">Tags</p>
                <p className="text-white text-sm">{track.tags}</p>
              </div>
            )}
            {track.lyrics && (
              <div className="mt-3 pt-3 border-t border-gray-700">
                <p className="text-gray-500 text-sm">Lyrics</p>
                <p className="text-white text-sm whitespace-pre-line max-h-24 overflow-y-auto">{track.lyrics}</p>
              </div>
            )}
          </div>

          <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-red-400" /> Files
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Audio File</p>
                <p className="text-white truncate" title={track.audioFileName}>{track.audioFileName || "—"}</p>
              </div>
              <div>
                <p className="text-gray-500">Cover Art</p>
                <p className="text-white truncate" title={track.coverFileName}>{track.coverFileName || "None"}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Globe className="w-4 h-4 text-red-400" /> Distribution
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-gray-500">Countries ({track.countries.length} selected)</p>
                <p className="text-white">{track.countries.includes("WW") ? "Worldwide" : track.countries.join(", ")}</p>
              </div>
              <div>
                <p className="text-gray-500">Platforms ({track.platforms.length} selected)</p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {track.platforms.map((p) => (
                    <span key={p} className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300">{p}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 space-y-3">
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-2">Legal Agreements</h3>

            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={copyrightAgreed}
                onChange={(e) => setCopyrightAgreed(e.target.checked)}
                className="w-4 h-4 accent-red-500 mt-0.5 flex-shrink-0"
              />
              <span className="text-sm text-gray-300 group-hover:text-white transition">
                I confirm that I am the original creator of this track, or I have obtained all necessary rights, licenses, and permissions for any third-party content. I understand that uploading copyrighted material I do not own is a violation of{" "}
                <button type="button" onClick={(e) => { e.preventDefault(); setShowCopyright(!showCopyright); }} className="text-red-400 hover:underline">
                  Gaana Hub&apos;s Copyright Policy
                </button>.
              </span>
            </label>
            {showCopyright && (
              <div className="ml-7 p-3 bg-gray-900 rounded-lg border border-gray-700 text-xs text-gray-400 space-y-2 max-h-40 overflow-y-auto">
                <p className="font-semibold text-gray-300">Copyright Policy</p>
                <p>By uploading content to Gaana Hub, you represent and warrant that:</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>You are the owner or authorized representative of the copyright holder for this recording and composition.</li>
                  <li>The content does not infringe upon the intellectual property rights of any third party.</li>
                  <li>You have obtained all necessary mechanical licenses, sync licenses, or other permissions for any samples, beats, or third-party content included in your track.</li>
                  <li>You understand that Gaana Hub reserves the right to remove content that is found to violate copyright laws or upon receipt of a valid DMCA takedown notice.</li>
                  <li>You accept full legal responsibility for any copyright claims, disputes, or damages arising from your uploaded content.</li>
                </ul>
              </div>
            )}

            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={termsAgreed}
                onChange={(e) => setTermsAgreed(e.target.checked)}
                className="w-4 h-4 accent-red-500 mt-0.5 flex-shrink-0"
              />
              <span className="text-sm text-gray-300 group-hover:text-white transition">
                I have read and agree to Gaana Hub&apos;s{" "}
                <button type="button" onClick={(e) => { e.preventDefault(); setShowTerms(!showTerms); }} className="text-red-400 hover:underline">
                  Terms &amp; Conditions
                </button>{" "}
                and{" "}
                <button type="button" onClick={(e) => { e.preventDefault(); setShowTerms(!showTerms); }} className="text-red-400 hover:underline">
                  Distribution Agreement
                </button>.
              </span>
            </label>
            {showTerms && (
              <div className="ml-7 p-3 bg-gray-900 rounded-lg border border-gray-700 text-xs text-gray-400 space-y-2 max-h-40 overflow-y-auto">
                <p className="font-semibold text-gray-300">Terms &amp; Conditions / Distribution Agreement</p>
                <p>By using Gaana Hub&apos;s distribution services, you agree to the following terms:</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li><span className="font-medium text-gray-300">Revenue Share:</span> You will receive the percentage of net revenue indicated in your revenue settings. Gaana Hub retains the remaining percentage as a platform and distribution fee.</li>
                  <li><span className="font-medium text-gray-300">Payouts:</span> Payouts are processed once your available balance meets the minimum threshold. Processing times may vary by payment method and region.</li>
                  <li><span className="font-medium text-gray-300">Content Removal:</span> You may request removal of your tracks at any time. Removal from stores may take up to 30 business days.</li>
                  <li><span className="font-medium text-gray-300">Accuracy:</span> You are responsible for the accuracy of all metadata, including ISRC codes, artist names, and release information.</li>
                  <li><span className="font-medium text-gray-300">Termination:</span> Gaana Hub reserves the right to terminate accounts that violate these terms or engage in fraudulent activity.</li>
                  <li><span className="font-medium text-gray-300">Liability:</span> Gaana Hub acts as a distribution intermediary and is not liable for disputes between artists and rights holders.</li>
                </ul>
              </div>
            )}
          </div>

          {!canPublish && (
            <div className="flex items-start gap-2 text-yellow-400/80 text-xs bg-yellow-500/10 border border-yellow-500/40 rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>Please agree to both the Copyright Policy and Terms &amp; Conditions to publish your track.</span>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-700 sticky bottom-0 bg-gray-900 flex gap-3">
          <button
            onClick={onEdit}
            className="flex-1 bg-gray-800 hover:bg-gray-700 text-white px-4 py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
          >
            <Edit3 className="w-5 h-5" />
            Back to Edit
          </button>
          <button
            onClick={onPublish}
            disabled={!canPublish || loading}
            className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Confirm &amp; Publish
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}