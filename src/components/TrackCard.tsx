"use client";

import { usePlayerStore } from "@/stores/player";
import { Play } from "lucide-react";

interface TrackCardProps {
  track: {
    id: string;
    title: string;
    slug: string;
    audioFile: string;
    coverArt: string | null;
    duration: number | null;
    genre: string | null;
    artist: {
      name: string;
      slug: string;
      avatar: string | null;
    };
  };
  tracks?: TrackCardProps["track"][];
}

function formatDuration(s: number | null) {
  if (!s) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export default function TrackCard({ track, tracks }: TrackCardProps) {
  const { setCurrentTrack, setQueue } = usePlayerStore();

  const handlePlay = () => {
    if (tracks) setQueue(tracks);
    setCurrentTrack(track);
  };

  return (
    <div
      className="bg-gray-800/50 rounded-lg p-4 hover:bg-gray-800 transition cursor-pointer group"
      onClick={handlePlay}
    >
      <div className="relative mb-3">
        {track.coverArt ? (
          <img src={track.coverArt} alt={track.title} className="w-full aspect-square rounded-lg object-cover" />
        ) : (
          <div className="w-full aspect-square rounded-lg bg-gray-700 flex items-center justify-center">
            <span className="text-4xl">🎵</span>
          </div>
        )}
        <button
          className="absolute bottom-2 right-2 bg-red-600 hover:bg-red-500 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition shadow-lg"
          onClick={(e) => { e.stopPropagation(); handlePlay(); }}
        >
          <Play className="w-5 h-5" />
        </button>
      </div>
      <h3 className="text-white font-medium text-sm truncate">{track.title}</h3>
      <p className="text-gray-400 text-xs truncate">{track.artist.name}</p>
      <div className="flex items-center justify-between mt-1">
        {track.genre && <span className="text-gray-500 text-xs">{track.genre}</span>}
        <span className="text-gray-500 text-xs">{formatDuration(track.duration)}</span>
      </div>
    </div>
  );
}
