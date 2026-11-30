export type VideoAspect = "16:9" | "9:16";

export interface ResolvedIntroVideo {
  provider: "local" | "youtube" | "embed";
  src: string;
  thumbnailUrl?: string;
  aspect: VideoAspect;
  title: string;
  durationLabel?: string;
}

/**
 * Primary Nodus Labs / Basaltium (BSL-01) intro film source.
 * Uses the self-hosted 1080x1920 MP4 by default.
 * Can optionally be overridden via NEXT_PUBLIC_INTRO_VIDEO_URL (YouTube or direct embed URL).
 */
const DEFAULT_VIDEO_SRC = "/videos/basaltium-film.mp4";
const DEFAULT_VIDEO_ASPECT: VideoAspect = "9:16";

export const INTRO_VIDEO_META = {
  title: "Basaltium (BSL-01) Film",
  subtitle: "A short look at hardwired Edge AI silicon by Nodus Labs.",
  durationLabel: "0:31",
};

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const vParam = url.searchParams.get("v");
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const segments = url.pathname.split("/").filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === "embed" ||
          segments[0] === "shorts" ||
          segments[0] === "live")
      ) {
        const id = segments[1];
        return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function getIntroVideo(): ResolvedIntroVideo | null {
  const raw = (process.env.NEXT_PUBLIC_INTRO_VIDEO_URL || DEFAULT_VIDEO_SRC).trim();
  if (!raw) return null;

  // Local self-hosted MP4/WebM asset under /public
  if (raw.startsWith("/")) {
    return {
      provider: "local",
      src: raw,
      aspect: DEFAULT_VIDEO_ASPECT,
      title: INTRO_VIDEO_META.title,
      durationLabel: INTRO_VIDEO_META.durationLabel,
    };
  }

  const ytId = extractYouTubeId(raw);
  if (ytId) {
    const isShort = raw.includes("/shorts/");
    return {
      provider: "youtube",
      src: `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`,
      thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`,
      aspect: isShort ? "9:16" : "16:9",
      title: INTRO_VIDEO_META.title,
    };
  }

  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return {
        provider: "embed",
        src: parsed.toString(),
        aspect: DEFAULT_VIDEO_ASPECT,
        title: INTRO_VIDEO_META.title,
      };
    }
  } catch {
    return null;
  }

  return null;
}
