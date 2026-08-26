"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import TrackCard from "@/components/TrackCard";
import { ExternalLink, Music, ArrowLeft } from "lucide-react";

export default function ArtistPage() {
  const params = useParams();
  const [artist, setArtist] = useState<any>(null);
  const [tracks, setTracks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/artists/${params.slug}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then((data) => {
        setArtist(data.artist);
        setTracks(data.tracks || []);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [params.slug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  if (error || !artist) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <Music className="w-16 h-16 text-gray-600" />
        <h1 className="text-2xl font-bold">Artist not found</h1>
        <Link href="/" className="text-red-400 hover:text-red-300 transition">
          Go back home
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-red-900/30 to-gray-950" />
        <div className="max-w-7xl mx-auto px-4 py-16 relative">
          <Link href="/" className="inline-flex items-center gap-1 text-gray-400 hover:text-white transition mb-6 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div className="flex items-end gap-6">
            {artist.avatar ? (
              <img src={artist.avatar} alt={artist.name} className="w-32 h-32 rounded-full object-cover border-4 border-gray-800" />
            ) : (
              <div className="w-32 h-32 rounded-full bg-gray-700 flex items-center justify-center border-4 border-gray-800">
                <Music className="w-12 h-12 text-gray-400" />
              </div>
            )}
            <div>
              <h1 className="text-4xl font-bold">{artist.name}</h1>
              {artist.bio && <p className="text-gray-400 mt-2 max-w-xl">{artist.bio}</p>}
              <div className="flex items-center gap-4 mt-3">
                {artist.spotify && (
                  <a href={artist.spotify} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white flex items-center gap-1 text-sm">
                    <ExternalLink className="w-4 h-4" /> Spotify
                  </a>
                )}
                {artist.instagram && (
                  <a href={artist.instagram} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white flex items-center gap-1 text-sm">
                    <ExternalLink className="w-4 h-4" /> Instagram
                  </a>
                )}
                {artist.twitter && (
                  <a href={artist.twitter} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white flex items-center gap-1 text-sm">
                    <ExternalLink className="w-4 h-4" /> Twitter
                  </a>
                )}
                {artist.website && (
                  <a href={artist.website} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white flex items-center gap-1 text-sm">
                    <ExternalLink className="w-4 h-4" /> Website
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">Tracks</h2>
        {tracks.length === 0 ? (
          <p className="text-gray-400">No tracks released yet</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {tracks.map((track) => (
              <TrackCard key={track.id} track={track} tracks={tracks} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
