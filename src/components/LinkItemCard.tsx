"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import dynamic from "next/dynamic";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { Check, ChevronRight, Copy, Pencil, Trash2 } from "lucide-react";
import { EmailModalTrigger } from "@/components/EmailModalTrigger";
import { SiteLogo } from "@/components/SiteLogo";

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

  const textContent = (
    <>
      <span className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
        <span className="w-full truncate text-[15px] font-semibold leading-[1.35] text-[var(--grey-900)] sm:w-auto">
          {item.title}
        </span>
      </span>
      <span className="mt-1 block line-clamp-2 break-keep text-[13px] leading-[1.4] text-[var(--grey-600)] sm:mt-0.5">
        {item.subtitle}
      </span>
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

  const handleEditClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onEditStart?.(item);
  };

  const handleDeleteClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onDeleteRequest?.(item);
  };

  const editAndDeleteActions = (
    <div className="relative z-10 flex shrink-0 items-center gap-1.5">
      {onEditStart && (
        <ButtonPrimitive
          type="button"
          onClick={handleEditClick}
          aria-label={`${item.title} 수정`}
          title="수정"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--grey-100)] text-[var(--grey-600)] transition-colors duration-[120ms] hover:bg-[var(--mylink-accent-weak)] hover:text-[var(--mylink-accent)]"
        >
          <Pencil className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
        </ButtonPrimitive>
      )}
      {onDeleteRequest && (
        <ButtonPrimitive
          type="button"
          onClick={handleDeleteClick}
          aria-label={`${item.title} 삭제`}
          title="삭제"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--grey-100)] text-[var(--grey-600)] transition-colors duration-[120ms] hover:bg-[color-mix(in_oklch,var(--red-500)_12%,transparent)] hover:text-[var(--red-500)]"
        >
          <Trash2 className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
        </ButtonPrimitive>
      )}
    </div>
  );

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
