"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { Check, ChevronRight, Compass, Copy, Layers, Mail } from "lucide-react";
import { EmailModalTrigger } from "@/components/EmailModalTrigger";
import { SocialIcon } from "@/components/SocialIcon";
import { Badge } from "@/components/ui/badge";
import type { StoredLinkItem } from "@/lib/mylinkStorage";

function LinkRowIcon({
  iconType,
}: {
  iconType: "github" | "mail" | "compass" | "layers";
}) {
  switch (iconType) {
    case "github":
      return <SocialIcon platform="github" className="size-5" />;
    case "mail":
      return <Mail className="size-5" strokeWidth={1.7} aria-hidden="true" />;
    case "compass":
      return <Compass className="size-5" strokeWidth={1.7} aria-hidden="true" />;
    case "layers":
      return <Layers className="size-5" strokeWidth={1.7} aria-hidden="true" />;
  }
}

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
  onCopy?: (message: string) => void;
}

export function LinkItemCard({ item, onSelect, onCopy }: LinkItemCardProps) {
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
      onCopy?.("복사하지 못했어요. 직접 선택해서 복사해 주세요");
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
    );
  };

  const leadingIcon = (
    <span
      className="flex size-9 shrink-0 items-center justify-center rounded-[12px] text-[var(--mylink-accent)] sm:size-11 sm:rounded-[14px]"
      style={{ backgroundColor: "var(--mylink-accent-weak)" }}
      aria-hidden="true"
    >
      <LinkRowIcon iconType={item.iconType} />
    </span>
  );

  const textContent = (
    <>
      <span className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
        <span className="w-full truncate text-[15px] font-semibold leading-[1.35] text-[var(--grey-900)] sm:w-auto">
          {item.title}
        </span>
        {item.badge && (
          <Badge variant="default" size="sm" className="w-fit shrink-0">
            {item.badge}
          </Badge>
        )}
      </span>
      <span className="mt-1 block line-clamp-2 break-keep text-[13px] leading-[1.4] text-[var(--grey-600)] sm:mt-0.5">
        {item.subtitle}
      </span>
    </>
  );

  const rowClass =
    "group flex w-full items-center gap-2.5 rounded-[16px] border border-[var(--grey-200)] bg-[var(--white)] px-3 py-3.5 transition-colors duration-[120ms] hover:border-[var(--grey-300)] hover:bg-[var(--grey-50)] active:opacity-85 sm:gap-3.5 sm:p-3.5";

  if (!hasCopyAction) {
    return (
      <a
        href={item.href}
        onClick={() => onSelect(item.id)}
        className={rowClass}
      >
        {leadingIcon}
        <span className="min-w-0 flex-1 text-left">{textContent}</span>
        <span
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--grey-100)] text-[var(--grey-600)] transition-colors duration-[120ms] group-hover:bg-[var(--mylink-accent-weak)] group-hover:text-[var(--mylink-accent)]"
          aria-hidden="true"
        >
          <ChevronRight className="size-4" strokeWidth={1.9} />
        </span>
      </a>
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
        className={`relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-[120ms] ${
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
  );
}
