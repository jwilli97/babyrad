"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Release } from "@/lib/unreleased";

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

const trackNumber = (i: number) => String(i + 1).padStart(2, "0");

// Varied periods so the bars don't move in lockstep.
const EQ_BARS = [
  { height: "60%", duration: "0.7s" },
  { height: "100%", duration: "0.5s" },
  { height: "45%", duration: "0.9s" },
  { height: "80%", duration: "0.6s" },
  { height: "55%", duration: "0.8s" },
];

function TransportIcon({ path, size = 16 }: { path: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
      <path d={path} />
    </svg>
  );
}

export function UnreleasedPlayer({ release }: { release: Release }) {
  const { tracks } = release;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);
  // True between choosing a new track and its playback starting, so the
  // pause the browser may report while swapping src isn't taken as a user pause.
  const switching = useRef(false);

  const track = tracks[current];
  const count = tracks.length;

  // Keep the audio element in step with `playing`. Runs after a track change
  // too, once React has swapped the element's src.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!playing) {
      audio.pause();
      return;
    }
    audio.play().catch((err: unknown) => {
      // A newer src or pause interrupted this play() call; nothing to undo.
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (err instanceof DOMException && err.name === "NotSupportedError") setFailed(true);
      switching.current = false;
      setPlaying(false);
    });
  }, [playing, current]);

  if (count === 0) return null;

  function togglePlay() {
    if (failed) {
      // Try the same file again, e.g. after a dropped connection.
      setFailed(false);
      audioRef.current?.load();
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  }

  function selectTrack(index: number) {
    if (index === current) {
      togglePlay();
      return;
    }
    switching.current = true;
    setCurrent(index);
    setTime(0);
    setDuration(0);
    setFailed(false);
    setPlaying(true);
  }

  const step = (delta: number) => selectTrack((current + delta + count) % count);

  function seek(value: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setTime(value);
  }

  const live = playing && !failed;
  const status = failed ? "Signal lost" : playing ? "Now playing" : "Ready";
  const progress = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;
  const statusTone = failed ? "text-fault" : live ? "text-hot" : "text-haze";
  const ledTone = failed ? "led-fault" : live ? "led-live" : "bg-haze";
  const totalLabel = failed ? "Unavailable" : duration ? formatTime(duration) : (track.length ?? "--:--");

  return (
    <section
      aria-labelledby="unreleased-title"
      className="glass relative flex flex-wrap items-start gap-[clamp(14px,2.6vw,28px)] rounded-[18px] p-[clamp(12px,2.4vw,24px)]"
    >
      <audio
        ref={audioRef}
        src={track.src}
        // "none" so nothing loads before hydration; errors and metadata then
        // always arrive after React's handlers are attached.
        preload="none"
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onDurationChange={(e) => {
          const d = e.currentTarget.duration;
          setDuration(Number.isFinite(d) ? d : 0);
        }}
        onPlay={() => {
          switching.current = false;
          setPlaying(true);
        }}
        onPause={() => {
          if (!switching.current) setPlaying(false);
        }}
        onEnded={() => (current < count - 1 ? step(1) : setPlaying(false))}
        onError={() => {
          switching.current = false;
          setFailed(true);
          setPlaying(false);
        }}
      />

      <div className="flex basis-full flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
        <h2
          id="unreleased-title"
          className="chrome-text font-display text-[clamp(20px,3.4vw,34px)] leading-tight tracking-[0.04em] uppercase"
        >
          {release.title}
        </h2>
        <p className="text-[13px] tracking-[0.16em] text-haze uppercase">Classified · not on streaming</p>
      </div>

      <div className="chrome-frame shrink-0 grow-0 basis-[clamp(104px,26vw,280px)] rounded-sm p-[clamp(3px,0.6vw,6px)]">
        {release.cover ? (
          <Image
            src={release.cover}
            alt={`${release.title} cover art`}
            width={560}
            height={560}
            className="aspect-square w-full object-cover"
          />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center bg-[#0a1c52] text-sm text-[#c9d8f5]">
            Cover art
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-[1.5_1_190px] flex-col gap-[clamp(8px,1.4vw,14px)]">
        <div className="flex items-center justify-between gap-3">
          <span className={`flex items-center gap-2 font-pixel text-[9px] leading-relaxed uppercase ${statusTone}`}>
            <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${ledTone}`} />
            {status}
          </span>
          <div aria-hidden="true" className="flex h-5 shrink-0 items-end gap-0.75">
            {live ? (
              EQ_BARS.map((bar) => (
                <span
                  key={bar.duration}
                  className="eq-bar w-1.25 bg-neon"
                  style={{ height: bar.height, animationDuration: bar.duration }}
                />
              ))
            ) : (
              <span className="h-1 w-9.25 bg-[repeating-linear-gradient(90deg,#5f76a8_0_5px,transparent_5px_8px)]" />
            )}
          </div>
        </div>

        <p role="status" className="sr-only">
          {`${status}: ${trackNumber(current)}, ${track.title}`}
        </p>
        <p aria-hidden="true" className="line-clamp-2 text-[clamp(20px,2.6vw,30px)] leading-[1.15] wrap-anywhere text-white">
          {trackNumber(current)} · {track.title}
        </p>

        <div>
          <div className="relative h-6">
            <div aria-hidden="true" className="absolute inset-x-0 top-2.5 h-1 rounded-xs bg-[rgb(190_215_255/0.25)]">
              <div
                className="h-full rounded-xs bg-neon shadow-[0_0_10px_var(--color-neon)]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <input
              type="range"
              aria-label="Seek"
              aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
              className="seek absolute inset-0"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(time, duration || 0)}
              disabled={!duration || failed}
              onChange={(e) => seek(Number(e.currentTarget.value))}
            />
          </div>
          <div className="flex justify-between gap-2 text-sm text-haze">
            <span>{formatTime(time)}</span>
            <span>{totalLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 pb-1">
          <button
            type="button"
            aria-label="Previous track"
            onClick={() => step(-1)}
            className="key steel-key flex size-12 cursor-pointer items-center justify-center rounded-full text-[#06102e]"
          >
            <TransportIcon path="M4 3h2v14H4zM17 3v14L7 10z" />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            onClick={togglePlay}
            className="key neon-key flex size-15 cursor-pointer items-center justify-center rounded-full text-[#06102e]"
          >
            <TransportIcon size={22} path={playing ? "M5 3h4v14H5zM11 3h4v14h-4z" : "M6 3v14l11-7z"} />
          </button>
          <button
            type="button"
            aria-label="Next track"
            onClick={() => step(1)}
            className="key steel-key flex size-12 cursor-pointer items-center justify-center rounded-full text-[#06102e]"
          >
            <TransportIcon path="M14 3h2v14h-2zM3 3v14l10-7z" />
          </button>
        </div>
      </div>

      <ol className="min-w-0 flex-[1_1_300px] border-t border-[rgb(190_215_255/0.22)]">
        {tracks.map((t, i) => {
          const isCurrent = i === current;
          const isLive = isCurrent && live;
          return (
            <li key={t.src} className="border-b border-[rgb(190_215_255/0.22)]">
              <button
                type="button"
                onClick={() => selectTrack(i)}
                aria-current={isCurrent ? "true" : undefined}
                aria-label={`${isLive ? "Pause" : "Play"} track ${trackNumber(i)}, ${t.title}`}
                className={`key track-row flex min-h-13 w-full cursor-pointer items-center gap-3 px-3 py-2 text-left text-[17px] leading-[1.2] ${
                  isCurrent ? "bg-white/12 text-white" : "text-frost"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-2 shrink-0 rounded-full ${isLive ? "led-live" : isCurrent ? "bg-haze" : "bg-dim"}`}
                />
                <span className="w-5.5 shrink-0 text-haze">{trackNumber(i)}</span>
                <span className="line-clamp-2 min-w-0 flex-1 wrap-anywhere">
                  {t.title}
                </span>
                {t.length ? <span className="text-haze">{t.length}</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
