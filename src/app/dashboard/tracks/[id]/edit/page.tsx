"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Loader2, UploadCloud, Globe, Headphones, MonitorPlay, Save, ArrowLeft } from "lucide-react";
import { PLATFORMS, COUNTRIES, LANGUAGES } from "@/lib/constants";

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

export default function EditTrackPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const trackId = params.id as string;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [saved, setSaved] = useState(false);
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
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [youtubeContentId, setYoutubeContentId] = useState(false);
  const [facebookAudio, setFacebookAudio] = useState(true);
  const [instagramAudio, setInstagramAudio] = useState(true);
  const [whatsappAudio, setWhatsappAudio] = useState(true);
  const [existingCoverArt, setExistingCoverArt] = useState<string>("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user && trackId) {
      fetch(`/api/tracks/${trackId}`)
        .then((r) => r.json())
        .then((track) => {
          if (track.error) { router.push("/dashboard/tracks"); return; }
          setForm({
            title: track.title || "",
            isrc: track.isrc || "",
            genre: track.genre || "",
            subGenre: track.subGenre || "",
            mood: track.mood || "",
            bpm: track.bpm?.toString() || "",
            key: track.key || "",
            releaseDate: track.releaseDate ? new Date(track.releaseDate).toISOString().split("T")[0] : "",
            isExplicit: track.isExplicit || false,
            tags: track.tags || "",
            lyrics: track.lyrics || "",
          });
          setSongLanguage(track.songLanguage || "");
          setTitleLanguage(track.titleLanguage || "");
          setIsrcOption(track.isrcOption || "manual");
          setPriceTier(track.priceTier || "low");
          setReleaseType(track.releaseType || "fresh");
          setCountries(track.countries ? track.countries.split(",") : ["WW"]);
          setPlatforms(track.platforms ? track.platforms.split(",") : []);
          setYoutubeContentId(track.youtubeContentId || false);
          setFacebookAudio(track.facebookAudio ?? true);
          setInstagramAudio(track.instagramAudio ?? true);
          setWhatsappAudio(track.whatsappAudio ?? true);
          setExistingCoverArt(track.coverArt || "");
          setFetching(false);
        })
        .catch(() => { router.push("/dashboard/tracks"); });
    }
  }, [session, trackId, router]);

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let coverArtUrl = existingCoverArt;

      if (coverFile) {
        const coverFormData = new FormData();
        coverFormData.append("file", coverFile);
        coverFormData.append("type", "cover");
        const coverRes = await fetch("/api/tracks/upload", { method: "POST", body: coverFormData });
        const coverData = await coverRes.json();
        coverArtUrl = coverData.url;
      }

      const res = await fetch(`/api/tracks/${trackId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          coverArt: coverArtUrl,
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

      if (res.ok) {
        setSaved(true);
        setTimeout(() => router.push("/dashboard/tracks"), 1500);
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update track");
      }
    } catch {
      alert("Failed to update track");
    }
    setLoading(false);
  };

  if (status === "loading" || fetching) {
    return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-red-400 animate-spin" /></div>;
  }
  if (!session) { router.push("/login"); return null; }

  if (saved) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[80vh]">
        <div className="text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold mb-2">Track Updated!</h2>
          <p className="text-gray-400 mb-6">Your changes have been saved. Track resubmitted for review.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <a href="/dashboard/tracks" className="text-gray-400 hover:text-white transition">
            <ArrowLeft className="w-5 h-5" />
          </a>
          <h1 className="text-3xl font-bold">Edit Track</h1>
        </div>

        <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Cover Art</label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-700 rounded-xl p-8 hover:border-red-500 transition cursor-pointer">
                {coverPreview ? (
                  <img src={coverPreview} alt="Cover" className="w-32 h-32 rounded-lg object-cover" />
                ) : existingCoverArt ? (
                  <img src={existingCoverArt} alt="Cover" className="w-32 h-32 rounded-lg object-cover" />
                ) : (
                  <>
                    <UploadCloud className="w-10 h-10 text-gray-400 mb-2" />
                    <span className="text-gray-400 text-sm">Click to upload cover art</span>
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
              </label>
            </div>
            <div className="flex flex-col justify-center">
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                <p className="text-gray-400 text-sm">Audio File</p>
                <p className="text-white mt-1">Cannot be changed after upload</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Track Title *</label>
              <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">ISRC Code</label>
              <input type="text" value={form.isrc} onChange={(e) => setForm({ ...form, isrc: e.target.value })} placeholder="e.g., US-S1Z-99-00001" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500" />
            </div>
          </div>

          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
            <h2 className="text-lg font-semibold">Release Settings</h2>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Song Language</label>
              <select value={songLanguage} onChange={(e) => setSongLanguage(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500">
                <option value="">Select language</option>
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Track Title Language</label>
              <select value={titleLanguage} onChange={(e) => setTitleLanguage(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500">
                <option value="">Select language</option>
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Price Tier</label>
              <select value={priceTier} onChange={(e) => setPriceTier(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500 capitalize">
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

            <div className="flex flex-wrap items-center gap-3">
              <input type="text" value={countrySearch} onChange={(e) => setCountrySearch(e.target.value)} placeholder="Search countries..." className="flex-1 min-w-52 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-red-500 text-sm" />
              <button type="button" onClick={() => { setCountries(COUNTRIES.map((c) => c.code)); setCountrySearch(""); }} className="text-sm text-red-400 hover:text-red-300 transition">Select All</button>
              <button type="button" onClick={() => setCountries(["WW"])} className="text-sm text-gray-400 hover:text-white transition">Clear</button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-64 overflow-y-auto border border-gray-800 rounded-lg p-3">
              {COUNTRIES.filter((c) => c.name.toLowerCase().includes(countrySearch.toLowerCase())).map((c) => (
                <label key={c.code} className="flex items-center gap-2 cursor-pointer text-sm text-gray-300 hover:text-white transition">
                  <input type="checkbox" checked={countries.includes(c.code)} onChange={(e) => { if (e.target.checked) { setCountries((prev) => [...new Set([...prev, c.code])]); } else { setCountries(countries.filter((x) => x !== c.code)); } }} className="w-4 h-4 accent-red-500" />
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

            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setPlatforms(PLATFORMS)} className="text-sm text-red-400 hover:text-red-300 transition">Select All</button>
              <button type="button" onClick={() => setPlatforms([])} className="text-sm text-gray-400 hover:text-white transition">Clear</button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {PLATFORMS.map((p) => (
                <label key={p} className="flex items-center gap-2 cursor-pointer text-sm text-gray-300 hover:text-white transition">
                  <input type="checkbox" checked={platforms.includes(p)} onChange={(e) => { if (e.target.checked) { setPlatforms([...platforms, p]); } else { setPlatforms(platforms.filter((x) => x !== p)); } }} className="w-4 h-4 accent-red-500" />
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
              <Toggle checked={youtubeContentId} onChange={setYoutubeContentId} label="YouTube Content ID" description="Enables monetization & rights management for your music on YouTube." />
              <Toggle checked={facebookAudio} onChange={setFacebookAudio} label="Facebook Audio" description="Allow your music to be used on Facebook Reels, stories, and pages." />
              <Toggle checked={instagramAudio} onChange={setInstagramAudio} label="Instagram Audio" description="Allow your music to be used in Instagram Reels, stories, and posts." />
              <Toggle checked={whatsappAudio} onChange={setWhatsappAudio} label="WhatsApp Audio" description="Allow your music to be available for sharing and statuses on WhatsApp." />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button type="submit" disabled={loading} className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition disabled:opacity-50 flex items-center gap-2">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {loading ? "Saving..." : "Save Changes"}
            </button>
            <a href="/dashboard/tracks" className="text-gray-400 hover:text-white transition px-4 py-3">Cancel</a>
          </div>
        </form>
      </div>
  );
}
