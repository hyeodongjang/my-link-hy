"use client";

import { useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Compass, Layers, Loader2, Mail, Plus, X } from "lucide-react";
import { useForm, type FieldErrors } from "react-hook-form";
import { z } from "zod";
import { SocialIcon } from "@/components/SocialIcon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  CATEGORY_LABELS,
  addLinkToFirestore,
  checkDuplicateLinkInStorage,
  isValidHttpUrl,
  type LinkCategory,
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

const createAddLinkSchema = (userId: string) =>
  z
    .object({
      title: z.string(),
      href: z.string(),
      subtitle: z.string(),
      category: z.enum(["dev", "project", "contact"]),
      iconType: z.enum(["compass", "github", "layers", "mail"]),
      badge: z.string(),
    })
    .superRefine((values, ctx) => {
      const trimmedTitle = values.title.trim();
      const trimmedHref = values.href.trim();
      const trimmedBadge = values.badge.trim();

      const { duplicateTitle, duplicateHref } = checkDuplicateLinkInStorage(
        userId,
        trimmedTitle,
        trimmedHref,
      );

      if (!trimmedTitle) {
        ctx.addIssue({
          code: "custom",
          path: ["title"],
          message: "링크 제목을 입력해 주세요.",
        });
      } else if (trimmedTitle.length > 40) {
        ctx.addIssue({
          code: "custom",
          path: ["title"],
          message: "제목은 40자 이하로 입력해 주세요.",
        });
      } else if (duplicateTitle) {
        ctx.addIssue({
          code: "custom",
          path: ["title"],
          message: "이미 등록된 링크 제목이에요.",
        });
      }

      if (!trimmedHref || !isValidHttpUrl(trimmedHref)) {
        ctx.addIssue({
          code: "custom",
          path: ["href"],
          message: "http:// 또는 https://로 시작하는 주소를 입력해 주세요.",
        });
      } else if (duplicateHref) {
        ctx.addIssue({
          code: "custom",
          path: ["href"],
          message: "이미 등록된 URL이에요.",
        });
      }

      if (trimmedBadge.length > 12) {
        ctx.addIssue({
          code: "custom",
          path: ["badge"],
          message: "배지는 12자 이하로 입력해 주세요.",
        });
      }
    });

type AddLinkFormValues = z.infer<ReturnType<typeof createAddLinkSchema>>;

export function AddLinkDialog({ userId, onAdded }: AddLinkDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);
  const badgeInputRef = useRef<HTMLInputElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  const linkTitleFieldId = useId();
  const linkTitleErrorId = useId();
  const urlFieldId = useId();
  const urlHelpId = useId();
  const subtitleFieldId = useId();
  const subtitleCountId = useId();
  const badgeFieldId = useId();
  const badgeErrorId = useId();

  const schema = useMemo(() => createAddLinkSchema(userId), [userId]);

  const {
    register,
    handleSubmit: rhfHandleSubmit,
    trigger,
    watch,
    setValue,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm<AddLinkFormValues>({
    resolver: zodResolver(schema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    shouldFocusError: false,
    defaultValues: {
      title: "",
      href: "",
      subtitle: "",
      category: "dev",
      iconType: "compass",
      badge: "",
    },
  });

  const subtitleValue = watch("subtitle");
  const selectedCategory = watch("category");
  const selectedIconType = watch("iconType");

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      reset();
      setSubmitError(null);
    }
    setOpen(nextOpen);
  };

  const openDialog = () => {
    handleOpenChange(true);
  };

  const closeDialog = () => {
    if (isSubmitting) return;
    setOpen(false);
  };

  const onValidSubmit = async (values: AddLinkFormValues) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const created = await addLinkToFirestore(userId, {
        title: values.title.trim(),
        href: values.href.trim(),
        subtitle: values.subtitle,
        badge: values.badge.trim() || undefined,
        category: values.category,
        iconType: values.iconType,
        external: true,
      });

      setOpen(false);
      onAdded?.(created);
    } catch (error) {
      console.error("[MyLink] Failed to add link to Firestore:", error);
      setSubmitError("링크를 Firestore에 저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onInvalidSubmit = (fieldErrors: FieldErrors<AddLinkFormValues>) => {
    const targetInput = fieldErrors.title
      ? titleInputRef.current
      : fieldErrors.href
        ? urlInputRef.current
        : fieldErrors.badge
          ? badgeInputRef.current
          : null;

    if (targetInput) {
      targetInput.focus({ preventScroll: true });
      targetInput.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const submitLink = rhfHandleSubmit(onValidSubmit, onInvalidSubmit);

  const titleField = register("title", {
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const trimmed = e.target.value.trim();
      if (
        errors.title &&
        trimmed.length > 0 &&
        trimmed.length <= 40 &&
        !checkDuplicateLinkInStorage(userId, trimmed, "").duplicateTitle
      ) {
        clearErrors("title");
      }
    },
    onBlur: () => {
      void trigger("title");
    },
  });

  const hrefField = register("href", {
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const nextValue = e.target.value;
      if (
        errors.href &&
        isValidHttpUrl(nextValue) &&
        !checkDuplicateLinkInStorage(userId, "", nextValue).duplicateHref
      ) {
        clearErrors("href");
      }
    },
    onBlur: () => {
      void trigger("href");
    },
  });

  const subtitleField = register("subtitle", {
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.value.length > 34) {
        setValue("subtitle", e.target.value.slice(0, 34));
      }
    },
  });

  const badgeField = register("badge", {
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      if (errors.badge && e.target.value.trim().length <= 12) {
        clearErrors("badge");
      }
    },
  });

  const handleFormKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;

    // Block implicit Enter submission from any non-submit-button element
    if (e.target !== submitButtonRef.current && e.target instanceof HTMLInputElement) {
      e.preventDefault();
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent initialFocus={titleInputRef}>
          <DialogHeader>
            <DialogTitle>새 링크 추가</DialogTitle>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="닫기"
                  className="size-9 rounded-full text-[var(--grey-600)] hover:bg-[var(--grey-100)] hover:text-[var(--grey-900)]"
                />
              }
            >
              <X className="size-5" strokeWidth={1.8} aria-hidden="true" />
            </DialogClose>
          </DialogHeader>

          <DialogDescription>
            입력한 링크는 Firestore에 저장되어 새로고침 후에도 바로 확인할 수 있어요.
          </DialogDescription>

        <form
          onSubmit={handleSubmit}
          onKeyDown={handleFormKeyDown}
          noValidate
          className="mt-5 flex flex-col gap-4"
        >
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={linkTitleFieldId}
              className="text-[13px] font-semibold text-[var(--grey-800)]"
            >
              제목 <span className="text-[var(--red-500)]" aria-hidden="true">*</span>
            </label>
            <Input
              {...titleField}
              ref={(el) => {
                titleField.ref(el);
                titleInputRef.current = el;
              }}
              id={linkTitleFieldId}
              type="text"
              required
              maxLength={40}
              placeholder="예: 포트폴리오 노션"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? linkTitleErrorId : undefined}
              className={`h-10 rounded-[12px] bg-[var(--grey-50)] px-3.5 text-[14px] text-[var(--grey-900)] ${
                errors.title ? "border-[var(--red-500)]" : "border-[var(--grey-200)]"
              }`}
            />
            {errors.title?.message && (
              <p
                id={linkTitleErrorId}
                role="alert"
                className="text-[12px] font-medium text-[var(--red-500)]"
              >
                {errors.title.message}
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
              {...hrefField}
              ref={(el) => {
                hrefField.ref(el);
                urlInputRef.current = el;
              }}
              id={urlFieldId}
              type="url"
              required
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="https://example.com"
              aria-invalid={Boolean(errors.href)}
              aria-describedby={urlHelpId}
              className={`h-10 rounded-[12px] bg-[var(--grey-50)] px-3.5 text-[14px] text-[var(--grey-900)] ${
                errors.href ? "border-[var(--red-500)]" : "border-[var(--grey-200)]"
              }`}
            />
            <span
              id={urlHelpId}
              role={errors.href ? "alert" : undefined}
              className={`text-[12px] transition-colors ${
                errors.href
                  ? "font-medium text-[var(--red-500)]"
                  : "text-[var(--grey-500)]"
              }`}
            >
              {errors.href?.message ??
                "http:// 또는 https://로 시작하는 주소를 입력해 주세요."}
            </span>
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
                {subtitleValue.length} / 34자
              </span>
            </div>
            <Input
              {...subtitleField}
              id={subtitleFieldId}
              type="text"
              maxLength={34}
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
                const isSelected = selectedCategory === opt.value;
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
                        ? { backgroundColor: "var(--mylink-accent, var(--blue-500))" }
                        : undefined
                    }
                  >
                    <input
                      type="radio"
                      value={opt.value}
                      {...register("category")}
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
                const isSelected = selectedIconType === opt.value;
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
                        ? {
                            backgroundColor:
                              "var(--mylink-accent-weak, var(--blue-50))",
                          }
                        : undefined
                    }
                  >
                    <input
                      type="radio"
                      value={opt.value}
                      {...register("iconType")}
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
              {...badgeField}
              ref={(el) => {
                badgeField.ref(el);
                badgeInputRef.current = el;
              }}
              id={badgeFieldId}
              type="text"
              placeholder="예: New, 대표"
              aria-invalid={Boolean(errors.badge)}
              aria-describedby={errors.badge ? badgeErrorId : undefined}
              className={`h-10 rounded-[12px] bg-[var(--grey-50)] px-3.5 text-[14px] text-[var(--grey-900)] ${
                errors.badge ? "border-[var(--red-500)]" : "border-[var(--grey-200)]"
              }`}
            />
            {errors.badge?.message && (
              <p
                id={badgeErrorId}
                role="alert"
                className="text-[12px] font-medium text-[var(--red-500)]"
              >
                {errors.badge.message}
              </p>
            )}
          </div>

          {submitError && (
            <p
              role="alert"
              className="rounded-[12px] bg-[color-mix(in_oklch,var(--red-500)_10%,transparent)] px-3 py-2 text-[12px] font-medium text-[var(--red-500)]"
            >
              {submitError}
            </p>
          )}

          <div className="mt-2 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={isSubmitting}
              onClick={closeDialog}
              className="h-11 rounded-[14px] px-4 text-[14px] font-semibold"
            >
              취소
            </Button>
            <Button
              ref={submitButtonRef}
              type="button"
              disabled={isSubmitting}
              onClick={submitLink}
              onKeyDown={(e) => {
                if (e.key === "Enter" && e.nativeEvent.isComposing) {
                  e.preventDefault();
                }
              }}
              className="h-11 flex-1 gap-1.5 rounded-[14px] text-[14px] font-bold text-white hover:opacity-92 disabled:opacity-60"
              style={{ backgroundColor: "var(--mylink-accent, var(--blue-500))" }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>저장 중...</span>
                </>
              ) : (
                "링크 추가하기"
              )}
            </Button>
          </div>
        </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
