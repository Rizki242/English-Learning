"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Pemutar efek suara sederhana.
 *
 * Sengaja dibuat tahan banting: kalau file suaranya belum ada atau browser
 * memblokir autoplay, fungsinya diam saja dan tidak melempar error —
 * suara hanyalah pemanis, bukan syarat kuis bisa berjalan.
 */
export const useAudio = (src: string) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(src);
    audio.preload = "auto";
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [src]);

  return useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = 0;
    void audio.play().catch(() => {
      /* diabaikan: autoplay diblokir atau file tidak ditemukan */
    });
  }, []);
};
