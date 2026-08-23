"use client";

import { create } from "zustand";

interface Track {
  id: string;
  title: string;
  slug: string;
  audioFile: string;
  coverArt: string | null;
  duration: number | null;
  artist: {
    name: string;
    slug: string;
    avatar: string | null;
  };
}

interface PlayerState {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  progress: number;
  volume: number;
  setCurrentTrack: (track: Track) => void;
  setQueue: (tracks: Track[]) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  setProgress: (progress: number) => void;
  setVolume: (volume: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  queue: [],
  isPlaying: false,
  progress: 0,
  volume: 0.8,
  setCurrentTrack: (track) => set({ currentTrack: track, isPlaying: true }),
  setQueue: (tracks) => set({ queue: tracks }),
  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setProgress: (progress) => set({ progress }),
  setVolume: (volume) => set({ volume }),
  nextTrack: () => {
    const { queue, currentTrack } = get();
    if (!currentTrack) return;
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    if (idx < queue.length - 1) {
      set({ currentTrack: queue[idx + 1], isPlaying: true });
    }
  },
  prevTrack: () => {
    const { queue, currentTrack } = get();
    if (!currentTrack) return;
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    if (idx > 0) {
      set({ currentTrack: queue[idx - 1], isPlaying: true });
    }
  },
}));
