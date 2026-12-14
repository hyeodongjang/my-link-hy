import type { ReactNode } from "react";
import type {
  AccentPreset,
  StoredLinkItem,
  ThemePreset,
} from "@/lib/mylinkStorage";
import { CATEGORY_LABELS } from "@/lib/mylinkStorage";
import { getOgPalette, truncateOgText, type OgPalette } from "@/lib/og/ogTheme";
import {
  extractHostname,
  resolveBrandLogoKey,
  type BrandLogoKey,
} from "@/lib/siteLogo";

export interface StandardOgTemplateProps {
  title: string;
  description: string;
  ctaLabel?: string;
  variant: "home" | "stats";
}

export interface ProfileOgTemplateProps {
  displayName: string;
  nickname: string;
  bio: string;
  avatarDataUrl: string | null;
  avatarInitials: string;
  themePreset: ThemePreset;
  accentColor: AccentPreset;
  activeLinks: StoredLinkItem[];
  linkLogos?: Record<string, string | null>;
  socialCount: number;
  isFallback?: boolean;
}

function LinkGlyph({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function BarChartGlyph({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </svg>
  );
}

function ChevronRightGlyph({
  color,
  size = 18,
}: {
  color: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function MailGlyph({ color, size = 26 }: { color: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function GlobeGlyph({ color, size = 26 }: { color: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}

function OgBrandLogoSvg({
  brand,
  monoColor,
  size = 28,
}: {
  brand: BrandLogoKey;
  monoColor: string;
  size?: number;
}) {
  switch (brand) {
    case "naver-blog":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#03C75A" />
          <path
            d="M8 7.2v9.6h2.2v-1c.5.7 1.3 1.2 2.4 1.2 2 0 3.4-1.5 3.4-3.6s-1.4-3.6-3.4-3.6c-1.1 0-1.9.5-2.4 1.2V7.2H8Zm4.2 4.3c1 0 1.7.8 1.7 1.9s-.7 1.9-1.7 1.9-1.7-.8-1.7-1.9.7-1.9 1.7-1.9Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "naver":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#03C75A" />
          <path
            d="M14.2 12.6 9.6 6.5H6.5v11h3.3v-6.1l4.6 6.1h3.1v-11h-3.3v6.1Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "youtube":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <path
            d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58Z"
            fill="#FF0000"
          />
          <path d="m9.75 15.02 5.75-3.02-5.75-3.02v6.04Z" fill="#FFFFFF" />
        </svg>
      );
    case "kakao":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#FEE500" />
          <path
            d="M12 6.6c-3.5 0-6.3 2.2-6.3 4.9 0 1.7 1.1 3.2 2.8 4.1l-.7 2.6c-.1.2.2.4.4.3l3-2c.3 0 .5.1.8.1 3.5 0 6.3-2.2 6.3-4.9S15.5 6.6 12 6.6Z"
            fill="#3C1E1E"
          />
        </svg>
      );
    case "google":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <path
            d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.3Z"
            fill="#4285F4"
          />
          <path
            d="M12 22c2.7 0 5-.9 6.7-2.5l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.9v2.6C4.6 19.7 8 22 12 22Z"
            fill="#34A853"
          />
          <path
            d="M6.2 13.7c-.2-.6-.3-1.1-.3-1.7s.1-1.2.3-1.7V7.7H2.9C2.3 9 2 10.4 2 12s.3 3 .9 4.3l3.3-2.6Z"
            fill="#FBBC05"
          />
          <path
            d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8 2 4.6 4.3 2.9 7.7l3.3 2.6C7 7.8 9.3 6 12 6Z"
            fill="#EA4335"
          />
        </svg>
      );
    case "github":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={monoColor}>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
          />
        </svg>
      );
    case "instagram":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#E1306C" />
          <rect
            x="6"
            y="6"
            width="12"
            height="12"
            rx="3.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.7"
          />
          <circle
            cx="12"
            cy="12"
            r="2.8"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.7"
          />
          <circle cx="15.8" cy="8.2" r="0.9" fill="#FFFFFF" />
        </svg>
      );
    case "x":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={monoColor}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20" rx="4.5" fill="#0A66C2" />
          <path
            d="M7.5 10.2v7.3H5.2v-7.3h2.3ZM6.35 6.5a1.35 1.35 0 1 1 0 2.7 1.35 1.35 0 0 1 0-2.7ZM18.8 13.1v4.4h-2.3v-4.1c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.4-.1.7v4.1h-2.3s0-6.6 0-7.3h2.3v1c.3-.5.9-1.2 2.1-1.2 1.5 0 2.9 1 2.9 3.1Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "notion":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="3.5"
            stroke={monoColor}
            strokeWidth="1.8"
          />
          <path
            d="M8.5 16.5V7.5h1.8l3.7 5.7V7.5h1.6v9h-1.8l-3.7-5.7v5.7H8.5Z"
            fill={monoColor}
          />
        </svg>
      );
    case "velog":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#20C997" />
          <path
            d="M7.6 7.5h2.5l2 6.8 2-6.8h2.3l-3.1 9h-2.6l-3.1-9Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "tistory":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <circle cx="6.5" cy="7" r="2.1" fill="#FF5A4A" />
          <circle cx="12" cy="7" r="2.1" fill="#FF5A4A" />
          <circle cx="17.5" cy="7" r="2.1" fill="#FF5A4A" />
          <circle cx="12" cy="12.2" r="2.1" fill="#FF5A4A" />
          <circle cx="12" cy="17.4" r="2.1" fill="#FF5A4A" />
        </svg>
      );
  }
}

function OgLinkLogo({
  href,
  emailAddress,
  faviconDataUrl,
  palette,
  size = 28,
}: {
  href: string;
  emailAddress?: string;
  faviconDataUrl?: string | null;
  palette: OgPalette;
  size?: number;
}) {
  if (emailAddress) {
    return <MailGlyph color={palette.accent.main} size={size} />;
  }

  const hostname = extractHostname(href);
  if (hostname) {
    const brand = resolveBrandLogoKey(hostname);
    if (brand) {
      return (
        <OgBrandLogoSvg
          brand={brand}
          monoColor={palette.textPrimary}
          size={size}
        />
      );
    }
  }

  if (faviconDataUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={faviconDataUrl}
        alt=""
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          borderRadius: 6,
          objectFit: "contain",
        }}
      />
    );
  }

  return <GlobeGlyph color={palette.textSecondary} size={size} />;
}

function OgBrandHeader({
  palette,
  variant = "link",
}: {
  palette: OgPalette;
  variant?: "link" | "stats";
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: 9,
          backgroundColor: palette.accent.weak,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {variant === "stats" ? (
          <BarChartGlyph color={palette.accent.main} size={16} />
        ) : (
          <LinkGlyph color={palette.accent.main} size={16} />
        )}
      </div>
      <div
        style={{
          fontSize: 19,
          fontWeight: 700,
          color: palette.textSecondary,
          letterSpacing: "-0.02em",
          display: "flex",
        }}
      >
        MyLink
      </div>
    </div>
  );
}

function CenteredOgShell({
  palette,
  isDark = false,
  topContent,
  centerContent,
  bottomContent,
}: {
  palette: OgPalette;
  isDark?: boolean;
  topContent: ReactNode;
  centerContent: ReactNode;
  bottomContent: ReactNode;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: isDark ? palette.canvasBg : palette.subCardBg,
        fontFamily: "Pretendard",
        padding: "32px 64px",
      }}
    >
      {/* 상단 타이틀/프로필 영역 */}
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {topContent}
      </div>

      {/* 중앙 비주얼 그래픽 영역 */}
      <div
        style={{
          width: 660,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {centerContent}
      </div>

      {/* 하단 설명글 영역 */}
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {bottomContent}
      </div>
    </div>
  );
}

function HomeCenterGraphic({ palette }: { palette: OgPalette }) {
  return (
    <div
      style={{
        width: 540,
        height: 290,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {/* 우상단 소프트 블루 오브 */}
      <div
        style={{
          position: "absolute",
          top: 10,
          right: 52,
          width: 56,
          height: 56,
          borderRadius: 999,
          backgroundColor: palette.accent.weak,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: 999,
            backgroundColor: palette.accent.main,
            display: "flex",
          }}
        />
      </div>

      {/* 뒤쪽 보조 카드 */}
      <div
        style={{
          position: "absolute",
          top: 22,
          left: 58,
          width: 256,
          height: 124,
          borderRadius: 24,
          backgroundColor: palette.cardBg,
          border: `1.5px solid ${palette.border}`,
          transform: "rotate(-6deg)",
          opacity: 0.72,
          display: "flex",
          padding: 20,
          gap: 14,
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 15,
            backgroundColor: palette.pillBg,
            display: "flex",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          <div
            style={{
              width: 96,
              height: 11,
              borderRadius: 6,
              backgroundColor: palette.border,
              display: "flex",
            }}
          />
          <div
            style={{
              width: 64,
              height: 9,
              borderRadius: 5,
              backgroundColor: palette.pillBg,
              display: "flex",
            }}
          />
        </div>
      </div>

      {/* 앞쪽 메인 프로필 카드 */}
      <div
        style={{
          width: 288,
          borderRadius: 28,
          backgroundColor: palette.cardBg,
          border: `1.5px solid ${palette.border}`,
          padding: "22px 22px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          boxShadow: "0 18px 40px rgba(15, 23, 42, 0.08)",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 999,
              backgroundColor: palette.accent.main,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M5 20c0-3.5 3.1-6 7-6s7 2.5 7 6" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div
              style={{
                width: 108,
                height: 13,
                borderRadius: 7,
                backgroundColor: palette.textPrimary,
                display: "flex",
              }}
            />
            <div
              style={{
                width: 72,
                height: 9,
                borderRadius: 5,
                backgroundColor: palette.border,
                display: "flex",
              }}
            />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div
            style={{
              height: 44,
              borderRadius: 14,
              backgroundColor: palette.pillBg,
              padding: "0 14px",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: 999,
                backgroundColor: palette.cardBg,
                display: "flex",
              }}
            />
            <div
              style={{
                width: 96,
                height: 10,
                borderRadius: 5,
                backgroundColor: palette.textTertiary,
                display: "flex",
              }}
            />
          </div>

          <div
            style={{
              height: 44,
              borderRadius: 14,
              backgroundColor: palette.pillBg,
              padding: "0 14px",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: 999,
                backgroundColor: palette.cardBg,
                display: "flex",
              }}
            />
            <div
              style={{
                width: 120,
                height: 10,
                borderRadius: 5,
                backgroundColor: palette.border,
                display: "flex",
              }}
            />
          </div>
        </div>
      </div>

      {/* 토스 블루 플로팅 링크 pill */}
      <div
        style={{
          position: "absolute",
          bottom: 14,
          right: 48,
          height: 52,
          padding: "0 20px",
          borderRadius: 999,
          backgroundColor: palette.accent.main,
          display: "flex",
          alignItems: "center",
          gap: 12,
          boxShadow: "0 14px 28px rgba(49, 130, 246, 0.32)",
        }}
      >
        <LinkGlyph color="#FFFFFF" size={20} />
        <div
          style={{
            width: 82,
            height: 10,
            borderRadius: 5,
            backgroundColor: "rgba(255, 255, 255, 0.92)",
            display: "flex",
          }}
        />
      </div>
    </div>
  );
}

function StatsCenterGraphic({ palette }: { palette: OgPalette }) {
  const bars = [34, 54, 42, 74, 62, 92, 68];

  return (
    <div
      style={{
        width: 540,
        height: 290,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {/* 우상단 소프트 블루 오브 */}
      <div
        style={{
          position: "absolute",
          top: 8,
          right: 46,
          width: 56,
          height: 56,
          borderRadius: 999,
          backgroundColor: palette.accent.weak,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: 999,
            backgroundColor: palette.accent.main,
            display: "flex",
          }}
        />
      </div>

      {/* 메인 차트 카드 */}
      <div
        style={{
          width: 332,
          borderRadius: 28,
          backgroundColor: palette.cardBg,
          border: `1.5px solid ${palette.border}`,
          padding: "22px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          boxShadow: "0 18px 40px rgba(15, 23, 42, 0.08)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: palette.textTertiary,
                display: "flex",
              }}
            >
              주간 누적 클릭
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: palette.textPrimary,
                letterSpacing: "-0.02em",
                display: "flex",
              }}
            >
              1,284회
            </div>
          </div>

          <div
            style={{
              backgroundColor: palette.accent.weak,
              color: palette.accent.onWeak,
              fontSize: 15,
              fontWeight: 700,
              padding: "6px 13px",
              borderRadius: 999,
              display: "flex",
            }}
          >
            +24.8%
          </div>
        </div>

        <div
          style={{
            height: 118,
            borderRadius: 18,
            backgroundColor: palette.subCardBg,
            border: `1px solid ${palette.border}`,
            padding: "14px 16px",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          {bars.map((h, i) => (
            <div
              key={i}
              style={{
                width: 22,
                height: h,
                borderRadius: 7,
                backgroundColor:
                  i === 5 ? palette.accent.main : palette.accent.weak,
                display: "flex",
              }}
            />
          ))}
        </div>
      </div>

      {/* 플로팅 인사이트 pill */}
      <div
        style={{
          position: "absolute",
          bottom: 10,
          right: 36,
          height: 50,
          padding: "0 20px",
          borderRadius: 999,
          backgroundColor: palette.accent.main,
          display: "flex",
          alignItems: "center",
          gap: 9,
          boxShadow: "0 14px 28px rgba(49, 130, 246, 0.32)",
          color: "#FFFFFF",
          fontSize: 16,
          fontWeight: 700,
        }}
      >
        <BarChartGlyph color="#FFFFFF" size={19} />
        <span>실시간 통계</span>
      </div>
    </div>
  );
}

export function renderStandardOgImage({
  title,
  description,
  variant,
}: StandardOgTemplateProps) {
  const palette = getOgPalette("light", "blue");
  const singleLineTitle = title.replace(/\n+/g, " ").trim();

  return (
    <CenteredOgShell
      palette={palette}
      topContent={
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <OgBrandHeader
            palette={palette}
            variant={variant === "stats" ? "stats" : "link"}
          />

          <div
            style={{
              fontSize: 48,
              fontWeight: 700,
              color: palette.textPrimary,
              lineHeight: 1.22,
              letterSpacing: "-0.025em",
              textAlign: "center",
              display: "flex",
            }}
          >
            {singleLineTitle}
          </div>
        </div>
      }
      centerContent={
        variant === "stats" ? (
          <StatsCenterGraphic palette={palette} />
        ) : (
          <HomeCenterGraphic palette={palette} />
        )
      }
      bottomContent={
        <div
          style={{
            fontSize: 25,
            fontWeight: 500,
            color: palette.textSecondary,
            lineHeight: 1.4,
            letterSpacing: "-0.01em",
            textAlign: "center",
            maxWidth: 860,
            display: "flex",
          }}
        >
          {description}
        </div>
      }
    />
  );
}

function getCategoryDisplayName(category: string): string {
  return CATEGORY_LABELS[category] ?? "링크";
}

function getLinkClicks(link: StoredLinkItem): number {
  return Math.max(0, link.totalClicks ?? link.clickCount ?? 0);
}

/**
 * 클릭수 내림차순(동점 시 order 오름차순)으로 상위 N개 링크를 반환합니다.
 */
export function getTopClickedLinks(
  links: StoredLinkItem[],
  limit = 2,
): StoredLinkItem[] {
  return [...links]
    .sort((a, b) => {
      const clickDiff = getLinkClicks(b) - getLinkClicks(a);
      if (clickDiff !== 0) return clickDiff;
      return (a.order ?? 999) - (b.order ?? 999);
    })
    .slice(0, limit);
}

const FALLBACK_SAMPLE_LINKS: Array<{
  id: string;
  title: string;
  subtitle: string;
  href: string;
}> = [
  {
    id: "sample-1",
    title: "유튜브 채널",
    subtitle: "영상과 브이로그 모음",
    href: "https://youtube.com",
  },
  {
    id: "sample-2",
    title: "인스타그램",
    subtitle: "일상과 소식을 공유하는 채널",
    href: "https://instagram.com",
  },
];

export function renderProfileOgImage({
  displayName,
  nickname,
  bio,
  avatarDataUrl,
  avatarInitials,
  themePreset,
  accentColor,
  activeLinks,
  linkLogos = {},
  isFallback = false,
}: ProfileOgTemplateProps) {
  const isDark = themePreset === "dark";
  const palette = getOgPalette(themePreset, accentColor);
  const safeNickname = truncateOgText(nickname || displayName, 16);
  const safeBio = truncateOgText(
    bio || "흩어진 링크와 소셜 채널을 한곳에서 만나보세요.",
    56,
  );
  const topLinks = getTopClickedLinks(activeLinks, 2);

  const displayRows =
    topLinks.length > 0
      ? topLinks.map((link) => ({
          id: link.id,
          title: link.title,
          subtitle: link.subtitle?.trim()
            ? link.subtitle
            : getCategoryDisplayName(link.category),
          href: link.href,
          emailAddress: link.emailAddress,
          faviconDataUrl: linkLogos[link.id] ?? null,
        }))
      : isFallback
        ? FALLBACK_SAMPLE_LINKS.map((item) => ({
            ...item,
            emailAddress: undefined,
            faviconDataUrl: null,
          }))
        : [];

  const initialText = truncateOgText(
    avatarInitials || safeNickname.slice(0, 2).toUpperCase() || "ML",
    2,
  );
  const isMonoDark = themePreset === "dark" && accentColor === "mono";
  const badgeTextColor = isMonoDark ? "#191F28" : "#FFFFFF";

  return (
    <CenteredOgShell
      palette={palette}
      isDark={isDark}
      topContent={
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <OgBrandHeader palette={palette} variant="link" />

          {/* 중앙 프로필 사진 */}
          {avatarDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarDataUrl}
              alt={safeNickname}
              width={98}
              height={98}
              style={{
                width: 98,
                height: 98,
                borderRadius: 999,
                objectFit: "cover",
                border: `3px solid ${palette.cardBg}`,
                boxShadow: "0 10px 24px rgba(15, 23, 42, 0.10)",
              }}
            />
          ) : (
            <div
              style={{
                width: 98,
                height: 98,
                borderRadius: 999,
                backgroundColor: palette.accent.weak,
                color: palette.accent.onWeak,
                fontSize: 34,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: `3px solid ${palette.cardBg}`,
                boxShadow: "0 10px 24px rgba(15, 23, 42, 0.10)",
              }}
            >
              {initialText}
            </div>
          )}

          {/* 아래 닉네임 */}
          <div
            style={{
              fontSize: 48,
              fontWeight: 700,
              color: palette.textPrimary,
              lineHeight: 1.15,
              letterSpacing: "-0.025em",
              textAlign: "center",
              display: "flex",
            }}
          >
            {safeNickname}
          </div>
        </div>
      }
      centerContent={
        <div
          style={{
            width: 640,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {/* 우상단 소프트 액센트 오브 (카드 바깥 여백) */}
          <div
            style={{
              position: "absolute",
              top: -22,
              right: 12,
              width: 58,
              height: 58,
              borderRadius: 999,
              backgroundColor: palette.accent.weak,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: 999,
                backgroundColor: palette.accent.main,
                display: "flex",
              }}
            />
          </div>

          {/* 좌하단 은은한 보조 오브 (카드 바깥 여백) */}
          <div
            style={{
              position: "absolute",
              bottom: -14,
              left: 16,
              width: 38,
              height: 38,
              borderRadius: 999,
              backgroundColor: palette.accent.weak,
              opacity: 0.85,
              display: "flex",
            }}
          />

          {/* 링크 목록 (클릭수 순 상위 2개, 순위/클릭수 비노출) */}
          <div
            style={{
              width: 520,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              position: "relative",
            }}
          >
            {displayRows.length > 0 ? (
              displayRows.map((row) => (
                <div
                  key={row.id}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    backgroundColor: palette.cardBg,
                    border: `1.5px solid ${palette.border}`,
                    borderRadius: 20,
                    padding: "16px 20px",
                    gap: 16,
                    boxShadow: isDark
                      ? "0 6px 18px rgba(0, 0, 0, 0.22)"
                      : "0 6px 18px rgba(15, 23, 42, 0.04)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                    }}
                  >
                    {/* LinkItemCard 왼쪽 로고 배너 박스 */}
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 15,
                        backgroundColor: palette.subCardBg,
                        border: `1px solid ${palette.border}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <OgLinkLogo
                        href={row.href}
                        emailAddress={row.emailAddress}
                        faviconDataUrl={row.faviconDataUrl}
                        palette={palette}
                        size={28}
                      />
                    </div>

                    {/* LinkItemCard 텍스트 */}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 3,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 22,
                          fontWeight: 700,
                          color: palette.textPrimary,
                          letterSpacing: "-0.015em",
                          display: "flex",
                        }}
                      >
                        {truncateOgText(row.title, 20)}
                      </div>
                      <div
                        style={{
                          fontSize: 16,
                          fontWeight: 500,
                          color: palette.textTertiary,
                          display: "flex",
                        }}
                      >
                        {truncateOgText(row.subtitle, 24)}
                      </div>
                    </div>
                  </div>

                  {/* 우측 원형 화살표 버튼 */}
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 999,
                      backgroundColor: palette.pillBg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <ChevronRightGlyph color={palette.textSecondary} size={19} />
                  </div>
                </div>
              ))
            ) : (
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: palette.cardBg,
                  border: `1.5px solid ${palette.border}`,
                  borderRadius: 20,
                  padding: "18px 20px",
                  gap: 16,
                  boxShadow: isDark
                    ? "0 6px 18px rgba(0, 0, 0, 0.22)"
                    : "0 6px 18px rgba(15, 23, 42, 0.04)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 15,
                      backgroundColor: palette.subCardBg,
                      border: `1px solid ${palette.border}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <LinkGlyph color={palette.accent.main} size={24} />
                  </div>
                  <div
                    style={{
                      fontSize: 21,
                      fontWeight: 600,
                      color: palette.textSecondary,
                      display: "flex",
                    }}
                  >
                    링크가 등록될 예정이에요
                  </div>
                </div>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    backgroundColor: palette.pillBg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ChevronRightGlyph color={palette.textSecondary} size={19} />
                </div>
              </div>
            )}
          </div>

          {/* 우측 하단 플로팅 More pill */}
          <div
            style={{
              position: "absolute",
              bottom: -14,
              right: 26,
              height: 44,
              padding: "0 20px",
              borderRadius: 999,
              backgroundColor: palette.accent.main,
              color: badgeTextColor,
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: "-0.01em",
              display: "flex",
              alignItems: "center",
              gap: 8,
              boxShadow: "0 12px 26px rgba(15, 23, 42, 0.18)",
            }}
          >
            <LinkGlyph color={badgeTextColor} size={18} />
            <span>More</span>
          </div>
        </div>
      }
      bottomContent={
        <div
          style={{
            fontSize: 25,
            fontWeight: 500,
            color: palette.textSecondary,
            lineHeight: 1.4,
            letterSpacing: "-0.01em",
            textAlign: "center",
            maxWidth: 860,
            display: "flex",
          }}
        >
          {safeBio}
        </div>
      }
    />
  );
}
