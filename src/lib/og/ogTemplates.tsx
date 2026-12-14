import type { ReactNode } from "react";
import type {
  AccentPreset,
  StoredLinkItem,
  ThemePreset,
} from "@/lib/mylinkStorage";
import { CATEGORY_LABELS } from "@/lib/mylinkStorage";
import { getOgPalette, truncateOgText, type OgPalette } from "@/lib/og/ogTheme";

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
  size = 16,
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
        padding: "38px 64px",
      }}
    >
      {/* 상단 타이틀/브랜드 영역 */}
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
          width: 540,
          height: 300,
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
        width: "100%",
        height: "100%",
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
          top: 12,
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
          top: 26,
          left: 58,
          width: 256,
          height: 126,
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
          bottom: 18,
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
  const bars = [36, 58, 44, 78, 66, 96, 72];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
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
          width: 316,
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
                fontSize: 12,
                fontWeight: 600,
                color: palette.textTertiary,
                display: "flex",
              }}
            >
              주간 누적 클릭
            </div>
            <div
              style={{
                fontSize: 25,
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
              fontSize: 13,
              fontWeight: 700,
              padding: "6px 12px",
              borderRadius: 999,
              display: "flex",
            }}
          >
            +24.8%
          </div>
        </div>

        <div
          style={{
            height: 124,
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
                width: 21,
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
          bottom: 14,
          right: 40,
          height: 48,
          padding: "0 18px",
          borderRadius: 999,
          backgroundColor: palette.accent.main,
          display: "flex",
          alignItems: "center",
          gap: 8,
          boxShadow: "0 14px 28px rgba(49, 130, 246, 0.32)",
          color: "#FFFFFF",
          fontSize: 14,
          fontWeight: 700,
        }}
      >
        <BarChartGlyph color="#FFFFFF" size={18} />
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
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                backgroundColor: palette.accent.weak,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {variant === "stats" ? (
                <BarChartGlyph color={palette.accent.main} size={17} />
              ) : (
                <LinkGlyph color={palette.accent.main} size={17} />
              )}
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: palette.textSecondary,
                letterSpacing: "-0.02em",
                display: "flex",
              }}
            >
              MyLink
            </div>
          </div>

          <div
            style={{
              fontSize: 42,
              fontWeight: 700,
              color: palette.textPrimary,
              lineHeight: 1.24,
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
            fontSize: 21,
            fontWeight: 500,
            color: palette.textSecondary,
            lineHeight: 1.45,
            letterSpacing: "-0.01em",
            textAlign: "center",
            maxWidth: 780,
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

const FALLBACK_SAMPLE_LINKS: Array<{
  id: string;
  title: string;
  subtitle: string;
}> = [
  {
    id: "sample-1",
    title: "포트폴리오 & 프로젝트",
    subtitle: "주요 작업물과 이력을 한눈에",
  },
  {
    id: "sample-2",
    title: "인스타그램",
    subtitle: "일상과 소식을 공유하는 채널",
  },
  {
    id: "sample-3",
    title: "블로그 & 아티클",
    subtitle: "개발과 디자인 회고 모음",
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
  isFallback = false,
}: ProfileOgTemplateProps) {
  const isDark = themePreset === "dark";
  const palette = getOgPalette(themePreset, accentColor);
  const safeNickname = truncateOgText(nickname || displayName, 18);
  const safeBio = truncateOgText(
    bio || "흩어진 링크와 소셜 채널을 한곳에서 만나보세요.",
    64,
  );
  const topLinks = [...activeLinks]
    .sort((a, b) => {
      const clickDiff = getLinkClicks(b) - getLinkClicks(a);
      if (clickDiff !== 0) return clickDiff;
      return (a.order ?? 999) - (b.order ?? 999);
    })
    .slice(0, 3);

  const displayRows =
    topLinks.length > 0
      ? topLinks.map((link) => ({
          id: link.id,
          title: link.title,
          subtitle: link.subtitle?.trim()
            ? link.subtitle
            : getCategoryDisplayName(link.category),
        }))
      : isFallback
        ? FALLBACK_SAMPLE_LINKS
        : [];

  const initialText = truncateOgText(
    avatarInitials || safeNickname.slice(0, 2).toUpperCase() || "ML",
    2,
  );
  const isMonoDark = themePreset === "dark" && accentColor === "mono";
  const badgeTextColor = isMonoDark ? "#191F28" : "#FFFFFF";
  const badgeBarColor = isMonoDark
    ? "rgba(25, 31, 40, 0.85)"
    : "rgba(255, 255, 255, 0.92)";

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
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 8,
                backgroundColor: palette.accent.weak,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <LinkGlyph color={palette.accent.main} size={14} />
            </div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: palette.textTertiary,
                letterSpacing: "-0.02em",
                display: "flex",
              }}
            >
              MyLink
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {avatarDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarDataUrl}
                alt={safeNickname}
                width={46}
                height={46}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 999,
                  objectFit: "cover",
                  border: `1.5px solid ${palette.border}`,
                }}
              />
            ) : (
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 999,
                  backgroundColor: palette.accent.weak,
                  color: palette.accent.onWeak,
                  fontSize: 18,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {initialText}
              </div>
            )}

            <div
              style={{
                fontSize: 42,
                fontWeight: 700,
                color: palette.textPrimary,
                lineHeight: 1.2,
                letterSpacing: "-0.025em",
                display: "flex",
              }}
            >
              {safeNickname}
            </div>
          </div>
        </div>
      }
      centerContent={
        <div
          style={{
            width: 580,
            height: 300,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {/* 우상단 소프트 액센트 오브 */}
          <div
            style={{
              position: "absolute",
              top: 6,
              right: 14,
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

          {/* 좌하단 은은한 보조 오브 */}
          <div
            style={{
              position: "absolute",
              bottom: 18,
              left: 10,
              width: 38,
              height: 38,
              borderRadius: 999,
              backgroundColor: palette.accent.weak,
              opacity: 0.75,
              display: "flex",
            }}
          />

          {/* 링크 목록 (클릭수 순 상위 3개, 순위/클릭수 비노출) */}
          <div
            style={{
              width: 484,
              display: "flex",
              flexDirection: "column",
              gap: 10,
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
                    borderRadius: 18,
                    padding: "13px 16px",
                    gap: 14,
                    boxShadow: isDark
                      ? "0 6px 18px rgba(0, 0, 0, 0.22)"
                      : "0 6px 18px rgba(15, 23, 42, 0.04)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    {/* LinkItemCard 왼쪽 아이콘 박스 */}
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 13,
                        backgroundColor: palette.subCardBg,
                        border: `1px solid ${palette.border}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <LinkGlyph color={palette.accent.main} size={20} />
                    </div>

                    {/* LinkItemCard 텍스트 */}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 16,
                          fontWeight: 700,
                          color: palette.textPrimary,
                          letterSpacing: "-0.015em",
                          display: "flex",
                        }}
                      >
                        {truncateOgText(row.title, 24)}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: palette.textTertiary,
                          display: "flex",
                        }}
                      >
                        {truncateOgText(row.subtitle, 28)}
                      </div>
                    </div>
                  </div>

                  {/* 우측 원형 화살표 버튼 */}
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 999,
                      backgroundColor: palette.pillBg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <ChevronRightGlyph color={palette.textSecondary} size={16} />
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
                  borderRadius: 18,
                  padding: "16px 18px",
                  gap: 14,
                  boxShadow: isDark
                    ? "0 6px 18px rgba(0, 0, 0, 0.22)"
                    : "0 6px 18px rgba(15, 23, 42, 0.04)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 13,
                      backgroundColor: palette.subCardBg,
                      border: `1px solid ${palette.border}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <LinkGlyph color={palette.accent.main} size={20} />
                  </div>
                  <div
                    style={{
                      fontSize: 16,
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
                    width: 32,
                    height: 32,
                    borderRadius: 999,
                    backgroundColor: palette.pillBg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ChevronRightGlyph color={palette.textSecondary} size={16} />
                </div>
              </div>
            )}
          </div>

          {/* 우측 하단 플로팅 그래픽 pill */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              right: 8,
              height: 42,
              padding: "0 18px",
              borderRadius: 999,
              backgroundColor: palette.accent.main,
              display: "flex",
              alignItems: "center",
              gap: 10,
              boxShadow: "0 12px 24px rgba(15, 23, 42, 0.16)",
            }}
          >
            <LinkGlyph color={badgeTextColor} size={17} />
            <div
              style={{
                width: 68,
                height: 9,
                borderRadius: 5,
                backgroundColor: badgeBarColor,
                display: "flex",
              }}
            />
          </div>
        </div>
      }
      bottomContent={
        <div
          style={{
            fontSize: 21,
            fontWeight: 500,
            color: palette.textSecondary,
            lineHeight: 1.45,
            letterSpacing: "-0.01em",
            textAlign: "center",
            maxWidth: 780,
            display: "flex",
          }}
        >
          {safeBio}
        </div>
      }
    />
  );
}
