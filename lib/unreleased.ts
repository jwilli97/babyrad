export type Track = {
  title: string;
  /** Path under /public, e.g. "/audio/unreleased-i/01.mp3". */
  src: string;
  /** Shown in the list before the file's real length has loaded, e.g. "3:12". */
  length?: string;
};

export type Release = {
  title: string;
  /** Path under /public, or null to show the placeholder label. */
  cover: string | null;
  tracks: Track[];
};

// Replace the placeholder titles and drop the audio files into
// public/audio/unreleased-i/ with matching names.
export const unreleasedI: Release = {
  title: "Unreleased I",
  cover: null,
  tracks: [
    { title: "Track 01", src: "/audio/unreleased-i/01.mp3" },
    { title: "Track 02", src: "/audio/unreleased-i/02.mp3" },
    { title: "Track 03", src: "/audio/unreleased-i/03.mp3" },
    { title: "Track 04", src: "/audio/unreleased-i/04.mp3" },
    { title: "Track 05", src: "/audio/unreleased-i/05.mp3" },
  ],
};
