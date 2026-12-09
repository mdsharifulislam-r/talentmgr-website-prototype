"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { libraryService } from "@/services";
import type { Track } from "@/types";
import { useAuth } from "./auth-context";

type Repeat = "off" | "all" | "one";

interface PlayerValue {
  current: Track | null;
  queue: Track[];
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: Repeat;
  /** Set when a locked track was requested  drives the Premium upsell modal. */
  lockedTrack: Track | null;
  /** Live frequency data for visualizers; null unless NEXT_PUBLIC_AUDIO_CORS is on. */
  analyser: AnalyserNode | null;
  canPlay(track: Track): boolean;
  play(track: Track, queue?: Track[]): void;
  toggle(): void;
  next(): void;
  prev(): void;
  seek(sec: number): void;
  setVolume(v: number): void;
  toggleMute(): void;
  toggleShuffle(): void;
  cycleRepeat(): void;
  dismissLocked(): void;
}

const PlayerContext = createContext<PlayerValue | null>(null);

/**
 * Real audio-reactive visualizers need the audio host to send CORS headers:
 * routing a non-CORS stream through Web Audio silences it. Turn this on once
 * the CDN serving tracks allows your origin. Otherwise visualizers simulate.
 */
const AUDIO_CORS = process.env.NEXT_PUBLIC_AUDIO_CORS === "true";

/** Plays are reported to the API once a track passes this many seconds. */
const PLAY_THRESHOLD = 30;

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const { isPremium } = useAuth();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const reportedRef = useRef<string | null>(null);

  const [queue, setQueue] = useState<Track[]>([]);
  const [index, setIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<Repeat>("off");
  const [lockedTrack, setLockedTrack] = useState<Track | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  // AudioContext may only start after a user gesture, so it's created lazily
  // from play()/toggle(), once.
  const ensureAnalyser = useCallback(() => {
    const a = audioRef.current;
    if (!AUDIO_CORS || !a || analyser) return;
    const ctx = new AudioContext();
    const node = ctx.createAnalyser();
    node.fftSize = 256;
    node.smoothingTimeConstant = 0.8;
    ctx.createMediaElementSource(a).connect(node);
    node.connect(ctx.destination);
    setAnalyser(node);
  }, [analyser]);

  const current = index >= 0 ? (queue[index] ?? null) : null;

  // Premium content is also enforced server-side (signed stream URLs);
  // this check only drives the UI.
  const canPlay = useCallback((t: Track) => t.section === "emerging" || isPremium, [isPremium]);

  useEffect(() => {
    const a = new Audio();
    a.preload = "metadata";
    if (AUDIO_CORS) a.crossOrigin = "anonymous";
    audioRef.current = a;
    return () => {
      a.pause();
      audioRef.current = null;
    };
  }, []);

  // Load the current track
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !current) return;
    if (a.src !== current.audioUrl) {
      a.src = current.audioUrl;
      setProgress(0);
      setDuration(current.duration);
      reportedRef.current = null;
    }
    a.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  }, [current]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  const pickNext = useCallback(
    (dir: 1 | -1, auto = false) => {
      if (!queue.length) return;
      if (auto && repeat === "one" && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
        return;
      }
      let i: number;
      if (shuffle && queue.length > 1) {
        do i = Math.floor(Math.random() * queue.length);
        while (i === index);
      } else {
        i = index + dir;
      }
      if (i >= queue.length) {
        if (repeat === "off" && auto) {
          setIsPlaying(false);
          return;
        }
        i = 0;
      }
      if (i < 0) i = queue.length - 1;
      // skip tracks the user can't play
      const playable = queue.findIndex((t, k) => k >= i && canPlay(t));
      setIndex(playable === -1 ? i : playable);
    },
    [queue, index, shuffle, repeat, canPlay],
  );

  // Audio element events
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onTime = () => {
      setProgress(a.currentTime);
      if (current && a.currentTime > PLAY_THRESHOLD && reportedRef.current !== current.id) {
        reportedRef.current = current.id;
        libraryService.recordPlay(current.id).catch(() => undefined);
      }
    };
    const onMeta = () => Number.isFinite(a.duration) && setDuration(a.duration);
    const onEnd = () => pickNext(1, true);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("ended", onEnd);
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("ended", onEnd);
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
    };
  }, [current, pickNext]);

  const value = useMemo<PlayerValue>(
    () => ({
      current,
      queue,
      isPlaying,
      progress,
      duration,
      volume,
      muted,
      shuffle,
      repeat,
      lockedTrack,
      analyser,
      canPlay,
      play(track, q) {
        if (!canPlay(track)) {
          setLockedTrack(track);
          return;
        }
        ensureAnalyser();
        if (current?.id === track.id) {
          audioRef.current?.play();
          return;
        }
        const list = q?.length ? q : [track];
        setQueue(list);
        setIndex(Math.max(0, list.findIndex((t) => t.id === track.id)));
      },
      toggle() {
        const a = audioRef.current;
        if (!a || !current) return;
        ensureAnalyser();
        if (a.paused) a.play();
        else a.pause();
      },
      next: () => pickNext(1),
      prev() {
        const a = audioRef.current;
        if (a && a.currentTime > 3) a.currentTime = 0;
        else pickNext(-1);
      },
      seek(sec) {
        if (audioRef.current) audioRef.current.currentTime = sec;
        setProgress(sec);
      },
      setVolume(v) {
        setVolumeState(v);
        if (v > 0) setMuted(false);
      },
      toggleMute: () => setMuted((m) => !m),
      toggleShuffle: () => setShuffle((s) => !s),
      cycleRepeat: () => setRepeat((r) => (r === "off" ? "all" : r === "all" ? "one" : "off")),
      dismissLocked: () => setLockedTrack(null),
    }),
    [current, queue, isPlaying, progress, duration, volume, muted, shuffle, repeat, lockedTrack, analyser, canPlay, pickNext, ensureAnalyser],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside <PlayerProvider>");
  return ctx;
}
