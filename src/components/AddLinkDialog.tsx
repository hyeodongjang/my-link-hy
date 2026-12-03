"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Compass, Layers, Mail, Plus, X } from "lucide-react";
import { SocialIcon } from "@/components/SocialIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { LinkCategory } from "@/data/mockLinksApi";
import {
  CATEGORY_LABELS,
  addLinkToStorage,
  isValidHttpUrl,
  type StoredLinkItem,
} from "@/lib/mylinkStorage";

type IconOption = StoredLinkItem["iconType"];

const CATEGORY_OPTIONS: readonly { value: LinkCategory; label: string }[] = [
  { value: "dev", label: CATEGORY_LABELS.dev },
  { value: "project", label: CATEGORY_LABELS.project },
  { value: "contact", label: CATEGORY_LABELS.contact },
];

const ICON_OPTIONS: readonly { value: IconOption; label: string }[] = [
  { value: "compass", label: "웹/링크" },
  { value: "github", label: "GitHub" },
  { value: "layers", label: "프로젝트" },
  { value: "mail", label: "메일" },
];

function OptionIcon({ type }: { type: IconOption }) {
  switch (type) {
    case "github":
      return <SocialIcon platform="github" className="size-4" />;
    case "mail":
      return <Mail className="size-4" strokeWidth={1.8} aria-hidden="true" />;
    case "compass":
      return <Compass className="size-4" strokeWidth={1.8} aria-hidden="true" />;
    case "layers":
      return <Layers className="size-4" strokeWidth={1.8} aria-hidden="true" />;
  }
}

interface AddLinkDialogProps {
  userId: string;
  onAdded?: (item: StoredLinkItem) => void;
}

export function AddLinkDialog({ userId, onAdded }: AddLinkDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const titleId = useId();
  const linkTitleFieldId = useId();
  const linkTitleErrorId = useId();
  const urlFieldId = useId();
  const urlHelpId = useId();
  const urlErrorId = useId();
  const subtitleFieldId = useId();
  const subtitleCountId = useId();
  const badgeFieldId = useId();

  const [title, setTitle] = useState("");
  const [href, setHref] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badge, setBadge] = useState("");
  const [category, setCategory] = useState<LinkCategory>("dev");
  const [iconType, setIconType] = useState<IconOption>("compass");
  const [errors, setErrors] = useState<{ title?: string; href?: string }>({});

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // Fallback light-dismiss for browsers without native <dialog closedby="any">
    if ("closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const resetForm = () => {
    setTitle("");
    setHref("");
    setSubtitle("");
    setBadge("");
    setCategory("dev");
    setIconType("compass");
    setErrors({});
  };

  const openDialog = () => {
    resetForm();
    dialogRef.current?.showModal();
    requestAnimationFrame(() => {
      titleInputRef.current?.focus();
    });
  };

  const closeDialog = () => {
    dialogRef.current?.close();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedHref = href.trim();
    const nextErrors: { title?: string; href?: string } = {};

    if (!trimmedTitle) {
      nextErrors.title = "링크 제목을 입력해 주세요.";
    } else if (trimmedTitle.length > 40) {
      nextErrors.title = "제목은 40자 이하로 입력해 주세요.";
    }

    if (!trimmedHref) {
      nextErrors.href = "URL을 입력해 주세요.";
    } else if (!isValidHttpUrl(trimmedHref)) {
      nextErrors.href = "http:// 또는 https://로 시작하는 올바른 URL을 입력해 주세요.";
    }

    if (nextErrors.title || nextErrors.href) {
      setErrors(nextErrors);
      return;
    }

    const created = addLinkToStorage(userId, {
      title: trimmedTitle,
      href: trimmedHref,
      subtitle,
      badge,
      category,
      iconType,
      external: true,
    });

    closeDialog();
    onAdded?.(created);
  };

  return (
    <>
      <Button
        type="button"
        size="sm"
        onClick={openDialog}
        className="h-8 gap-1 rounded-full px-3 text-[13px] font-semibold text-white hover:opacity-92"
        style={{ backgroundColor: "var(--mylink-accent)" }}
      >
        <Plus className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
        <span>링크 추가</span>
      </Button>

      <dialog
        ref={dialogRef}
        {...({ closedby: "any" } as Record<string, string>)}
        aria-labelledby={titleId}
        className="m-auto w-[min(440px,calc(100vw-32px))] rounded-[24px] border border-[var(--grey-200)] bg-[var(--white)] p-5 text-[var(--grey-900)] shadow-[var(--shadow-3)] backdrop:bg-[var(--bg-overlay)] sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h1
            id={titleId}
            className="text-[18px] font-bold tracking-[-0.015em] text-[var(--grey-900)]"
          >
            새 링크 추가
          </h1>
          <button
            type="button"
            onClick={closeDialog}
            aria-label="닫기"
            className="inline-flex size-9 items-center justify-center rounded-full text-[var(--grey-600)] transition-colors hover:bg-[var(--grey-100)] hover:text-[var(--grey-900)]"
          >
            <X className="size-5" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-1 text-[13px] leading-[1.45] text-[var(--grey-600)]">
          입력한 링크는 현재 브라우저의 로컬 상태에 저장되어 바로 확인할 수 있어요.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={linkTitleFieldId}
              className="text-[13px] font-semibold text-[var(--grey-800)]"
            >
              제목 <span className="text-[var(--red-500)]" aria-hidden="true">*</span>
            </label>
            <Input
              ref={titleInputRef}
              id={linkTitleFieldId}
              name="title"
              type="text"
              required
              maxLength={40}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="예: 포트폴리오 노션"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? linkTitleErrorId : undefined}
              className="h-10 rounded-[12px] border-[var(--grey-200)] bg-[var(--grey-50)] px-3.5 text-[14px] text-[var(--grey-900)]"
            />
            {errors.title && (
              <p
                id={linkTitleErrorId}
                role="alert"
                className="text-[12px] font-medium text-[var(--red-500)]"
              >
                {errors.title}
              </p>
            )}
          </div>

          {/* URL */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={urlFieldId}
              className="text-[13px] font-semibold text-[var(--grey-800)]"
            >
              URL <span className="text-[var(--red-500)]" aria-hidden="true">*</span>
            </label>
            <Input
              id={urlFieldId}
              name="href"
              type="url"
              required
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={href}
              onChange={(e) => {
                setHref(e.target.value);
                if (errors.href) setErrors((prev) => ({ ...prev, href: undefined }));
              }}
              placeholder="https://example.com"
              aria-invalid={Boolean(errors.href)}
              aria-describedby={errors.href ? `${urlHelpId} ${urlErrorId}` : urlHelpId}
              className="h-10 rounded-[12px] border-[var(--grey-200)] bg-[var(--grey-50)] px-3.5 text-[14px] text-[var(--grey-900)]"
            />
            <span id={urlHelpId} className="text-[12px] text-[var(--grey-500)]">
              http:// 또는 https://로 시작하는 주소를 입력해 주세요.
            </span>
            {errors.href && (
              <p
                id={urlErrorId}
                role="alert"
                className="text-[12px] font-medium text-[var(--red-500)]"
              >
                {errors.href}
              </p>
            )}
          </div>

          {/* Subtitle */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={subtitleFieldId}
                className="text-[13px] font-semibold text-[var(--grey-800)]"
              >
                설명글
              </label>
              <span
                id={subtitleCountId}
                className="text-[12px] font-medium text-[var(--grey-500)]"
              >
                {subtitle.length} / 34자
              </span>
            </div>
            <Input
              id={subtitleFieldId}
              name="subtitle"
              type="text"
              maxLength={34}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="링크에 대한 간단한 소개를 적어보세요"
              aria-describedby={subtitleCountId}
              className="h-10 rounded-[12px] border-[var(--grey-200)] bg-[var(--grey-50)] px-3.5 text-[14px] text-[var(--grey-900)]"
            />
          </div>

          {/* Category */}
          <fieldset className="flex flex-col gap-1.5">
            <legend className="text-[13px] font-semibold text-[var(--grey-800)]">
              카테고리
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORY_OPTIONS.map((opt) => {
                const isSelected = category === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`flex h-9 cursor-pointer items-center justify-center rounded-[12px] border text-[13px] font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--mylink-accent)] ${
                      isSelected
                        ? "border-transparent text-white"
                        : "border-[var(--grey-200)] bg-[var(--grey-50)] text-[var(--grey-700)] hover:bg-[var(--grey-100)]"
                    }`}
                    style={
                      isSelected
                        ? { backgroundColor: "var(--mylink-accent)" }
                        : undefined
                    }
                  >
                    <input
                      type="radio"
                      name="category"
                      value={opt.value}
                      checked={isSelected}
                      onChange={() => setCategory(opt.value)}
                      className="sr-only"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Icon */}
          <fieldset className="flex flex-col gap-1.5">
            <legend className="text-[13px] font-semibold text-[var(--grey-800)]">
              아이콘
            </legend>
            <div className="grid grid-cols-4 gap-2">
              {ICON_OPTIONS.map((opt) => {
                const isSelected = iconType === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border px-2 text-[12px] font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--mylink-accent)] ${
                      isSelected
                        ? "border-[var(--mylink-accent)] text-[var(--mylink-accent)]"
                        : "border-[var(--grey-200)] bg-[var(--grey-50)] text-[var(--grey-700)] hover:bg-[var(--grey-100)]"
                    }`}
                    style={
                      isSelected
                        ? { backgroundColor: "var(--mylink-accent-weak)" }
                        : undefined
                    }
                  >
                    <input
                      type="radio"
                      name="iconType"
                      value={opt.value}
                      checked={isSelected}
                      onChange={() => setIconType(opt.value)}
                      className="sr-only"
                    />
                    <OptionIcon type={opt.value} />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Badge (optional) */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={badgeFieldId}
              className="text-[13px] font-semibold text-[var(--grey-800)]"
            >
              배지 <span className="font-normal text-[var(--grey-500)]">(선택)</span>
            </label>
            <Input
              id={badgeFieldId}
              name="badge"
              type="text"
              maxLength={12}
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="예: New, 대표"
              className="h-10 rounded-[12px] border-[var(--grey-200)] bg-[var(--grey-50)] px-3.5 text-[14px] text-[var(--grey-900)]"
            />
          </div>

          <div className="mt-2 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={closeDialog}
              className="h-11 rounded-[14px] px-4 text-[14px] font-semibold"
            >
              취소
            </Button>
            <Button
              type="submit"
              className="h-11 flex-1 rounded-[14px] text-[14px] font-bold text-white hover:opacity-92"
              style={{ backgroundColor: "var(--mylink-accent)" }}
            >
              링크 추가하기
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
