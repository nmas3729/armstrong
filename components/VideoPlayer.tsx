"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type VideoPlayerProps = {
  className: string;
  source: string;
  poster: string;
  label: string;
  imageSizes: string;
};

const fallbackPoster = "/video-posters/fallback.svg";

export default function VideoPlayer({
  className,
  source,
  poster,
  label,
  imageSizes,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasPlaybackError, setHasPlaybackError] = useState(false);
  const [hasPosterError, setHasPosterError] = useState(false);

  function playVideo() {
    const video = videoRef.current;
    if (!video) return;

    if (!hasStarted) {
      video.src = source;
      setHasStarted(true);
    }

    setHasPlaybackError(false);
    setIsBuffering(true);
    void video.play().catch(() => {
      setIsBuffering(false);
      setHasPlaybackError(true);
    });
  }

  return (
    <div className={`video-player-shell ${className}`}>
      <Image
        className="video-player-poster"
        src={hasPosterError ? fallbackPoster : poster}
        alt=""
        fill
        sizes={imageSizes}
        loading="lazy"
        unoptimized
        onError={() => setHasPosterError(true)}
      />
      <video
        ref={videoRef}
        className={`video-player-media${hasStarted ? " is-active" : ""}`}
        controls={hasStarted}
        playsInline
        preload="none"
        aria-label={label}
        onPlaying={() => {
          setIsBuffering(false);
          setHasPlaybackError(false);
        }}
        onWaiting={() => setIsBuffering(true)}
        onError={() => {
          setIsBuffering(false);
          setHasPlaybackError(true);
        }}
      />
      {!hasStarted && (
        <button
          className="video-play-button"
          type="button"
          onClick={playVideo}
          aria-label={`Play ${label}`}
        >
          <span className="video-play-icon" aria-hidden="true" />
        </button>
      )}
      {isBuffering && (
        <div className="video-loading-indicator" role="status">
          <span className="video-loading-spinner" aria-hidden="true" />
          <span>Loading video…</span>
        </div>
      )}
      {hasPlaybackError && (
        <div className="video-error-message" role="alert">
          <p>Video couldn&apos;t be played.</p>
          <button type="button" onClick={playVideo}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
