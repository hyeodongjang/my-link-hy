"use client";

import { useState } from "react";
import {
  ArrowDown,
  BarChart3,
  ChevronRight,
  Code2,
  Copy,
  FolderKanban,
  Link2,
  Loader2,
  Mail,
  MoreHorizontal,
  MousePointerClick,
  Palette,
  PencilLine,
  Plus,
  Search,
  Share2,
  Users,
} from "lucide-react";
import { SocialIcon } from "@/components/SocialIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ACCENT_PRESETS, type AccentPreset } from "@/lib/mylinkStorage";

interface LoginViewProps {
  isSigningIn: boolean;
  onGoogleSignIn: () => void;
}

export function GoogleLogoIcon({
  className = "size-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.72-2.45 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.14 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.02A7.18 7.18 0 0 1 4.65 12c0-.7.13-1.38.38-2.02V6.84H1.03A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.03 5.16l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.86 1.03 6.84l4 3.14C6.01 6.94 8.76 4.75 12 4.75Z"
      />
    </svg>
  );
}

function GoogleSignInButton({
  isSigningIn,
  onClick,
  label,
  className = "",
}: {
  isSigningIn: boolean;
  onClick: () => void;
  label: string;
  className?: string;
}) {
  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={isSigningIn}
      className={`flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[14px] bg-[var(--mylink-accent,var(--blue-500))] px-5 text-[15px] font-bold text-white transition-[opacity,transform] duration-[120ms] ease-[var(--ease)] hover:opacity-92 active:scale-[0.99] disabled:opacity-60 ${className}`}
    >
      {isSigningIn ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <span className="flex size-6 items-center justify-center rounded-full bg-white shadow-[var(--shadow-1)]">
          <GoogleLogoIcon className="size-3.5" />
        </span>
      )}
      <span>{isSigningIn ? "연결하는 중..." : label}</span>
    </Button>
  );
}

function LoginHeroGraphic() {
  return (
    <div className="pointer-events-none relative w-full max-w-[380px] select-none">
      <svg
        viewBox="0 0 480 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none h-auto w-full overflow-visible"
        role="img"
        aria-label="MyLink 프로필과 링크를 한 곳에 모으는 일러스트"
      >
        <defs>
          <filter
            id="cardShadowLg"
            x="48"
            y="48"
            width="384"
            height="330"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feColorMatrix
              in="SourceAlpha"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              result="hardAlpha"
            />
            <feOffset dy="16" />
            <feGaussianBlur stdDeviation="20" />
            <feComposite in2="hardAlpha" operator="out" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.098 0 0 0 0 0.122 0 0 0 0 0.157 0 0 0 0.08 0"
            />
            <feBlend
              mode="normal"
              in2="BackgroundImageFix"
              result="effect1_dropShadow"
            />
            <feBlend
              mode="normal"
              in="SourceGraphic"
              in2="effect1_dropShadow"
              result="shape"
            />
          </filter>
          <filter
            id="pillShadow"
            x="152"
            y="182"
            width="248"
            height="128"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feColorMatrix
              in="SourceAlpha"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              result="hardAlpha"
            />
            <feOffset dy="12" />
            <feGaussianBlur stdDeviation="14" />
            <feComposite in2="hardAlpha" operator="out" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.192 0 0 0 0 0.510 0 0 0 0 0.965 0 0 0 0.24 0"
            />
            <feBlend
              mode="normal"
              in2="BackgroundImageFix"
              result="effect1_dropShadow"
            />
            <feBlend
              mode="normal"
              in="SourceGraphic"
              in2="effect1_dropShadow"
              result="shape"
            />
          </filter>
          <linearGradient
            id="blueOrb"
            x1="90"
            y1="68"
            x2="210"
            y2="188"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#5BA0FF" />
            <stop offset="1" stopColor="#3182F6" />
          </linearGradient>
          <linearGradient
            id="softRing"
            x1="290"
            y1="64"
            x2="392"
            y2="166"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#E8F3FF" />
            <stop offset="1" stopColor="#CFE4FF" />
          </linearGradient>
        </defs>

        {/* 배경 원형 광원 */}
        <circle
          cx="150"
          cy="148"
          r="96"
          fill="#E8F3FF"
          opacity="0.7"
          className="pointer-events-none dark:opacity-20"
        />
        <circle
          cx="332"
          cy="264"
          r="88"
          fill="#E8F3FF"
          opacity="0.5"
          className="pointer-events-none dark:opacity-15"
        />

        {/* 카드·오브젝트 도형 */}
        <g className="group/hero pointer-events-auto">
          <g className="origin-[224px_210px] transition-transform duration-[320ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover/hero:-translate-x-2.5 group-hover/hero:-translate-y-1.5 group-hover/hero:-rotate-3">
            <g transform="rotate(-7 240 210)">
              <rect
                x="108"
                y="88"
                width="232"
                height="244"
                rx="28"
                fill="var(--white)"
                stroke="var(--grey-200)"
                strokeWidth="1.5"
              />
              <rect
                x="134"
                y="116"
                width="52"
                height="52"
                rx="16"
                fill="var(--grey-100)"
              />
              <rect
                x="200"
                y="126"
                width="94"
                height="12"
                rx="6"
                fill="var(--grey-200)"
              />
              <rect
                x="200"
                y="146"
                width="62"
                height="10"
                rx="5"
                fill="var(--grey-100)"
              />
            </g>
          </g>

          <g
            filter="url(#cardShadowLg)"
            className="transition-transform duration-[280ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover/hero:-translate-y-1.5"
          >
            <rect
              x="120"
              y="82"
              width="240"
              height="248"
              rx="30"
              fill="var(--white)"
              stroke="var(--grey-200)"
              strokeWidth="1.5"
            />
            <circle cx="170" cy="134" r="24" fill="url(#blueOrb)" />
            <path
              d="M162.5 134C162.5 129.858 165.858 126.5 170 126.5C174.142 126.5 177.5 129.858 177.5 134"
              stroke="white"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle cx="170" cy="126.5" r="4" fill="white" opacity="0.95" />

            <rect
              x="208"
              y="121"
              width="96"
              height="13"
              rx="6.5"
              fill="var(--grey-900)"
            />
            <rect
              x="208"
              y="142"
              width="64"
              height="9"
              rx="4.5"
              fill="var(--grey-300)"
            />

            <rect
              x="144"
              y="182"
              width="192"
              height="44"
              rx="14"
              fill="var(--grey-100)"
            />
            <circle cx="168" cy="204" r="10" fill="var(--white)" />
            <rect
              x="188"
              y="199"
              width="84"
              height="10"
              rx="5"
              fill="var(--grey-500)"
            />

            <rect
              x="144"
              y="238"
              width="192"
              height="44"
              rx="14"
              fill="var(--grey-100)"
            />
            <circle cx="168" cy="260" r="10" fill="var(--white)" />
            <rect
              x="188"
              y="255"
              width="102"
              height="10"
              rx="5"
              fill="var(--grey-400)"
            />
          </g>

          <g
            filter="url(#pillShadow)"
            className="origin-[280px_235px] transition-transform duration-[320ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover/hero:translate-x-2.5 group-hover/hero:-translate-y-3 group-hover/hero:scale-[1.04]"
          >
            <rect
              x="192"
              y="206"
              width="176"
              height="58"
              rx="29"
              fill="#3182F6"
            />
            <g transform="translate(216 223)">
              <path
                d="M10.5 13.5L13.5 10.5M8.25 17.25L6.75 18.75C5.09315 20.4069 2.40685 20.4069 0.75 18.75C-0.906854 17.0931 -0.906854 14.4069 0.75 12.75L4.5 9C6.15685 7.34315 8.84315 7.34315 10.5 9M15.75 6.75L17.25 5.25C18.9069 3.59315 21.5931 3.59315 23.25 5.25C24.9069 6.90685 24.9069 9.59315 23.25 11.25L19.5 15C17.8431 16.6569 15.1569 16.6569 13.5 15"
                stroke="white"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            <rect
              x="254"
              y="229"
              width="86"
              height="12"
              rx="6"
              fill="#FFFFFF"
              opacity="0.95"
            />
          </g>

          <g className="origin-[348px_108px] transition-transform duration-[320ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover/hero:translate-x-2 group-hover/hero:-translate-y-2 group-hover/hero:scale-110">
            <circle cx="348" cy="108" r="26" fill="url(#softRing)" />
            <circle cx="348" cy="108" r="11" fill="#3182F6" />
          </g>
        </g>
      </svg>
    </div>
  );
}

const ACCENT_KEYS = Object.keys(ACCENT_PRESETS) as AccentPreset[];

const DEMO_CATEGORIES = [
  { id: "all", label: "전체" },
  { id: "dev", label: "개발" },
  { id: "project", label: "프로젝트" },
] as const;

const DEMO_LINKS = [
  {
    id: "github",
    category: "dev",
    title: "GitHub",
    subtitle: "진행 중인 프로젝트 모아보기",
    totalClicks: 128,
    uniqueClicks: 84,
    hasCopy: true,
    icon: Code2,
  },
  {
    id: "project",
    category: "project",
    title: "바이브 코딩 회고",
    subtitle: "아이디어를 현실로 만든 기록",
    totalClicks: 94,
    uniqueClicks: 61,
    hasCopy: false,
    icon: FolderKanban,
  },
  {
    id: "contact",
    category: "dev",
    title: "이메일 문의",
    subtitle: "원클릭 복사 및 메일 보내기",
    totalClicks: 56,
    uniqueClicks: 42,
    hasCopy: true,
    icon: Mail,
  },
] as const;

function InteractiveProfilePreview() {
  const [selectedAccentKey, setSelectedAccentKey] = useState<AccentPreset>("blue");
  const [selectedCategory, setSelectedCategory] = useState<"all" | "dev" | "project">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [clicksMap, setClicksMap] = useState<
    Record<string, { total: number; unique: number }>
  >({
    github: { total: 128, unique: 84 },
    project: { total: 94, unique: 61 },
    contact: { total: 56, unique: 42 },
  });

  const activePreset = ACCENT_PRESETS[selectedAccentKey];
  const activeColor = activePreset.light;
  const activeColorWeak = `color-mix(in oklch, ${activeColor} 14%, transparent)`;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleLinks = DEMO_LINKS.filter((item) => {
    const matchCategory =
      selectedCategory === "all" || item.category === selectedCategory;
    const matchQuery =
      !normalizedQuery ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.subtitle.toLowerCase().includes(normalizedQuery);
    return matchCategory && matchQuery;
  });

  const handleDemoLinkTap = (id: string) => {
    setClicksMap((prev) => {
      const current = prev[id] ?? { total: 0, unique: 0 };
      return {
        ...prev,
        [id]: {
          total: current.total + 1,
          unique: current.unique,
        },
      };
    });
  };

  return (
    <div
      className="flex w-full max-w-[376px] flex-col gap-2.5 select-none"
      aria-label="마이링크 실제 수정 화면 미리보기"
    >
      {/* 실제 로그인 후 프로필 카드와 동일한 구조 */}
      <div className="rounded-[22px] border border-[var(--grey-200)] bg-[var(--white)] p-3.5 shadow-[var(--shadow-2)] sm:p-4">
        {/* 1. 중앙 정렬 프로필 헤더 */}
        <div className="flex flex-col items-center text-center">
          <div
            className="flex size-12 items-center justify-center rounded-full text-[15px] font-bold text-white shadow-[var(--shadow-1)] transition-colors duration-[200ms]"
            style={{ backgroundColor: activeColor }}
          >
            HY
          </div>

          <p className="mt-2 text-[16px] font-bold tracking-[-0.02em] text-[var(--grey-900)]">
            한양 메이커
          </p>

          <span className="mt-0.5 inline-flex items-center rounded-full bg-[var(--grey-100)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--grey-700)]">
            @hanyang_dev
          </span>

          <p className="mt-1.5 text-[12px] leading-[1.4] text-[var(--grey-600)]">
            사용자 중심의 프로덕트를 만드는 개발자예요
          </p>

          {/* 소셜 아이콘 바 */}
          <div className="mt-2.5 flex items-center justify-center gap-1.5" aria-hidden="true">
            {(["instagram", "youtube", "github"] as const).map((platform) => (
              <span
                key={platform}
                className="flex size-7 items-center justify-center rounded-full border border-[var(--grey-200)] bg-[var(--white)] text-[var(--grey-600)]"
              >
                <SocialIcon platform={platform} className="size-3.5" />
              </span>
            ))}
          </div>
        </div>

        <hr className="my-3 border-t border-[var(--grey-200)]" />

        {/* 2. 링크 목록 헤더 (실제 수정 화면과 동일) */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-semibold text-[var(--grey-900)]">
              링크 목록
            </span>
            <span
              className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold transition-colors duration-[200ms]"
              style={{
                backgroundColor: activeColorWeak,
                color: activeColor,
              }}
            >
              {visibleLinks.length}개
            </span>
          </div>

          <span
            className="inline-flex h-6.5 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold text-white transition-colors duration-[200ms]"
            style={{ backgroundColor: activeColor }}
          >
            <Plus className="size-3" strokeWidth={2.3} aria-hidden="true" />
            <span>링크 추가</span>
          </span>
        </div>

        {/* 3. 검색창 */}
        <div className="relative mt-2">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[var(--grey-500)]"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="찾고 싶은 링크를 입력해 보세요"
            aria-label="미리보기 링크 검색"
            className="h-7.5 w-full rounded-[9px] border border-[var(--grey-200)] bg-[var(--grey-50)] pr-2.5 pl-7.5 text-[11.5px] text-[var(--grey-900)] outline-none placeholder:text-[var(--grey-400)] focus:border-[var(--grey-400)]"
          />
        </div>

        {/* 4. 카테고리 필터 칩 */}
        <div
          className="mt-1.5 flex items-center gap-1.5"
          role="group"
          aria-label="미리보기 카테고리 필터"
        >
          {DEMO_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                aria-pressed={isActive}
                className={`h-6.5 cursor-pointer rounded-full px-2.5 text-[11px] font-semibold transition-all duration-[150ms] ${
                  isActive
                    ? "text-white"
                    : "border border-[var(--grey-200)] bg-[var(--white)] text-[var(--grey-700)] hover:bg-[var(--grey-100)]"
                }`}
                style={isActive ? { backgroundColor: activeColor } : undefined}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 5. 링크 카드 목록 (클릭 통계 포함) */}
        {visibleLinks.length === 0 ? (
          <div className="mt-2.5 rounded-[12px] border border-dashed border-[var(--grey-200)] px-3 py-4 text-center text-[11.5px] text-[var(--grey-500)]">
            일치하는 링크가 없어요.
          </div>
        ) : (
          <ul className="mt-2.5 flex flex-col gap-1.5">
            {visibleLinks.map((item) => {
              const Icon = item.icon;
              const stats = clicksMap[item.id] ?? {
                total: item.totalClicks,
                unique: item.uniqueClicks,
              };
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleDemoLinkTap(item.id)}
                    className="group/item flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] border border-[var(--grey-200)] bg-[var(--white)] px-2.5 py-2 text-left transition-colors duration-[120ms] hover:border-[var(--grey-300)] hover:bg-[var(--grey-50)] active:opacity-85"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] border border-[var(--grey-200)] bg-[var(--grey-50)] text-[var(--grey-700)]">
                      <Icon className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[12.5px] font-semibold leading-[1.3] text-[var(--grey-900)]">
                          {item.title}
                        </p>
                        <div className="flex shrink-0 items-center gap-1.5 text-[10px] font-medium tabular-nums text-[var(--grey-500)]">
                          <span className="inline-flex items-center gap-0.5">
                            <MousePointerClick className="size-2.5" strokeWidth={1.9} aria-hidden="true" />
                            <span>{stats.total}</span>
                          </span>
                          <span className="inline-flex items-center gap-0.5">
                            <Users className="size-2.5" strokeWidth={1.9} aria-hidden="true" />
                            <span>{stats.unique}</span>
                          </span>
                        </div>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] leading-[1.3] text-[var(--grey-600)]">
                        {item.subtitle}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <MoreHorizontal
                        className="size-3.5 text-[var(--grey-400)]"
                        aria-hidden="true"
                      />
                      <span
                        className="inline-flex size-6.5 items-center justify-center rounded-full bg-[var(--grey-100)] text-[var(--grey-600)] transition-colors duration-[120ms]"
                        aria-hidden="true"
                      >
                        {item.hasCopy ? (
                          <Copy className="size-3" strokeWidth={1.9} />
                        ) : (
                          <ChevronRight className="size-3" strokeWidth={1.9} />
                        )}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {/* 6. 빠른 문의 버튼 */}
        <div className="mt-2.5 flex h-9 items-center justify-center gap-1.5 rounded-[11px] bg-[var(--grey-100)] text-[12px] font-semibold text-[var(--grey-800)]">
          <Mail className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
          <span>이메일로 빠르게 문의하기</span>
        </div>
      </div>

      {/* 7. 하단 10가지 포인트 컬러 피커 (한 줄 정렬) */}
      <div className="flex flex-col items-center gap-1.5 pt-0.5">
        <div
          className="flex items-center justify-center gap-2"
          role="group"
          aria-label="10가지 포인트 컬러 선택"
        >
          {ACCENT_KEYS.map((key) => {
            const preset = ACCENT_PRESETS[key];
            const isSelected = key === selectedAccentKey;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedAccentKey(key)}
                aria-label={`${preset.label} 포인트 컬러`}
                aria-pressed={isSelected}
                title={preset.label}
                className={`size-5 shrink-0 cursor-pointer rounded-full ring-1 ring-[var(--grey-200)] transition-transform duration-[150ms] ease-[var(--ease)] ${
                  isSelected
                    ? "scale-110 ring-2 ring-[var(--grey-900)] ring-offset-2 ring-offset-[var(--grey-50)]"
                    : "opacity-80 hover:scale-105 hover:opacity-100"
                }`}
                style={{ backgroundColor: preset.light }}
              />
            );
          })}
        </div>
        <p className="text-center text-[11.5px] font-medium whitespace-nowrap text-[var(--grey-500)]">
          컬러를 눌러 바꾸고 링크를 클릭해 보세요
        </p>
      </div>
    </div>
  );
}

const STEPS = [
  {
    step: "01",
    title: "Google 로그인",
    desc: "별도 가입 없이 바로 시작해요.",
  },
  {
    step: "02",
    title: "프로필 · 링크 정리",
    desc: "카테고리와 아이콘으로 깔끔하게 묶어요.",
  },
  {
    step: "03",
    title: "공유 · 통계 확인",
    desc: "링크 클릭 반응을 한눈에 살펴봐요.",
  },
] as const;

const FEATURES = [
  {
    icon: Search,
    title: "검색 & 카테고리 필터",
    desc: "키워드와 카테고리 탭으로 원하는 링크를 빠르게 찾아요.",
  },
  {
    icon: Palette,
    title: "10가지 포인트 컬러",
    desc: "라이트·다크 모드 전환과 10가지 컬러를 지원해요.",
  },
  {
    icon: BarChart3,
    title: "클릭 통계 대시보드",
    desc: "총·고유 클릭수와 일별·인기 링크 통계를 확인해요.",
  },
  {
    icon: Mail,
    title: "빠른 이메일 문의",
    desc: "이메일 원클릭 복사와 메일 앱 바로가기를 제공해요.",
  },
  {
    icon: PencilLine,
    title: "간편한 링크 관리",
    desc: "제목, 설명, 카테고리와 아이콘을 손쉽게 수정해요.",
  },
  {
    icon: Share2,
    title: "원클릭 공유 & 반응형",
    desc: "프로필 주소를 복사하고 모든 기기에서 편하게 봐요.",
  },
] as const;

const USE_CASES = [
  {
    badge: "개발자 · 디자이너",
    title: "포트폴리오 명함",
    desc: "GitHub, 블로그, 문의를 한 곳에 모아요.",
    tags: ["GitHub", "블로그", "이메일"],
  },
  {
    badge: "크리에이터",
    title: "SNS 채널 허브",
    desc: "유튜브, 인스타 링크를 하나로 연결해요.",
    tags: ["YouTube", "Instagram", "링크"],
  },
  {
    badge: "동아리 · 팀",
    title: "공지 · 안내 모음",
    desc: "공지사항과 공식 채널을 정리해요.",
    tags: ["공지", "카테고리", "공식 채널"],
  },
] as const;

export function LoginView({ isSigningIn, onGoogleSignIn }: LoginViewProps) {
  const scrollToSteps = () => {
    const target = document.getElementById("landing-steps");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col px-4 sm:px-6">
      {/* 1. Hero Section */}
      <section
        aria-labelledby="login-heading"
        className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-[460px] flex-col justify-center py-8 sm:py-12 lg:max-w-[920px]"
      >
        <Card className="overflow-hidden rounded-[32px] border border-[var(--grey-200)] bg-[var(--white)] p-0 shadow-[var(--shadow-2)] ring-0">
          <CardContent className="grid p-0 lg:grid-cols-[1.05fr_0.95fr]">
            {/* 비주얼 일러스트 영역 */}
            <div className="flex items-center justify-center bg-[var(--grey-50)] px-6 py-9 sm:px-10 sm:py-12 lg:border-r lg:border-[var(--grey-200)] lg:py-14">
              <LoginHeroGraphic />
            </div>

            {/* 로그인 액션 영역 */}
            <div className="flex flex-col justify-center px-6 py-9 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
              <div
                className="flex size-12 items-center justify-center rounded-[15px] text-[var(--mylink-accent)]"
                style={{ backgroundColor: "var(--mylink-accent-weak)" }}
                aria-hidden="true"
              >
                <Link2 className="size-5.5" strokeWidth={2.2} />
              </div>

              <h1
                id="login-heading"
                className="mt-6 text-[28px] font-bold leading-[1.28] tracking-[-0.025em] text-[var(--grey-900)] sm:text-[34px]"
              >
                내 모든 링크를
                <br />
                하나의 공간에
              </h1>

              <p className="mt-3.5 break-keep text-[15.5px] leading-[1.55] text-[var(--grey-600)] sm:text-[16px]">
                Google 계정으로 바로 시작할 수 있어요.
              </p>

              <GoogleSignInButton
                isSigningIn={isSigningIn}
                onClick={onGoogleSignIn}
                label="Google로 계속하기"
                className="mt-8 h-[54px] text-[15.5px]"
              />
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-center">
          <Button
            type="button"
            variant="ghost"
            onClick={scrollToSteps}
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold text-[var(--grey-500)] hover:bg-[var(--white)] hover:text-[var(--grey-800)]"
          >
            <span>기능 살펴보기</span>
            <ArrowDown className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      </section>

      <div className="flex flex-col gap-12 pb-6 sm:gap-16">
        {/* 2. 이용 방법 */}
        <section
          id="landing-steps"
          aria-labelledby="steps-heading"
          className="flex scroll-mt-20 flex-col gap-4"
        >
          <div className="flex flex-col gap-1 px-1">
            <span className="text-[13px] font-semibold text-[var(--mylink-accent,var(--blue-500))]">
              이용 방법
            </span>
            <h2
              id="steps-heading"
              className="text-balance break-keep text-[22px] font-bold tracking-[-0.02em] text-[var(--grey-900)] sm:text-[26px]"
            >
              딱 3단계면 충분해요
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3 md:gap-4">
            {STEPS.map((item) => (
              <Card
                key={item.step}
                className="rounded-[24px] border border-[var(--grey-200)] bg-[var(--white)] p-5 shadow-[var(--shadow-1)] ring-0 sm:p-6"
              >
                <CardContent className="flex flex-col gap-2 p-0">
                  <span className="inline-flex h-6 w-fit items-center rounded-full bg-[var(--mylink-accent-weak,var(--blue-50))] px-2.5 text-[11.5px] font-bold tabular-nums text-[var(--mylink-accent,var(--blue-500))]">
                    STEP {item.step}
                  </span>
                  <h3 className="text-balance break-keep text-[17px] font-bold tracking-[-0.01em] text-[var(--grey-900)]">
                    {item.title}
                  </h3>
                  <p className="text-pretty break-keep text-[14px] leading-[1.5] text-[var(--grey-600)]">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 3. 주요 기능 + 실시간 인터랙티브 미리보기 */}
        <section
          id="landing-features"
          aria-labelledby="features-heading"
          className="flex scroll-mt-20 flex-col gap-4"
        >
          <div className="flex flex-col gap-1 px-1">
            <span className="text-[13px] font-semibold text-[var(--mylink-accent,var(--blue-500))]">
              주요 기능
            </span>
            <h2
              id="features-heading"
              className="text-balance break-keep text-[22px] font-bold tracking-[-0.02em] text-[var(--grey-900)] sm:text-[26px]"
            >
              필요한 기능만 깔끔하게 담았어요
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
            {/* 좌측: 핵심 기능 6종 (2열×3행 배치) */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:h-full lg:grid-rows-3 lg:gap-y-4">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card
                    key={feature.title}
                    size="sm"
                    className="rounded-[22px] border border-[var(--grey-200)] bg-[var(--white)] p-4 shadow-[var(--shadow-1)] ring-0 transition-shadow duration-[150ms] hover:shadow-[var(--shadow-2)] sm:p-5"
                  >
                    <CardContent className="flex flex-col justify-start gap-2 p-0">
                      <div className="flex size-9 items-center justify-center rounded-[11px] bg-[var(--mylink-accent-weak,var(--blue-50))] text-[var(--mylink-accent,var(--blue-500))]">
                        <Icon className="size-4.5" strokeWidth={2} aria-hidden="true" />
                      </div>
                      <h3 className="text-balance break-keep text-[15.5px] font-bold tracking-[-0.01em] text-[var(--grey-900)]">
                        {feature.title}
                      </h3>
                      <p className="text-pretty break-keep text-[13.5px] leading-[1.45] text-[var(--grey-600)]">
                        {feature.desc}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* 우측: 실제 수정 화면 기반 실시간 인터랙티브 미리보기 */}
            <Card className="flex h-full items-center justify-center rounded-[24px] border border-[var(--grey-200)] bg-[var(--grey-50)] p-4 shadow-[var(--shadow-1)] ring-0 sm:p-5">
              <CardContent className="flex w-full justify-center p-0">
                <InteractiveProfilePreview />
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 4. 활용 가이드 */}
        <section aria-labelledby="usecases-heading" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1 px-1">
            <span className="text-[13px] font-semibold text-[var(--mylink-accent,var(--blue-500))]">
              활용 가이드
            </span>
            <h2
              id="usecases-heading"
              className="text-balance break-keep text-[22px] font-bold tracking-[-0.02em] text-[var(--grey-900)] sm:text-[26px]"
            >
              이런 분들께 잘 어울려요
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3 md:gap-4">
            {USE_CASES.map((item) => (
              <Card
                key={item.badge}
                className="rounded-[24px] border border-[var(--grey-200)] bg-[var(--white)] p-5 shadow-[var(--shadow-1)] ring-0 sm:p-6"
              >
                <CardContent className="flex h-full flex-col justify-between gap-4 p-0">
                  <div>
                    <Badge variant="default" size="md">
                      {item.badge}
                    </Badge>
                    <h3 className="mt-3 text-balance break-keep text-[17px] font-bold tracking-[-0.01em] text-[var(--grey-900)]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-pretty break-keep text-[14px] leading-[1.5] text-[var(--grey-600)]">
                      {item.desc}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[var(--grey-100)] px-2.5 py-1 text-[11px] font-semibold text-[var(--grey-700)]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 5. 하단 마무리 CTA */}
        <section aria-labelledby="bottom-cta-heading">
          <Card className="rounded-[28px] border border-[var(--grey-200)] bg-[var(--white)] p-6 text-center shadow-[var(--shadow-2)] ring-0 sm:rounded-[32px] sm:p-10">
            <CardContent className="mx-auto flex max-w-[400px] flex-col items-center gap-3.5 p-0">
              <div className="flex size-11 items-center justify-center rounded-[14px] bg-[var(--mylink-accent-weak,var(--blue-50))] text-[var(--mylink-accent,var(--blue-500))]">
                <MousePointerClick className="size-5.5" strokeWidth={2} aria-hidden="true" />
              </div>

              <h2
                id="bottom-cta-heading"
                className="text-balance break-keep text-[22px] font-bold leading-[1.35] tracking-[-0.02em] text-[var(--grey-900)] sm:text-[26px]"
              >
                지금 바로 나만의 마이링크를
                <br />
                만들어 볼까요?
              </h2>

              <p className="text-pretty break-keep text-[14px] leading-[1.55] text-[var(--grey-600)]">
                Google 로그인 후 바로 시작할 수 있어요.
              </p>

              <GoogleSignInButton
                isSigningIn={isSigningIn}
                onClick={onGoogleSignIn}
                label="Google로 시작하기"
                className="mt-1 max-w-[260px]"
              />
            </CardContent>
          </Card>
        </section>

        {/* 6. 로그인 상태와 동일한 푸터 */}
        <footer className="mt-2 flex flex-col items-center gap-3 pb-6 text-center">
          <div className="flex items-center gap-3 text-[12px] text-[var(--grey-500)]">
            <span>© 2026 MyLink</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
