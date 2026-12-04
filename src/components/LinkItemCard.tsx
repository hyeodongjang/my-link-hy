"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import dynamic from "next/dynamic";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import {
  Check,
  ChevronRight,
  Copy,
  MoreHorizontal,
  MousePointerClick,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { EmailModalTrigger } from "@/components/EmailModalTrigger";
import { SiteLogo } from "@/components/SiteLogo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const InlineEditLinkCard = dynamic(
  () =>
    import("@/components/InlineEditLinkCard").then((m) => m.InlineEditLinkCard),
  { ssr: false },
);
import type {
  CategoryOptionItem,
  StoredLinkItem,
} from "@/lib/mylinkStorage";

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}

interface LinkItemCardProps {
  item: StoredLinkItem;
  onSelect: (linkId: string) => void;
  onCopy?: (message: string, type?: "success" | "error") => void;
  showClickStats?: boolean;
  isEditing?: boolean;
  userId?: string;
  categories?: CategoryOptionItem[];
  links?: StoredLinkItem[];
  onEditStart?: (item: StoredLinkItem) => void;
  onEditCancel?: () => void;
  onEditSaved?: (updated: StoredLinkItem) => void;
  onDeleteRequest?: (item: StoredLinkItem) => void;
}

export function LinkItemCard({
  item,
  onSelect,
  onCopy,
  showClickStats = false,
  isEditing = false,
  userId,
  categories = [],
  links = [],
  onEditStart,
  onEditCancel,
  onEditSaved,
  onDeleteRequest,
}: LinkItemCardProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const isEmailCard = Boolean(item.emailAddress);
  const isExternalCard = Boolean(item.external) && !isEmailCard;
  const hasCopyAction = isEmailCard || isExternalCard;
  const copyValue = item.emailAddress ?? item.href;

  const handleCopy = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const ok = await copyTextToClipboard(copyValue);
    if (!ok) {
      onCopy?.("복사하지 못했어요. 직접 선택해서 복사해 주세요", "error");
      return;
    }

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);

    onCopy?.(
      isEmailCard
        ? "이메일 주소를 클립보드에 복사했어요"
        : "링크 주소를 클립보드에 복사했어요",
      "success",
    );
  };

  const leadingIcon = (
    <span
      className="flex size-9 shrink-0 items-center justify-center rounded-[12px] border border-[var(--grey-200)] bg-[var(--grey-50)] p-1.5 sm:size-11 sm:rounded-[14px] sm:p-2"
      aria-hidden="true"
    >
      <SiteLogo
        href={item.href}
        emailAddress={item.emailAddress}
        title={item.title}
        className="size-5 sm:size-6"
      />
    </span>
  );

  const totalClicks = item.totalClicks ?? item.clickCount ?? 0;
  const uniqueClicks = item.uniqueClicks ?? 0;

  const textContent = (
    <>
      <span className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
        <span className="w-full truncate text-[15px] font-semibold leading-[1.35] text-[var(--grey-900)] sm:w-auto">
          {item.title}
        </span>
      </span>
      {item.subtitle && (
        <span className="mt-0.5 block line-clamp-2 break-keep text-[13px] leading-[1.4] text-[var(--grey-600)]">
          {item.subtitle}
        </span>
      )}
      {showClickStats && (
        <span className="mt-1.5 flex items-center gap-2.5 text-[11.5px] font-medium tabular-nums text-[var(--grey-500)]">
          <span
            className="inline-flex items-center gap-1"
            title={`총 클릭수 ${totalClicks.toLocaleString("ko-KR")}`}
            aria-label={`총 클릭수 ${totalClicks.toLocaleString("ko-KR")}`}
          >
            <MousePointerClick className="size-3" strokeWidth={1.9} aria-hidden="true" />
            <span>{totalClicks.toLocaleString("ko-KR")}</span>
          </span>
          <span
            className="inline-flex items-center gap-1"
            title={`고유 클릭수 ${uniqueClicks.toLocaleString("ko-KR")}`}
            aria-label={`고유 클릭수 ${uniqueClicks.toLocaleString("ko-KR")}`}
          >
            <Users className="size-3" strokeWidth={1.9} aria-hidden="true" />
            <span>{uniqueClicks.toLocaleString("ko-KR")}</span>
          </span>
        </span>
      )}
    </>
  );

  if (isEditing && userId && onEditCancel && onEditSaved) {
    return (
      <InlineEditLinkCard
        item={item}
        userId={userId}
        categories={categories}
        links={links}
        onCancel={onEditCancel}
        onSaved={onEditSaved}
      />
    );
  }

  const rowClass =
    "group flex w-full items-center gap-2 rounded-[16px] border border-[var(--grey-200)] bg-[var(--white)] px-3 py-3.5 transition-colors duration-[120ms] hover:border-[var(--grey-300)] hover:bg-[var(--grey-50)] active:opacity-85 sm:gap-3 sm:p-3.5";

  const hasEditActions = Boolean(onEditStart || onDeleteRequest);

  const editAndDeleteActions = hasEditActions ? (
    <div
      className="relative z-10 flex shrink-0 items-center"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`${item.title} 관리`}
          title="관리"
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--grey-500)] transition-colors duration-[120ms] hover:bg-[var(--grey-100)] hover:text-[var(--grey-800)]"
        >
          <MoreHorizontal className="size-4" strokeWidth={1.9} aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[140px]">
          {onEditStart && (
            <DropdownMenuItem onClick={() => onEditStart(item)}>
              <Pencil className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
              <span>수정</span>
            </DropdownMenuItem>
          )}
          {onDeleteRequest && (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDeleteRequest(item)}
            >
              <Trash2 className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
              <span>삭제</span>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ) : null;

  if (!hasCopyAction) {
    return (
      <div className={`${rowClass} relative`}>
        {leadingIcon}
        <a
          href={item.href}
          onClick={() => onSelect(item.id)}
          className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-[16px]"
        >
          {textContent}
        </a>
        <div className="relative z-10 flex shrink-0 items-center gap-1.5">
          {editAndDeleteActions}
          <span
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--grey-100)] text-[var(--grey-600)] transition-colors duration-[120ms] group-hover:bg-[var(--mylink-accent-weak)] group-hover:text-[var(--mylink-accent)]"
            aria-hidden="true"
          >
            <ChevronRight className="size-4" strokeWidth={1.9} />
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${rowClass} relative`}>
      {leadingIcon}

      {isEmailCard ? (
        <EmailModalTrigger
          email={item.emailAddress!}
          className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-[16px]"
        >
          {textContent}
        </EmailModalTrigger>
      ) : (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onSelect(item.id)}
          className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-[16px]"
        >
          {textContent}
        </a>
      )}

      <div className="relative z-10 flex shrink-0 items-center gap-1.5">
        {editAndDeleteActions}
        <ButtonPrimitive
          type="button"
          onClick={handleCopy}
          aria-label={
            copied
              ? `${item.title} 복사됨`
              : isEmailCard
                ? "이메일 주소 복사"
                : `${item.title} URL 복사`
          }
          title={isEmailCard ? "이메일 주소 복사" : "링크 주소 복사"}
          className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-[120ms] ${
            copied
              ? "bg-[var(--mylink-accent-weak)] text-[var(--mylink-accent)]"
              : "bg-[var(--grey-100)] text-[var(--grey-600)] hover:bg-[var(--mylink-accent-weak)] hover:text-[var(--mylink-accent)]"
          }`}
        >
          {copied ? (
            <Check className="size-4" strokeWidth={2.1} aria-hidden="true" />
          ) : (
            <Copy className="size-4" strokeWidth={1.9} aria-hidden="true" />
          )}
        </ButtonPrimitive>
      </div>
    </div>
  );
}
