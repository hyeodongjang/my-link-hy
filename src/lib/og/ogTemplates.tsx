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
  ctaLabel: string;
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

function HeroSplitShell({
  palette,
  leftContent,
  rightContent,
}: {
  palette: OgPalette;
  leftContent: ReactNode;
  rightContent: ReactNode;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: palette.canvasBg,
        fontFamily: "Pretendard",
        padding: 44,
      }}
    >
      {/* LoginView 히어로 섹션과 동일한 2컬럼 스플릿 카드 */}
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          backgroundColor: palette.cardBg,
          borderRadius: 36,
          border: `1px solid ${palette.border}`,
          overflow: "hidden",
          boxShadow: "0 12px 36px rgba(15, 23, 42, 0.06)",
        }}
      >
        {/* 좌측 비주얼 그래픽 영역 (bg-grey-50 + 우측 보더) */}
        <div
          style={{
            width: "51%",
            height: "100%",
            backgroundColor: palette.subCardBg,
            borderRight: `1px solid ${palette.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {leftContent}
        </div>

        {/* 우측 액션/타이틀 영역 (bg-white) */}
        <div
          style={{
            width: "49%",
            height: "100%",
            backgroundColor: palette.cardBg,
            padding: "52px 54px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          {rightContent}
        </div>
      </div>
    </div>
  );
}

function HomeHeroGraphic({ palette }: { palette: OgPalette }) {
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
          top: 56,
          right: 68,
          width: 68,
          height: 68,
          borderRadius: 999,
          backgroundColor: palette.accent.weak,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 26,
            height: 26,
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
          top: 96,
          left: 86,
          width: 290,
          height: 150,
          borderRadius: 28,
          backgroundColor: palette.cardBg,
          border: `1.5px solid ${palette.border}`,
          transform: "rotate(-6deg)",
          opacity: 0.72,
          display: "flex",
          padding: 24,
          gap: 16,
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: palette.pillBg,
            display: "flex",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div
            style={{
              width: 110,
              height: 12,
              borderRadius: 6,
              backgroundColor: palette.border,
              display: "flex",
            }}
          />
          <div
            style={{
              width: 72,
              height: 10,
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
          width: 312,
          borderRadius: 32,
          backgroundColor: palette.cardBg,
          border: `1.5px solid ${palette.border}`,
          padding: "28px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          boxShadow: "0 20px 44px rgba(15, 23, 42, 0.08)",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 999,
              backgroundColor: palette.accent.main,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="24"
              height="24"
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
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            <div
              style={{
                width: 118,
                height: 15,
                borderRadius: 8,
                backgroundColor: palette.textPrimary,
                display: "flex",
              }}
            />
            <div
              style={{
                width: 78,
                height: 10,
                borderRadius: 5,
                backgroundColor: palette.border,
                display: "flex",
              }}
            />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{
              height: 52,
              borderRadius: 16,
              backgroundColor: palette.pillBg,
              padding: "0 16px",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: 999,
                backgroundColor: palette.cardBg,
                display: "flex",
              }}
            />
            <div
              style={{
                width: 106,
                height: 11,
                borderRadius: 6,
                backgroundColor: palette.textTertiary,
                display: "flex",
              }}
            />
          </div>

          <div
            style={{
              height: 52,
              borderRadius: 16,
              backgroundColor: palette.pillBg,
              padding: "0 16px",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: 999,
                backgroundColor: palette.cardBg,
                display: "flex",
              }}
            />
            <div
              style={{
                width: 132,
                height: 11,
                borderRadius: 6,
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
          bottom: 104,
          right: 76,
          height: 64,
          padding: "0 24px",
          borderRadius: 999,
          backgroundColor: palette.accent.main,
          display: "flex",
          alignItems: "center",
          gap: 14,
          boxShadow: "0 16px 32px rgba(49, 130, 246, 0.34)",
        }}
      >
        <LinkGlyph color="#FFFFFF" size={24} />
        <div
          style={{
            width: 96,
            height: 12,
            borderRadius: 6,
            backgroundColor: "rgba(255, 255, 255, 0.92)",
            display: "flex",
          }}
        />
      </div>
    </div>
  );
}

function StatsHeroGraphic({ palette }: { palette: OgPalette }) {
  const bars = [44, 72, 56, 98, 84, 122, 92];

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
          top: 56,
          right: 68,
          width: 68,
          height: 68,
          borderRadius: 999,
          backgroundColor: palette.accent.weak,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 26,
            height: 26,
            borderRadius: 999,
            backgroundColor: palette.accent.main,
            display: "flex",
          }}
        />
      </div>

      {/* 메인 차트 카드 */}
      <div
        style={{
          width: 320,
          borderRadius: 32,
          backgroundColor: palette.cardBg,
          border: `1.5px solid ${palette.border}`,
          padding: "28px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 22,
          boxShadow: "0 20px 44px rgba(15, 23, 42, 0.08)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div
              style={{
                fontSize: 13,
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
              fontSize: 14,
              fontWeight: 700,
              padding: "7px 14px",
              borderRadius: 999,
              display: "flex",
            }}
          >
            +24.8%
          </div>
        </div>

        <div
          style={{
            height: 152,
            borderRadius: 20,
            backgroundColor: palette.subCardBg,
            border: `1px solid ${palette.border}`,
            padding: "16px 18px",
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
                borderRadius: 8,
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
          bottom: 96,
          right: 76,
          height: 58,
          padding: "0 22px",
          borderRadius: 999,
          backgroundColor: palette.accent.main,
          display: "flex",
          alignItems: "center",
          gap: 10,
          boxShadow: "0 16px 32px rgba(49, 130, 246, 0.34)",
          color: "#FFFFFF",
          fontSize: 15,
          fontWeight: 700,
        }}
      >
        <BarChartGlyph color="#FFFFFF" size={20} />
        <span>실시간 통계</span>
      </div>
    </div>
  );
}

export function renderStandardOgImage({
  title,
  description,
  ctaLabel,
  variant,
}: StandardOgTemplateProps) {
  const palette = getOgPalette("light", "blue");

  return (
    <HeroSplitShell
      palette={palette}
      leftContent={
        variant === "stats" ? (
          <StatsHeroGraphic palette={palette} />
        ) : (
          <HomeHeroGraphic palette={palette} />
        )
      }
      rightContent={
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
          }}
        >
          {/* LoginView 우측 상단 아이콘 박스 */}
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                backgroundColor: palette.accent.weak,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {variant === "stats" ? (
                <BarChartGlyph color={palette.accent.main} size={26} />
              ) : (
                <LinkGlyph color={palette.accent.main} size={26} />
              )}
            </div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: palette.textTertiary,
                letterSpacing: "-0.02em",
                display: "flex",
              }}
            >
              MyLink
            </div>
          </div>

          <div
            style={{
              marginTop: 28,
              fontSize: 44,
              fontWeight: 700,
              color: palette.textPrimary,
              lineHeight: 1.24,
              letterSpacing: "-0.025em",
              whiteSpace: "pre-line",
              display: "flex",
            }}
          >
            {title}
          </div>

          <div
            style={{
              marginTop: 18,
              fontSize: 20,
              fontWeight: 400,
              color: palette.textSecondary,
              lineHeight: 1.5,
              letterSpacing: "-0.005em",
              display: "flex",
            }}
          >
            {description}
          </div>

          {/* LoginView CTA 버튼 무드 */}
          <div
            style={{
              marginTop: 34,
              height: 54,
              padding: "0 28px",
              borderRadius: 16,
              backgroundColor: palette.accent.main,
              color: "#FFFFFF",
              fontSize: 18,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {ctaLabel}
          </div>
        </div>
      }
    />
  );
}

function getCategoryDisplayName(category: string): string {
  return CATEGORY_LABELS[category] ?? "링크";
}

export function renderProfileOgImage({
  displayName,
  nickname,
  bio,
  avatarDataUrl,
  avatarInitials,
  themePreset,
  accentColor,
  activeLinks,
  socialCount,
  isFallback = false,
}: ProfileOgTemplateProps) {
  const palette = getOgPalette(themePreset, accentColor);
  const safeNickname = truncateOgText(nickname || displayName, 16);
  const safeHandle = truncateOgText(`@${displayName}`, 22);
  const safeBio = truncateOgText(
    bio || "흩어진 링크와 소셜 채널을 한곳에서 만나보세요.",
    56,
  );
  const previewLinks = activeLinks.slice(0, 3);
  const initialText = truncateOgText(
    avatarInitials || safeNickname.slice(0, 2).toUpperCase() || "ML",
    2,
  );
  const ctaTextColor =
    themePreset === "dark" && accentColor === "mono" ? "#191F28" : "#FFFFFF";

  return (
    <HeroSplitShell
      palette={palette}
      leftContent={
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
          {/* 우상단 소프트 액센트 오브 */}
          <div
            style={{
              position: "absolute",
              top: 48,
              right: 56,
              width: 64,
              height: 64,
              borderRadius: 999,
              backgroundColor: palette.accent.weak,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 999,
                backgroundColor: palette.accent.main,
                display: "flex",
              }}
            />
          </div>

          {/* 실제 프로필 카드 미리보기 (LoginView + ProfileHeader 무드) */}
          <div
            style={{
              width: 344,
              borderRadius: 30,
              backgroundColor: palette.cardBg,
              border: `1.5px solid ${palette.border}`,
              padding: "26px 22px",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              boxShadow: "0 20px 44px rgba(15, 23, 42, 0.08)",
            }}
          >
            {/* 미니 프로필 헤더 */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
              }}
            >
              {avatarDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarDataUrl}
                  alt={safeNickname}
                  width={68}
                  height={68}
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 999,
                    objectFit: "cover",
                    border: `1.5px solid ${palette.border}`,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 999,
                    backgroundColor: palette.accent.weak,
                    color: palette.accent.onWeak,
                    fontSize: 24,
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
                  fontSize: 20,
                  fontWeight: 700,
                  color: palette.textPrimary,
                  letterSpacing: "-0.02em",
                  display: "flex",
                }}
              >
                {safeNickname}
              </div>

              <div
                style={{
                  backgroundColor: palette.pillBg,
                  color: palette.pillText,
                  fontSize: 13,
                  fontWeight: 600,
                  padding: "4px 12px",
                  borderRadius: 999,
                  display: "flex",
                }}
              >
                {safeHandle}
              </div>
            </div>

            {/* 구분선 */}
            <div
              style={{
                height: 1,
                width: "100%",
                backgroundColor: palette.border,
                display: "flex",
              }}
            />

            {/* 실제 활성 링크 카드 리스트 */}
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {previewLinks.length > 0 ? (
                previewLinks.map((link) => (
                  <div
                    key={link.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      backgroundColor: palette.subCardBg,
                      border: `1px solid ${palette.border}`,
                      borderRadius: 14,
                      padding: "11px 14px",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: 999,
                          backgroundColor: palette.accent.main,
                          display: "flex",
                          flexShrink: 0,
                        }}
                      />
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: palette.textPrimary,
                          display: "flex",
                        }}
                      >
                        {truncateOgText(link.title, 18)}
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 500,
                        color: palette.textTertiary,
                        display: "flex",
                      }}
                    >
                      {truncateOgText(
                        getCategoryDisplayName(link.category),
                        8,
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div
                  style={{
                    backgroundColor: palette.subCardBg,
                    border: `1px solid ${palette.border}`,
                    borderRadius: 14,
                    padding: "20px 14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 14,
                    fontWeight: 600,
                    color: palette.textTertiary,
                  }}
                >
                  링크가 등록될 예정이에요
                </div>
              )}
            </div>
          </div>

          {/* 우측 하단 플로팅 액센트 pill */}
          <div
            style={{
              position: "absolute",
              bottom: 52,
              right: 52,
              height: 52,
              padding: "0 20px",
              borderRadius: 999,
              backgroundColor: palette.accent.main,
              color: ctaTextColor,
              fontSize: 15,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              gap: 10,
              boxShadow: "0 14px 28px rgba(15, 23, 42, 0.16)",
            }}
          >
            <LinkGlyph color={ctaTextColor} size={18} />
            <span>{`링크 ${activeLinks.length}개`}</span>
          </div>
        </div>
      }
      rightContent={
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
          }}
        >
          {/* 상단 브랜드 아이콘 박스 + MyLink */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 15,
                backgroundColor: palette.accent.weak,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <LinkGlyph color={palette.accent.main} size={22} />
            </div>
            <div
              style={{
                fontSize: 19,
                fontWeight: 700,
                color: palette.textTertiary,
                letterSpacing: "-0.02em",
                display: "flex",
              }}
            >
              MyLink
            </div>
          </div>

          {/* 핸들 배지 */}
          <div
            style={{
              marginTop: 26,
              backgroundColor: palette.accent.weak,
              color: palette.accent.onWeak,
              fontSize: 15,
              fontWeight: 600,
              padding: "6px 14px",
              borderRadius: 999,
              display: "flex",
            }}
          >
            {isFallback ? safeHandle : `${safeHandle}`}
          </div>

          {/* 닉네임 헤딩 */}
          <div
            style={{
              marginTop: 14,
              fontSize: 42,
              fontWeight: 700,
              color: palette.textPrimary,
              lineHeight: 1.24,
              letterSpacing: "-0.025em",
              display: "flex",
            }}
          >
            {safeNickname}
          </div>

          {/* 한 줄 소개 */}
          <div
            style={{
              marginTop: 14,
              fontSize: 20,
              fontWeight: 400,
              color: palette.textSecondary,
              lineHeight: 1.5,
              letterSpacing: "-0.005em",
              display: "flex",
            }}
          >
            {safeBio}
          </div>

          {/* 하단 CTA + 채널 메타 */}
          <div
            style={{
              marginTop: 32,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                height: 52,
                padding: "0 26px",
                borderRadius: 16,
                backgroundColor: palette.accent.main,
                color: ctaTextColor,
                fontSize: 17,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              프로필 보러가기
            </div>
            {socialCount > 0 ? (
              <div
                style={{
                  height: 52,
                  padding: "0 18px",
                  borderRadius: 16,
                  backgroundColor: palette.pillBg,
                  color: palette.pillText,
                  fontSize: 15,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {`채널 ${socialCount}개`}
              </div>
            ) : null}
          </div>
        </div>
      }
    />
  );
}
