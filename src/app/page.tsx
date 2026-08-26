import Link from "next/link";
import { Music, Globe, BarChart3, Upload } from "lucide-react";

async function getTracks() {
  try {
    const res = await fetch("/api/tracks?limit=8", { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return data.tracks || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const tracks = await getTracks();
  const featured = tracks.slice(0, 8);

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-red-900/20 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 py-24 text-center relative">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="text-red-400">Distribute</span> Your Music
            <br />Worldwide
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            Upload your original tracks and get them on Spotify, Apple Music, YouTube Music, and 150+ platforms worldwide.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/register" className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium text-lg transition">
              Start Distributing
            </Link>
          </div>
        </div>
      </section>

      <section id="features" className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          <div className="text-center p-6">
            <Upload className="w-10 h-10 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Upload</h3>
            <p className="text-gray-400">Upload your tracks with full metadata including ISRC codes, genre, and cover art</p>
          </div>
          <div className="text-center p-6">
            <Globe className="w-10 h-10 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Distribute</h3>
            <p className="text-gray-400">Get your music on 150+ platforms including Spotify, Apple Music, and YouTube Music</p>
          </div>
          <div className="text-center p-6">
            <BarChart3 className="w-10 h-10 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Track</h3>
            <p className="text-gray-400">Monitor your releases and distribution status from your personal dashboard</p>
          </div>
        </div>

        {featured.length > 0 && (
          <div id="releases">
            <h2 className="text-3xl font-bold mb-8">Latest Releases</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {featured.map((track: any) => (
                <Link
                  key={track.id}
                  href={`/artist/${track.artist.slug}`}
                  className="bg-gray-800/50 rounded-lg p-4 hover:bg-gray-800 transition group"
                >
                  <div className="aspect-square rounded-lg overflow-hidden mb-3 bg-gray-700">
                    {track.coverArt ? (
                      <img src={track.coverArt} alt={track.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🎵</div>
                    )}
                  </div>
                  <h3 className="text-white font-medium text-sm truncate">{track.title}</h3>
                  <p className="text-gray-400 text-xs">{track.artist.name}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
