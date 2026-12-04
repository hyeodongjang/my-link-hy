"use client";

import { Link2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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

function LoginHeroGraphic() {
  return (
    <div className="pointer-events-none relative w-full max-w-[340px] select-none">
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

        {/* 배경 원형 광원 (호버 대상에서 제외) */}
        <circle
          cx="150"
          cy="148"
          r="96"
          fill="#E8F3FF"
          opacity="0.7"
          className="pointer-events-none"
        />
        <circle
          cx="332"
          cy="264"
          r="88"
          fill="#E8F3FF"
          opacity="0.5"
          className="pointer-events-none"
        />

        {/* 실제 그려진 카드·오브젝트 도형에만 호버 반응 제한 */}
        <g className="group/hero pointer-events-auto">
          {/* 뒤쪽 기울어진 카드 */}
          <g className="origin-[224px_210px] transition-transform duration-[320ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover/hero:-translate-x-2.5 group-hover/hero:-translate-y-1.5 group-hover/hero:-rotate-3">
            <g transform="rotate(-7 240 210)">
              <rect
                x="108"
                y="88"
                width="232"
                height="244"
                rx="28"
                fill="#FFFFFF"
                stroke="#E5E8EB"
                strokeWidth="1.5"
              />
              <rect
                x="134"
                y="116"
                width="52"
                height="52"
                rx="16"
                fill="#F2F4F6"
              />
              <rect
                x="200"
                y="126"
                width="94"
                height="12"
                rx="6"
                fill="#E5E8EB"
              />
              <rect
                x="200"
                y="146"
                width="62"
                height="10"
                rx="5"
                fill="#F2F4F6"
              />
            </g>
          </g>

          {/* 앞쪽 메인 프로필 카드 */}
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
              fill="#FFFFFF"
              stroke="#E5E8EB"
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
              fill="#191F28"
            />
            <rect
              x="208"
              y="142"
              width="64"
              height="9"
              rx="4.5"
              fill="#D1D6DB"
            />

            <rect
              x="144"
              y="182"
              width="192"
              height="44"
              rx="14"
              fill="#F2F4F6"
            />
            <circle cx="168" cy="204" r="10" fill="#FFFFFF" />
            <rect
              x="188"
              y="199"
              width="84"
              height="10"
              rx="5"
              fill="#8B95A1"
            />

            <rect
              x="144"
              y="238"
              width="192"
              height="44"
              rx="14"
              fill="#F2F4F6"
            />
            <circle cx="168" cy="260" r="10" fill="#FFFFFF" />
            <rect
              x="188"
              y="255"
              width="102"
              height="10"
              rx="5"
              fill="#B0B8C1"
            />
          </g>

          {/* 떠 있는 토스 블루 링크 알약 */}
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

          {/* 우측 상단 포인트 링 */}
          <g className="origin-[348px_108px] transition-transform duration-[320ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover/hero:translate-x-2 group-hover/hero:-translate-y-2 group-hover/hero:scale-110">
            <circle cx="348" cy="108" r="26" fill="url(#softRing)" />
            <circle cx="348" cy="108" r="11" fill="#3182F6" />
          </g>
        </g>
      </svg>
    </div>
  );
}

export function LoginView({ isSigningIn, onGoogleSignIn }: LoginViewProps) {
  return (
    <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center px-4 py-8 sm:py-12 lg:max-w-[860px] lg:px-6">
      <Card className="overflow-hidden rounded-[32px] border border-[var(--grey-200)] bg-[var(--white)] p-0 shadow-[var(--shadow-2)] ring-0">
        <CardContent className="grid p-0 lg:grid-cols-[1.05fr_0.95fr]">
          {/* 비주얼 일러스트 영역 */}
          <div className="flex items-center justify-center bg-[var(--grey-50)] px-6 py-8 sm:px-10 sm:py-10 lg:border-r lg:border-[var(--grey-200)]">
            <LoginHeroGraphic />
          </div>

          {/* 로그인 액션 영역 */}
          <section
            aria-labelledby="login-heading"
            className="flex flex-col justify-center px-6 py-8 sm:px-9 sm:py-10 lg:px-10 lg:py-12"
          >
            <div
              className="flex size-11 items-center justify-center rounded-[14px] text-[var(--mylink-accent)]"
              style={{ backgroundColor: "var(--mylink-accent-weak)" }}
              aria-hidden="true"
            >
              <Link2 className="size-5" strokeWidth={2.2} />
            </div>

            <h1
              id="login-heading"
              className="mt-6 text-[26px] font-bold leading-[1.3] tracking-[-0.025em] text-[var(--grey-900)] sm:text-[30px]"
            >
              내 모든 링크를
              <br />
              하나의 공간에
            </h1>

            <p className="mt-3 break-keep text-[15px] leading-[1.55] text-[var(--grey-600)]">
              Google 계정으로 바로 시작할 수 있어요.
            </p>

            <Button
              type="button"
              onClick={onGoogleSignIn}
              disabled={isSigningIn}
              className="mt-8 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[14px] bg-[var(--mylink-accent)] px-5 text-[15px] font-bold text-white transition-[opacity,transform] duration-[120ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] hover:opacity-92 active:scale-[0.99] disabled:opacity-60"
            >
              {isSigningIn ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <span className="flex size-6 items-center justify-center rounded-full bg-white shadow-[var(--shadow-1)]">
                  <GoogleLogoIcon className="size-3.5" />
                </span>
              )}
              <span>
                {isSigningIn ? "연결하는 중..." : "Google로 계속하기"}
              </span>
            </Button>
          </section>
        </CardContent>
      </Card>

      <footer className="mt-6 text-center text-[12px] text-[var(--grey-500)]">
        <span>© 2026 MyLink</span>
      </footer>
    </main>
  );
}
