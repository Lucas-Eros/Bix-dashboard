"use client";

import { useEffect, useRef } from "react";
import { breakpoints } from "@/styles/media";

/** Plays only where the login page shows the video panel (see `login.styles.ts`). */
const PLAYBACK_QUERY = `(min-width: ${breakpoints.login + 1}px) and (prefers-reduced-motion: no-preference)`;

type LoginVideoProps = {
  src: string;
  className?: string;
};

/**
 * Decorative video for the login page. It plays once and stays on its last frame. Playback starts from JavaScript instead of
 * `autoPlay`, so it stays paused for users who ask for reduced motion and on small screens,
 * where the panel is hidden.
 */
export function LoginVideo({ src, className }: LoginVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const playback = window.matchMedia(PLAYBACK_QUERY);
    const sync = () => {
      if (!playback.matches) {
        video.pause();
        return;
      }
      // Plays once: calling `play()` after the end would restart it instead of keeping the last frame.
      if (video.ended) return;
      // React does not render `muted` as an attribute, and browsers only autoplay muted media.
      video.muted = true;
      // A blocked play leaves the first frame on screen, which is fine for a decorative video.
      video.play().catch(() => {});
    };

    sync();
    playback.addEventListener("change", sync);
    return () => playback.removeEventListener("change", sync);
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      className={className}
      muted
      playsInline
      preload="metadata"
      aria-hidden="true"
    />
  );
}
