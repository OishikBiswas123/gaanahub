"use client";

import { useRef, useEffect } from "react";
import { usePlayerStore } from "@/stores/player";
import { Play, Pause, SkipBack, SkipForward, Volume2 } from "lucide-react";

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export default function MusicPlayer() {
  const { currentTrack, isPlaying, togglePlay, nextTrack, prevTrack, progress, setProgress, volume, setVolume } = usePlayerStore();
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    audio.src = currentTrack.audioFile;
    audio.play().catch(() => {});
  }, [currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) audio.play().catch(() => {});
    else audio.pause();
  }, [isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.volume = volume;
  }, [volume]);

  const onTimeUpdate = () => {
    const audio = audioRef.current;
    if (audio) setProgress(audio.currentTime);
  };

  const onSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = Number(e.target.value);
      setProgress(Number(e.target.value));
    }
  };

  if (!currentTrack) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 z-50">
      <audio ref={audioRef} onTimeUpdate={onTimeUpdate} onEnded={nextTrack} />
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {currentTrack.coverArt && (
            <img src={currentTrack.coverArt} alt={currentTrack.title} className="w-12 h-12 rounded object-cover" />
          )}
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">{currentTrack.title}</p>
            <p className="text-gray-400 text-xs truncate">{currentTrack.artist.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-1 max-w-md">
          <button onClick={prevTrack} className="text-gray-400 hover:text-white"><SkipBack className="w-5 h-5" /></button>
          <button onClick={togglePlay} className="bg-white text-gray-900 rounded-full p-2 hover:bg-gray-200">
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
          <button onClick={nextTrack} className="text-gray-400 hover:text-white"><SkipForward className="w-5 h-5" /></button>
          <span className="text-xs text-gray-400 w-10 text-right">{formatTime(progress)}</span>
          <input
            type="range"
            min={0}
            max={currentTrack.duration || 100}
            value={progress}
            onChange={onSeek}
            className="flex-1 accent-red-500 h-1"
          />
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-gray-400" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-20 accent-red-500 h-1"
          />
        </div>
      </div>
    </div>
  );
}
