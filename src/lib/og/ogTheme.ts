import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { AccentPreset, ThemePreset } from "@/lib/mylinkStorage";
import {
  extractHostname,
  getGoogleFaviconUrl,
  resolveBrandLogoKey,
} from "@/lib/siteLogo";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export const OG_CONTENT_TYPE = "image/png";

export interface OgAccentColors {
  main: string;
  weak: string;
  onWeak: string;
}

const ACCENT_HEX_MAP: Record<
  AccentPreset,
  { light: OgAccentColors; dark: OgAccentColors }
> = {
  red: {
    light: { main: "#F04452", weak: "#FDECEE", onWeak: "#D92B3A" },
    dark: { main: "#F25A66", weak: "#3A2024", onWeak: "#FF7B85" },
  },
  orange: {
    light: { main: "#F27430", weak: "#FFF1E8", onWeak: "#D15817" },
    dark: { main: "#F58A4B", weak: "#3A281E", onWeak: "#FFA066" },
  },
  amber: {
    light: { main: "#D99100", weak: "#FFF6E0", onWeak: "#B07400" },
    dark: { main: "#F5B82E", weak: "#382E1B", onWeak: "#FFD05B" },
  },
  emerald: {
    light: { main: "#159E63", weak: "#E7F7EF", onWeak: "#0E7E4D" },
    dark: { main: "#2BB87B", weak: "#1A3328", onWeak: "#4CD498" },
  },
  teal: {
    light: { main: "#0F96A6", weak: "#E6F6F8", onWeak: "#0B7885" },
    dark: { main: "#2BB4C4", weak: "#193236", onWeak: "#54CFDE" },
  },
  blue: {
    light: { main: "#3182F6", weak: "#E8F3FF", onWeak: "#1B64DA" },
    dark: { main: "#4593FC", weak: "#1D2C44", onWeak: "#6BA8FF" },
  },
  violet: {
    light: { main: "#6D55F5", weak: "#F0EEFF", onWeak: "#553CE0" },
    dark: { main: "#8672FF", weak: "#262242", onWeak: "#A393FF" },
  },
  rose: {
    light: { main: "#E84A85", weak: "#FDECF3", onWeak: "#C92E69" },
    dark: { main: "#F2669B", weak: "#3A202B", onWeak: "#FF87B4" },
  },
  brown: {
    light: { main: "#8B5E42", weak: "#F5EFEA", onWeak: "#6E4831" },
    dark: { main: "#B58262", weak: "#332922", onWeak: "#D19F80" },
  },
  mono: {
    light: { main: "#191F28", weak: "#ECEEF2", onWeak: "#191F28" },
    dark: { main: "#EAECEF", weak: "#32343A", onWeak: "#FFFFFF" },
  },
};

export interface OgPalette {
  canvasBg: string;
  cardBg: string;
  subCardBg: string;
  border: string;
  subBorder: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  pillBg: string;
  pillText: string;
  accent: OgAccentColors;
  glowColor: string;
}

export function getOgPalette(
  themePreset: ThemePreset = "light",
  accentColor: AccentPreset = "blue",
): OgPalette {
  const isDark = themePreset === "dark";
  const accentEntry = ACCENT_HEX_MAP[accentColor] ?? ACCENT_HEX_MAP.blue;
  const accent = isDark ? accentEntry.dark : accentEntry.light;

  if (isDark) {
    return {
      canvasBg: "#141519",
      cardBg: "#1D1F25",
      subCardBg: "#252830",
      border: "rgba(255, 255, 255, 0.10)",
      subBorder: "rgba(255, 255, 255, 0.08)",
      textPrimary: "#FFFFFF",
      textSecondary: "#C4C9D4",
      textTertiary: "#8B95A1",
      pillBg: "#2A2D37",
      pillText: "#D1D6DB",
      accent,
      glowColor: `${accent.main}26`,
    };
  }

  return {
    canvasBg: "#F2F4F6",
    cardBg: "#FFFFFF",
    subCardBg: "#F9FAFB",
    border: "#E5E8EB",
    subBorder: "#E5E8EB",
    textPrimary: "#191F28",
    textSecondary: "#4E5968",
    textTertiary: "#8B95A1",
    pillBg: "#F2F4F6",
    pillText: "#4E5968",
    accent,
    glowColor: `${accent.main}18`,
  };
}

let cachedFontsPromise: Promise<
  Array<{ name: string; data: ArrayBuffer; style: "normal"; weight: 400 | 600 | 700 }>
> | null = null;

export async function loadOgFonts() {
  if (!cachedFontsPromise) {
    const fontsDir = join(process.cwd(), "src", "lib", "og", "fonts");
    cachedFontsPromise = Promise.all([
      readFile(join(fontsDir, "Pretendard-Regular.otf")),
      readFile(join(fontsDir, "Pretendard-SemiBold.otf")),
      readFile(join(fontsDir, "Pretendard-Bold.otf")),
    ]).then(([regular, semibold, bold]) => [
      {
        name: "Pretendard",
        data: Uint8Array.from(regular).buffer,
        style: "normal" as const,
        weight: 400 as const,
      },
      {
        name: "Pretendard",
        data: Uint8Array.from(semibold).buffer,
        style: "normal" as const,
        weight: 600 as const,
      },
      {
        name: "Pretendard",
        data: Uint8Array.from(bold).buffer,
        style: "normal" as const,
        weight: 700 as const,
      },
    ]);
  }
  return cachedFontsPromise;
}

export function truncateOgText(text: string, maxLength: number): string {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, Math.max(0, maxLength - 1))}…`;
}

async function fetchSafeImageDataUrl(
  imageUrl?: string,
  timeoutMs = 2000,
): Promise<string | null> {
  if (!imageUrl) return null;
  const trimmed = imageUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("data:image/")) {
    return trimmed;
  }
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return null;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(trimmed, {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeoutId);

    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.startsWith("image/")) return null;
    // Satori는 svg data url이나 webp 일부를 처리하지 못할 수 있어 png/jpeg/gif 우선 허용
    if (
      !contentType.includes("png") &&
      !contentType.includes("jpeg") &&
      !contentType.includes("jpg") &&
      !contentType.includes("gif")
    ) {
      return null;
    }

    const arrayBuffer = await res.arrayBuffer();
    if (arrayBuffer.byteLength > 2 * 1024 * 1024) return null;
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    return `data:${contentType.split(";")[0]};base64,${base64}`;
  } catch {
    return null;
  }
}

export async function fetchSafeAvatarDataUrl(
  avatarUrl?: string,
): Promise<string | null> {
  return fetchSafeImageDataUrl(avatarUrl, 2000);
}

/**
 * 12개 주요 브랜드가 아닌 일반 도메인 링크의 Google Favicon PNG를 Data URL로 가져옵니다.
 * 실패 시 null을 반환해 기본 지구본 아이콘으로 폴백합니다.
 */
export async function fetchLinkLogoDataUrl(
  href: string,
  emailAddress?: string,
): Promise<string | null> {
  if (emailAddress) return null;
  const hostname = extractHostname(href);
  if (!hostname) return null;
  if (resolveBrandLogoKey(hostname)) return null;

  return fetchSafeImageDataUrl(getGoogleFaviconUrl(hostname), 1200);
}
