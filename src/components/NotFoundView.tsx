"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Home, Link2Off } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface NotFoundViewProps {
  /** 조회에 실패한 디스플레이 네임 (존재 시 안내 문구에 표시) */
  displayName?: string;
  /** 404가 아닌 네트워크/권한 오류 메시지 */
  errorMessage?: string | null;
}

export function NotFoundView({ displayName, errorMessage }: NotFoundViewProps) {
  const router = useRouter();
  const isErrorState = Boolean(errorMessage);

  const handleGoBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  };

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[var(--grey-background)] px-4 py-12">
      <Card className="w-full max-w-[460px] gap-0 rounded-[24px] border border-[var(--grey-200)]/80 bg-[var(--white)] p-7 text-center shadow-[var(--shadow-2)] ring-0 sm:p-8">
        {/* 상단 상태 배지 */}
        <div className="flex justify-center">
          <Badge
            variant="destructive"
            size="md"
            className="gap-1.5 px-3 py-1 text-[11px] font-bold tracking-[0.06em] uppercase"
          >
            <span
              className="size-1.5 rounded-full bg-[var(--red-500)]"
              aria-hidden="true"
            />
            {isErrorState ? "Error" : "404 Not Found"}
          </Badge>
        </div>

        {/* 404 비주얼 히어로 / 오류 아이콘 */}
        {isErrorState ? (
          <div className="mx-auto mt-6 flex size-16 items-center justify-center rounded-full bg-[var(--red-500)]/10 text-[var(--red-500)]">
            <AlertCircle className="size-8" strokeWidth={1.9} aria-hidden="true" />
          </div>
        ) : (
          <div
            className="mt-5 flex items-center justify-center gap-2 select-none sm:gap-2.5"
            aria-label="404"
          >
            <span className="text-[68px] font-extrabold leading-none tracking-[-0.04em] text-[var(--grey-900)] tabular-nums sm:text-[78px]">
              4
            </span>
            <span
              className="flex size-[58px] items-center justify-center rounded-full bg-[var(--blue-50)] text-[var(--blue-500)] ring-1 ring-[var(--blue-500)]/15 sm:size-[66px]"
              aria-hidden="true"
            >
              <Link2Off className="size-7 sm:size-8" strokeWidth={2} />
            </span>
            <span className="text-[68px] font-extrabold leading-none tracking-[-0.04em] text-[var(--grey-900)] tabular-nums sm:text-[78px]">
              4
            </span>
          </div>
        )}

        {/* 제목 및 안내 문구 */}
        <h1 className="mt-5 text-[22px] font-bold leading-[1.3] tracking-[-0.02em] text-[var(--grey-900)] sm:text-[24px]">
          {isErrorState ? "프로필을 불러올 수 없어요" : "페이지를 찾을 수 없어요"}
        </h1>

        <p className="mt-2.5 break-keep text-[15px] leading-[1.55] text-[var(--grey-600)]">
          {errorMessage ??
            (displayName ? (
              <>
                요청하신 프로필(
                <span className="inline-block rounded-[6px] bg-[var(--grey-100)] px-1.5 py-0.5 font-semibold text-[var(--grey-800)]">
                  @{displayName}
                </span>
                )이 존재하지 않거나 주소가 변경되었어요.
              </>
            ) : (
              "요청하신 프로필이나 페이지가 존재하지 않거나 주소가 변경되었어요."
            ))}
        </p>

        {/* 확인 가이드 박스 (404 상태일 때만 노출) */}
        {!isErrorState && (
          <div className="mt-5 rounded-[16px] border border-[var(--grey-200)]/70 bg-[var(--grey-50)] px-4 py-3.5 text-left">
            <ul className="space-y-1.5 text-[13px] leading-[1.5] text-[var(--grey-600)]">
              <li className="flex items-start gap-2">
                <span
                  className="mt-[7px] size-1 shrink-0 rounded-full bg-[var(--grey-400)]"
                  aria-hidden="true"
                />
                <span className="break-keep">
                  입력하신 주소(URL)에 오타가 없는지 다시 확인해 주세요.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span
                  className="mt-[7px] size-1 shrink-0 rounded-full bg-[var(--grey-400)]"
                  aria-hidden="true"
                />
                <span className="break-keep">
                  사용자가 프로필 주소를 변경했거나 페이지를 삭제했을 수 있어요.
                </span>
              </li>
            </ul>
          </div>
        )}

        {/* 액션 버튼 */}
        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            onClick={handleGoBack}
            className="h-[48px] flex-1 rounded-[14px] bg-[var(--grey-100)] px-4 text-[15px] font-semibold text-[var(--grey-800)] transition-colors duration-[120ms] hover:bg-[var(--grey-200)]/75"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            이전 페이지로
          </Button>
          <Link
            href="/"
            className="inline-flex h-[48px] flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-[var(--blue-500)] px-4 text-[15px] font-semibold text-white transition-colors duration-[120ms] hover:bg-[var(--blue-600)]"
          >
            <Home className="size-4" aria-hidden="true" />
            홈으로 돌아가기
          </Link>
        </div>
      </Card>

      <p className="mt-5 text-[12px] font-medium tracking-[0.02em] text-[var(--grey-400)]">
        {isErrorState ? "MyLink · Load Error" : "HTTP 404 · Page Not Found"}
      </p>
    </main>
  );
}
