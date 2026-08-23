"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import { LayoutDashboard, Upload, Music, Disc, User, Loader2, UploadCloud, Globe, Headphones, MonitorPlay, BarChart3, Wallet, ShieldCheck } from "lucide-react";
import { PLATFORMS, COUNTRIES, LANGUAGES } from "@/lib/constants";
import SecurityCheckModal from "@/components/SecurityCheckModal";
import ReviewPublishModal from "@/components/ReviewPublishModal";

const sidebarItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Upload Track", href: "/dashboard/upload", icon: Upload },
  { label: "My Tracks", href: "/dashboard/tracks", icon: Music },
  { label: "My Albums", href: "/dashboard/albums", icon: Disc },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Revenue", href: "/dashboard/revenue", icon: Wallet },
  { label: "Profile", href: "/dashboard/profile", icon: User },
];

const genres = ["Pop", "Rock", "Hip-Hop", "R&B", "Electronic", "Jazz", "Classical", "Country", "Folk", "Metal", "Punk", "Reggae", "Latin", "World", "Other"];

function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-white text-sm font-medium">{label}</p>
        {description && <p className="text-gray-500 text-xs mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition ${checked ? "bg-red-600" : "bg-gray-700"}`}
      >
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${checked ? "left-[26px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}

export default function UploadPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>("");
  const [countrySearch, setCountrySearch] = useState("");

  const [form, setForm] = useState({
    title: "", isrc: "", genre: "", subGenre: "", mood: "", bpm: "", key: "",
    releaseDate: "", isExplicit: false, tags: "", lyrics: "",
  });

  const [songLanguage, setSongLanguage] = useState("");
  const [titleLanguage, setTitleLanguage] = useState("");

  const [isrcOption, setIsrcOption] = useState<"manual" | "generate">("manual");
  const [priceTier, setPriceTier] = useState("low");
  const [releaseType, setReleaseType] = useState("fresh");

  const [countries, setCountries] = useState<string[]>(["WW"]);
  const [platforms, setPlatforms] = useState<string[]>(["Spotify", "Apple Music", "iTunes", "YouTube Music", "Amazon Music", "Deezer", "Tidal", "Instagram", "Facebook", "WhatsApp"]);
  const [youtubeContentId, setYoutubeContentId] = useState(false);
  const [facebookAudio, setFacebookAudio] = useState(true);
  const [instagramAudio, setInstagramAudio] = useState(true);
  const [whatsappAudio, setWhatsappAudio] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const [pendingAudioUrl, setPendingAudioUrl] = useState<string>("");
  const [pendingCoverUrl, setPendingCoverUrl] = useState<string>("");

  const performUpload = async () => {
    if (!audioFile) return;
    setLoading(true);

    try {
      const audioFormData = new FormData();
      audioFormData.append("file", audioFile);
      audioFormData.append("type", "audio");
      const audioRes = await fetch("/api/tracks/upload", { method: "POST", body: audioFormData });
      const audioData = await audioRes.json();

      let coverUrl = "";
      if (coverFile) {
        const coverFormData = new FormData();
        coverFormData.append("file", coverFile);
        coverFormData.append("type", "cover");
        const coverRes = await fetch("/api/tracks/upload", { method: "POST", body: coverFormData });
        const coverData = await coverRes.json();
        coverUrl = coverData.url;
      }

      setPendingAudioUrl(audioData.url);
      setPendingCoverUrl(coverUrl);
      setLoading(false);
      setSecurityOpen(true);
    } catch {
      alert("Upload failed");
      setLoading(false);
    }
  };

  const finalizeTrack = async () => {
    if (!pendingAudioUrl) return;
    setLoading(true);

    try {
      const trackRes = await fetch("/api/tracks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          audioFile: pendingAudioUrl,
          coverArt: pendingCoverUrl,
          countries,
          platforms,
          youtubeContentId,
          facebookAudio,
          instagramAudio,
          whatsappAudio,
          isrcOption,
          priceTier,
          releaseType,
          songLanguage,
          titleLanguage,
        }),
      });

      if (trackRes.ok) {
        setUploaded(true);
      } else {
        alert("Failed to create track");
      }
    } catch {
      alert("Upload failed");
    }
    setLoading(false);
  };

  if (status === "loading") {
    return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  }
  if (!session) return null;

  if (uploaded) {
    return (
      <div className="flex min-h-screen">
        <Sidebar items={sidebarItems} />
        <div className="flex-1 p-8 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold mb-2">Track Uploaded!</h2>
            <p className="text-gray-400 mb-6">Your track is pending admin review before going live.</p>
            <button onClick={() => { setUploaded(false); setForm({ title: "", isrc: "", genre: "", subGenre: "", mood: "", bpm: "", key: "", releaseDate: "", isExplicit: false, tags: "", lyrics: "" }); setAudioFile(null); setCoverFile(null); setCoverPreview(""); setCountries(["WW"]); setPlatforms(["Spotify", "Apple Music", "iTunes", "YouTube Music", "Amazon Music", "Deezer", "Tidal", "Instagram", "Facebook", "WhatsApp"]); setYoutubeContentId(false); setFacebookAudio(true); setInstagramAudio(true); setWhatsappAudio(true); setIsrcOption("manual"); setPriceTier("low"); setReleaseType("fresh"); setSongLanguage(""); setTitleLanguage(""); }} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition">
              Upload Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar items={sidebarItems} />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6">Upload Track</h1>
        <form onSubmit={(e) => { e.preventDefault(); if (!audioFile) { alert("Please select an audio file"); return; } performUpload(); }} className="max-w-3xl space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Audio File *</label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-700 rounded-xl p-8 hover:border-red-500 transition cursor-pointer">
                <UploadCloud className="w-10 h-10 text-gray-400 mb-2" />
                <span className="text-gray-400 text-sm">{audioFile ? audioFile.name : "Click to upload WAV, FLAC, or MP3"}</span>
                <input type="file" accept="audio/*" className="hidden" onChange={(e) => setAudioFile(e.target.files?.[0] || null)} />
              </label>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Cover Art</label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-700 rounded-xl p-8 hover:border-red-500 transition cursor-pointer">
                {coverPreview ? (
                  <img src={coverPreview} alt="Cover" className="w-32 h-32 rounded-lg object-cover" />
                ) : (
                  <>
                    <UploadCloud className="w-10 h-10 text-gray-400 mb-2" />
                    <span className="text-gray-400 text-sm">Click to upload cover art (3000x3000 recommended)</span>
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Track Title *</label>
              <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">ISRC Code</label>
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setIsrcOption("manual")}
                  className={`flex-1 text-sm px-3 py-2 rounded-lg border transition ${isrcOption === "manual" ? "bg-red-600/20 border-red-500 text-red-300" : "bg-gray-800 border-gray-700 text-gray-400 hover:text-white"}`}
                >
                  Enter ISRC
                </button>
                <button
                  type="button"
                  onClick={() => setIsrcOption("generate")}
                  className={`flex-1 text-sm px-3 py-2 rounded-lg border transition ${isrcOption === "generate" ? "bg-red-600/20 border-red-500 text-red-300" : "bg-gray-800 border-gray-700 text-gray-400 hover:text-white"}`}
                >
                  Generate for me
                </button>
              </div>
              {isrcOption === "manual" ? (
                <input type="text" value={form.isrc} onChange={(e) => setForm({ ...form, isrc: e.target.value })} placeholder="e.g., US-S1Z-99-00001" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
              ) : (
                <div className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-gray-400 text-sm">
                  We will generate a unique ISRC code automatically for you.
                </div>
              )}
            </div>
          </div>

          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
            <h2 className="text-lg font-semibold">Release Settings</h2>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Release Type</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setReleaseType("fresh")}
                  className={`text-left p-4 rounded-lg border transition ${releaseType === "fresh" ? "bg-red-600/20 border-red-500" : "bg-gray-800 border-gray-700 hover:border-gray-500"}`}
                >
                  <p className={`font-medium ${releaseType === "fresh" ? "text-red-300" : "text-white"}`}>Fresh Release</p>
                  <p className="text-xs text-gray-400 mt-1">A brand new release with no existing ISRC or history.</p>
                </button>
                <button
                  type="button"
                  onClick={() => setReleaseType("transfer")}
                  className={`text-left p-4 rounded-lg border transition ${releaseType === "transfer" ? "bg-red-600/20 border-red-500" : "bg-gray-800 border-gray-700 hover:border-gray-500"}`}
                >
                  <p className={`font-medium ${releaseType === "transfer" ? "text-red-300" : "text-white"}`}>Transfer Release</p>
                  <p className="text-xs text-gray-400 mt-1">Transfer an existing release from another distributor to Gaana Hub.</p>
                </button>
              </div>
              {releaseType === "transfer" && (
                <div className="mt-3 bg-yellow-500/10 border border-yellow-500/50 text-yellow-400 px-4 py-3 rounded-lg text-sm">
                  For transfer releases, please provide your existing ISRC code and the current distributor name in the notes section.
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Song Language (Target Audience)</label>
              <select
                value={songLanguage}
                onChange={(e) => setSongLanguage(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500"
              >
                <option value="">Select language</option>
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              <p className="text-xs text-gray-500 mt-1">The language spoken in the song - helps target the right audience.</p>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Track Title Language</label>
              <select
                value={titleLanguage}
                onChange={(e) => setTitleLanguage(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500"
              >
                <option value="">Select language</option>
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              <p className="text-xs text-gray-500 mt-1">The language the track title is written in.</p>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Price Tier</label>
              <select
                value={priceTier}
                onChange={(e) => setPriceTier(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500 capitalize"
              >
                <option value="backward">Backward</option>
                <option value="low">Low</option>
                <option value="budget">Budget</option>
                <option value="front">Front</option>
                <option value="premium">Premium</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Genre</label>
              <select value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500">
                <option value="">Select</option>
                {genres.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Sub-Genre</label>
              <input type="text" value={form.subGenre} onChange={(e) => setForm({ ...form, subGenre: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">BPM</label>
              <input type="number" value={form.bpm} onChange={(e) => setForm({ ...form, bpm: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Key</label>
              <input type="text" value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} placeholder="e.g., C Major" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Mood</label>
              <input type="text" value={form.mood} onChange={(e) => setForm({ ...form, mood: e.target.value })} placeholder="e.g., Happy, Melancholic" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Release Date</label>
              <input type="date" value={form.releaseDate} onChange={(e) => setForm({ ...form, releaseDate: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Lyrics</label>
            <textarea value={form.lyrics} onChange={(e) => setForm({ ...form, lyrics: e.target.value })} rows={3} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" placeholder="Paste your song lyrics here..." />
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" id="explicit" checked={form.isExplicit} onChange={(e) => setForm({ ...form, isExplicit: e.target.checked })} className="w-4 h-4 accent-red-500" />
            <label htmlFor="explicit" className="text-sm text-gray-400">Contains explicit content</label>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Tags (comma separated)</label>
            <input type="text" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="e.g., summer, chill, vibes" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
          </div>

          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-6">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-red-400" />
              <h2 className="text-lg font-semibold">Distribution Countries</h2>
            </div>
            <p className="text-gray-400 text-sm">Select the countries where your music will be available. Choose Worldwide to distribute to all regions.</p>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder="Search countries..."
                className="flex-1 min-w-52 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500 text-sm"
              />
              <button
                type="button"
                onClick={() => { setCountries(COUNTRIES.map((c) => c.code)); setCountrySearch(""); }}
                className="text-sm text-red-400 hover:text-red-300 transition"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setCountries(["WW"])}
                className="text-sm text-gray-400 hover:text-white transition"
              >
                Clear
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-64 overflow-y-auto border border-gray-800 rounded-lg p-3">
              {COUNTRIES.filter((c) => c.name.toLowerCase().includes(countrySearch.toLowerCase())).map((c) => (
                <label key={c.code} className="flex items-center gap-2 cursor-pointer text-sm text-gray-300 hover:text-white transition">
                  <input
                    type="checkbox"
                    checked={countries.includes(c.code)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setCountries((prev) => [...new Set([...prev, c.code])]);
                      } else {
                        setCountries(countries.filter((x) => x !== c.code));
                      }
                    }}
                    className="w-4 h-4 accent-red-500"
                  />
                  <span className="truncate">{c.name}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-gray-500">{countries.length} countries selected</p>
          </div>

          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-6">
            <div className="flex items-center gap-2">
              <Headphones className="w-5 h-5 text-red-400" />
              <h2 className="text-lg font-semibold">Distribution Platforms</h2>
            </div>
            <p className="text-gray-400 text-sm">Select the audio platforms worldwide where your music will be published.</p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPlatforms(PLATFORMS)}
                className="text-sm text-red-400 hover:text-red-300 transition"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setPlatforms([])}
                className="text-sm text-gray-400 hover:text-white transition"
              >
                Clear
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {PLATFORMS.map((p) => (
                <label key={p} className="flex items-center gap-2 cursor-pointer text-sm text-gray-300 hover:text-white transition">
                  <input
                    type="checkbox"
                    checked={platforms.includes(p)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setPlatforms([...platforms, p]);
                      } else {
                        setPlatforms(platforms.filter((x) => x !== p));
                      }
                    }}
                    className="w-4 h-4 accent-red-500"
                  />
                  {p}
                </label>
              ))}
            </div>
            <p className="text-xs text-gray-500">{platforms.length} platforms selected</p>
          </div>

          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <MonitorPlay className="w-5 h-5 text-red-400" />
              <h2 className="text-lg font-semibold">Audio Distribution Options</h2>
            </div>

            <div className="divide-y divide-gray-800">
              <Toggle
                checked={youtubeContentId}
                onChange={setYoutubeContentId}
                label="YouTube Content ID"
                description="Enables monetization & rights management for your music on YouTube. Turn on to protect your content."
              />
              <Toggle
                checked={facebookAudio}
                onChange={setFacebookAudio}
                label="Facebook Audio"
                description="Allow your music to be used on Facebook Reels, stories, and pages."
              />
              <Toggle
                checked={instagramAudio}
                onChange={setInstagramAudio}
                label="Instagram Audio"
                description="Allow your music to be used in Instagram Reels, stories, and posts."
              />
              <Toggle
                checked={whatsappAudio}
                onChange={setWhatsappAudio}
                label="WhatsApp Audio"
                description="Allow your music to be available for sharing and statuses on WhatsApp."
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition disabled:opacity-50 flex items-center gap-2">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
            {loading ? "Uploading..." : "Submit Track"}
          </button>
        </form>
      </div>

      <SecurityCheckModal
        open={securityOpen}
        data={{
          title: form.title,
          isrc: isrcOption === "manual" ? form.isrc : undefined,
          audioFile: pendingAudioUrl,
          artistName: session?.user?.name || "",
        }}
        onClose={() => setSecurityOpen(false)}
        onApprove={() => {
          setSecurityOpen(false);
          setReviewOpen(true);
        }}
      />

      <ReviewPublishModal
        open={reviewOpen}
        track={{
          title: form.title,
          isrc: isrcOption === "generate" ? "(auto)" : form.isrc,
          genre: form.genre,
          subGenre: form.subGenre,
          mood: form.mood,
          bpm: form.bpm,
          key: form.key,
          releaseDate: form.releaseDate,
          isExplicit: form.isExplicit,
          tags: form.tags,
          lyrics: form.lyrics,
          songLanguage,
          titleLanguage,
          releaseType,
          priceTier,
          countries,
          platforms,
          audioFileName: audioFile?.name || "",
          coverFileName: coverFile?.name || "",
        }}
        onEdit={() => setReviewOpen(false)}
        onPublish={async () => {
          setReviewOpen(false);
          await finalizeTrack();
        }}
        loading={loading}
      />
    </div>
  );
}
