"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { DynamicLucideIcon } from "@/components/DynamicLucideIcon";
import { LucideIconPicker } from "@/components/LucideIconPicker";
import { SiteLogo } from "@/components/SiteLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createLinkFormSchema,
  findMatchingCategoryByName,
  type LinkFormValues,
} from "@/lib/linkFormValidation";
import {
  addCategoryToFirestore,
  deleteCategoryFromFirestore,
  updateLinkInFirestore,
  type CategoryOptionItem,
  type StoredLinkItem,
} from "@/lib/mylinkStorage";
import { extractHostname, getDisplayDomain } from "@/lib/siteLogo";

interface InlineEditLinkCardProps {
  item: StoredLinkItem;
  userId: string;
  categories: CategoryOptionItem[];
  links: StoredLinkItem[];
  onCancel: () => void;
  onSaved: (updated: StoredLinkItem) => void;
}

interface PendingDeleteCategory {
  category: CategoryOptionItem;
  linkCount: number;
}

export function InlineEditLinkCard({
  item,
  userId,
  categories,
  links,
  onCancel,
  onSaved,
}: InlineEditLinkCardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeletingOption, setIsDeletingOption] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Category state
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(() =>
    categories.some((cat) => cat.id === item.category) ? item.category : "",
  );
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState("");
  const [customCategoryIcon, setCustomCategoryIcon] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categoryIconError, setCategoryIconError] = useState<string | null>(null);
  const [pendingDeleteCategory, setPendingDeleteCategory] =
    useState<PendingDeleteCategory | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);
  const customCategoryInputRef = useRef<HTMLInputElement>(null);
  const customCategoryIconTriggerRef = useRef<HTMLButtonElement>(null);
  const customCategoryButtonRef = useRef<HTMLButtonElement>(null);

  const titleFieldId = useId();
  const titleErrorId = useId();
  const urlFieldId = useId();
  const urlErrorId = useId();
  const subtitleFieldId = useId();
  const subtitleCountId = useId();
  const customCategoryFieldId = useId();
  const categoryErrorId = useId();
  const categoryIconErrorId = useId();

  const schema = useMemo(
    () => createLinkFormSchema(userId, item.id),
    [userId, item.id],
  );

  const {
    register,
    handleSubmit: rhfHandleSubmit,
    trigger,
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<LinkFormValues>({
    resolver: zodResolver(schema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    shouldFocusError: false,
    defaultValues: {
      title: item.title,
      href: item.href,
      subtitle: item.subtitle ?? "",
    },
  });

  const hrefValue = useWatch({
    control,
    name: "href",
    defaultValue: item.href,
  });

  const subtitleValue = useWatch({
    control,
    name: "subtitle",
    defaultValue: item.subtitle ?? "",
  });

  const previewHostname = useMemo(() => extractHostname(hrefValue), [hrefValue]);

  const effectiveSelectedCategoryId =
    !isCreatingCategory &&
    selectedCategoryId &&
    categories.some((cat) => cat.id === selectedCategoryId)
      ? selectedCategoryId
      : "";

  useEffect(() => {
    titleInputRef.current?.focus({ preventScroll: true });
  }, []);

  const validateCustomFields = (): boolean => {
    let isValid = true;
    let firstInvalidTarget: HTMLElement | null = null;

    if (isCreatingCategory) {
      const trimmedCat = customCategoryName.trim();
      const matchedExisting = findMatchingCategoryByName(trimmedCat, categories);

      if (!trimmedCat) {
        setCategoryError("새 카테고리 이름을 입력해 주세요.");
        firstInvalidTarget = firstInvalidTarget ?? customCategoryInputRef.current;
        isValid = false;
      } else if (trimmedCat.length > 20) {
        setCategoryError("카테고리 이름은 20자 이하로 입력해 주세요.");
        firstInvalidTarget = firstInvalidTarget ?? customCategoryInputRef.current;
        isValid = false;
      } else {
        setCategoryError(null);
      }

      // Only require header icon when creating a brand-new category (not moving to an existing one)
      if (!matchedExisting && trimmedCat && !customCategoryIcon) {
        setCategoryIconError("카테고리 머리말 아이콘을 선택해 주세요.");
        firstInvalidTarget =
          firstInvalidTarget ?? customCategoryIconTriggerRef.current;
        isValid = false;
      } else {
        setCategoryIconError(null);
      }
    } else if (!effectiveSelectedCategoryId) {
      setCategoryError("카테고리를 선택하거나 새로 만들어 주세요.");
      firstInvalidTarget = firstInvalidTarget ?? customCategoryButtonRef.current;
      isValid = false;
    } else {
      setCategoryError(null);
      setCategoryIconError(null);
    }

    if (firstInvalidTarget) {
      firstInvalidTarget.focus({ preventScroll: true });
      firstInvalidTarget.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    return isValid;
  };

  const onValidSubmit = async (values: LinkFormValues) => {
    if (isSubmitting || isDeletingOption) return;
    if (!validateCustomFields()) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      let targetCategoryId = effectiveSelectedCategoryId;

      if (isCreatingCategory) {
        const trimmedCat = customCategoryName.trim();
        const matchedExisting = findMatchingCategoryByName(trimmedCat, categories);

        if (matchedExisting) {
          targetCategoryId = matchedExisting.id;
        } else if (customCategoryIcon) {
          const createdCategory = await addCategoryToFirestore(
            trimmedCat,
            customCategoryIcon,
          );
          targetCategoryId = createdCategory.id;
        }
      }

      const updated = await updateLinkInFirestore(item, {
        title: values.title.trim(),
        href: values.href.trim(),
        subtitle: values.subtitle,
        category: targetCategoryId,
      });

      onSaved(updated);
    } catch (error) {
      console.error("[MyLink] Failed to update link in Firestore:", error);
      setSubmitError(
        "링크를 Firestore에 저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const onInvalidSubmit = (fieldErrors: FieldErrors<LinkFormValues>) => {
    const targetInput = fieldErrors.title
      ? titleInputRef.current
      : fieldErrors.href
        ? urlInputRef.current
        : null;

    if (targetInput) {
      targetInput.focus({ preventScroll: true });
      targetInput.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }

    validateCustomFields();
  };

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void rhfHandleSubmit(onValidSubmit, onInvalidSubmit)(e);
  };

  const performDeleteCategory = async (
    category: CategoryOptionItem,
    deleteLinks: boolean,
  ) => {
    if (isDeletingOption) return;
    setIsDeletingOption(true);
    setSubmitError(null);
    try {
      await deleteCategoryFromFirestore(
        category.id,
        category.isDefault,
        deleteLinks,
      );
      setPendingDeleteCategory(null);
      if (selectedCategoryId === category.id) {
        setSelectedCategoryId("");
      }
    } catch (error) {
      console.error("[MyLink] Failed to delete category:", error);
      setSubmitError("카테고리를 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsDeletingOption(false);
    }
  };

  const handleRequestDeleteCategory = (
    e: MouseEvent<HTMLButtonElement>,
    category: CategoryOptionItem,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDeletingOption || isSubmitting) return;

    const belongingCount = links.filter((l) => l.category === category.id).length;
    if (belongingCount > 0) {
      setPendingDeleteCategory({ category, linkCount: belongingCount });
      return;
    }

    void performDeleteCategory(category, false);
  };

  const titleField = register("title", {
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      if (errors.title && e.target.value.trim()) {
        clearErrors("title");
      }
    },
  });

  const hrefField = register("href", {
    onChange: () => {
      if (errors.href) {
        clearErrors("href");
      }
    },
  });

  const subtitleField = register("subtitle", {
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.value.length > 34) {
        setValue("subtitle", e.target.value.slice(0, 34));
      }
    },
  });

  const matchedCategoryPreview = isCreatingCategory
    ? findMatchingCategoryByName(customCategoryName, categories)
    : undefined;

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="flex flex-col gap-3.5 rounded-[16px] border-[1.5px] border-[var(--mylink-accent,var(--blue-500))] bg-[var(--white)] p-3.5 shadow-[var(--shadow-2)] sm:p-4"
    >
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-bold text-[var(--mylink-accent,var(--blue-500))]">
          링크 수정
        </span>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          aria-label="수정 닫기"
          className="inline-flex size-7 items-center justify-center rounded-full text-[var(--grey-500)] transition-colors hover:bg-[var(--grey-100)] hover:text-[var(--grey-800)] disabled:opacity-40"
        >
          <X className="size-4" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {/* Title */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={titleFieldId}
          className="text-[12px] font-semibold text-[var(--grey-800)]"
        >
          제목 <span className="text-[var(--red-500)]" aria-hidden="true">*</span>
        </label>
        <Input
          id={titleFieldId}
          type="text"
          maxLength={40}
          placeholder="예: 포트폴리오 노션"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? titleErrorId : undefined}
          className={`h-10 rounded-[12px] bg-[var(--grey-50)] px-3 text-[14px] text-[var(--grey-900)] focus-visible:bg-[var(--white)] ${
            errors.title ? "border-[var(--red-500)]" : "border-[var(--grey-200)]"
          }`}
          {...titleField}
          ref={(el) => {
            titleField.ref(el);
            titleInputRef.current = el;
          }}
          onBlur={(e) => {
            void titleField.onBlur(e);
            void trigger("title");
          }}
        />
        {errors.title && (
          <p
            id={titleErrorId}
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
          className="text-[12px] font-semibold text-[var(--grey-800)]"
        >
          URL <span className="text-[var(--red-500)]" aria-hidden="true">*</span>
        </label>
        <Input
          id={urlFieldId}
          type="url"
          placeholder="https://example.com"
          aria-invalid={Boolean(errors.href)}
          aria-describedby={errors.href ? urlErrorId : undefined}
          className={`h-10 rounded-[12px] bg-[var(--grey-50)] px-3 text-[14px] text-[var(--grey-900)] focus-visible:bg-[var(--white)] ${
            errors.href ? "border-[var(--red-500)]" : "border-[var(--grey-200)]"
          }`}
          {...hrefField}
          ref={(el) => {
            hrefField.ref(el);
            urlInputRef.current = el;
          }}
          onBlur={(e) => {
            void hrefField.onBlur(e);
            void trigger("href");
          }}
        />
        {errors.href && (
          <p
            id={urlErrorId}
            role="alert"
            className="text-[12px] font-medium text-[var(--red-500)]"
          >
            {errors.href.message}
          </p>
        )}
        {!errors.href && previewHostname && (
          <div className="mt-1.5 flex items-center gap-2">
            <span
              className="flex size-5 shrink-0 items-center justify-center rounded-[6px] border border-[var(--grey-200)] bg-[var(--white)] p-0.5"
              aria-hidden="true"
            >
              <SiteLogo href={hrefValue} className="size-3.5" />
            </span>
            <span className="text-[12px] font-medium text-[var(--grey-700)]">
              <strong className="font-semibold text-[var(--mylink-accent,var(--blue-500))]">
                {getDisplayDomain(previewHostname)}
              </strong>{" "}
              로고가 자동으로 적용돼요
            </span>
          </div>
        )}
      </div>

      {/* Subtitle */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor={subtitleFieldId}
            className="text-[12px] font-semibold text-[var(--grey-800)]"
          >
            설명글
          </label>
          <span
            id={subtitleCountId}
            className="text-[11px] font-medium text-[var(--grey-500)]"
          >
            {subtitleValue.length} / 34자
          </span>
        </div>
        <Input
          id={subtitleFieldId}
          type="text"
          maxLength={34}
          placeholder="카드 아래에 표시될 짧은 소개 (선택)"
          aria-describedby={subtitleCountId}
          className="h-10 rounded-[12px] border-[var(--grey-200)] bg-[var(--grey-50)] px-3 text-[14px] text-[var(--grey-900)] focus-visible:bg-[var(--white)]"
          {...subtitleField}
        />
      </div>

      {/* Category */}
      <fieldset className="flex flex-col gap-2">
        <legend className="text-[12px] font-semibold text-[var(--grey-800)]">
          카테고리 <span className="text-[var(--red-500)]" aria-hidden="true">*</span>
        </legend>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => {
            const isSelected = !isCreatingCategory && effectiveSelectedCategoryId === cat.id;
            return (
              <div key={cat.id} className="group relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingCategory(false);
                    setSelectedCategoryId(cat.id);
                    setCategoryError(null);
                    setCategoryIconError(null);
                  }}
                  aria-pressed={isSelected}
                  className={`flex h-8 items-center gap-1.5 rounded-[10px] border px-2.5 text-[12px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mylink-accent)] ${
                    isSelected
                      ? "border-transparent text-white hover:opacity-92"
                      : "border-[var(--grey-200)] bg-[var(--grey-50)] text-[var(--grey-700)] hover:bg-[var(--grey-100)]"
                  }`}
                  style={
                    isSelected
                      ? { backgroundColor: "var(--mylink-accent, var(--blue-500))" }
                      : undefined
                  }
                >
                  <DynamicLucideIcon
                    name={cat.iconName}
                    className="size-3.5 shrink-0"
                    strokeWidth={1.9}
                  />
                  <span>{cat.name}</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => handleRequestDeleteCategory(e, cat)}
                  aria-label={`${cat.name} 카테고리 삭제`}
                  title={`${cat.name} 삭제`}
                  disabled={isDeletingOption || isSubmitting}
                  className="pointer-events-none absolute -top-1.5 -right-1.5 flex size-[17px] items-center justify-center rounded-full border border-[var(--grey-200)] bg-[var(--white)] text-[var(--grey-600)] opacity-0 shadow-[var(--shadow-1)] transition-all duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 hover:border-transparent hover:bg-[var(--red-500)] hover:text-white focus-visible:pointer-events-auto focus-visible:opacity-100"
                >
                  <X className="size-2.5" strokeWidth={2.5} aria-hidden="true" />
                </button>
              </div>
            );
          })}

          <button
            ref={customCategoryButtonRef}
            type="button"
            onClick={() => {
              if (isCreatingCategory) {
                setIsCreatingCategory(false);
                setCustomCategoryName("");
                setCustomCategoryIcon(null);
                setCategoryError(null);
                setCategoryIconError(null);
                return;
              }
              setIsCreatingCategory(true);
              setCategoryError(null);
              window.setTimeout(() => {
                customCategoryInputRef.current?.focus({ preventScroll: true });
              }, 0);
            }}
            aria-pressed={isCreatingCategory}
            className={`flex h-8 items-center gap-1 rounded-[10px] border px-2.5 text-[12px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mylink-accent)] ${
              isCreatingCategory
                ? "border-[var(--mylink-accent)] text-[var(--mylink-accent)] hover:opacity-85"
                : "border-dashed border-[var(--grey-300)] bg-[var(--white)] text-[var(--grey-700)] hover:bg-[var(--grey-50)]"
            }`}
            style={
              isCreatingCategory
                ? { backgroundColor: "var(--mylink-accent-weak, var(--blue-50))" }
                : undefined
            }
          >
            <Plus className="size-3.5" strokeWidth={2.1} aria-hidden="true" />
            <span>직접 입력</span>
          </button>
        </div>

        {pendingDeleteCategory && (
          <div
            role="alertdialog"
            aria-label="카테고리 일괄 삭제 확인"
            className="mt-1 rounded-[12px] border border-[color-mix(in_oklch,var(--red-500)_35%,transparent)] bg-[color-mix(in_oklch,var(--red-500)_6%,var(--white))] p-3"
          >
            <div className="flex items-start gap-2">
              <Trash2
                className="mt-0.5 size-4 shrink-0 text-[var(--red-500)]"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-[var(--grey-900)]">
                  &apos;{pendingDeleteCategory.category.name}&apos; 카테고리에{" "}
                  {pendingDeleteCategory.linkCount}개의 링크가 있어요
                </p>
                <p className="mt-0.5 text-[11px] leading-[1.45] text-[var(--grey-600)]">
                  카테고리를 삭제하면 등록된 링크도 함께 모두 삭제됩니다.
                </p>
                <div className="mt-2 flex items-center justify-end gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isDeletingOption}
                    onClick={() => setPendingDeleteCategory(null)}
                    className="h-7 rounded-[8px] border-[var(--grey-200)] bg-[var(--white)] px-2.5 text-[11px] font-semibold text-[var(--grey-700)]"
                  >
                    취소
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={isDeletingOption}
                    onClick={() =>
                      void performDeleteCategory(pendingDeleteCategory.category, true)
                    }
                    className="h-7 rounded-[8px] bg-[var(--red-500)] px-2.5 text-[11px] font-semibold text-white hover:opacity-90"
                  >
                    {isDeletingOption ? "삭제 중..." : "모두 삭제"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {isCreatingCategory && (
          <div className="mt-1 flex flex-col gap-2.5 rounded-[12px] border border-[var(--grey-200)] bg-[var(--grey-50)] p-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={customCategoryFieldId}
                className="text-[12px] font-semibold text-[var(--grey-800)]"
              >
                새 카테고리 이름{" "}
                <span className="text-[var(--red-500)]" aria-hidden="true">*</span>
              </label>
              <Input
                ref={customCategoryInputRef}
                id={customCategoryFieldId}
                type="text"
                maxLength={20}
                value={customCategoryName}
                onChange={(e) => {
                  setCustomCategoryName(e.target.value);
                  if (categoryError) setCategoryError(null);
                  if (categoryIconError) setCategoryIconError(null);
                }}
                placeholder="예: 사이드 프로젝트, 포트폴리오"
                aria-invalid={Boolean(categoryError)}
                aria-describedby={categoryError ? categoryErrorId : undefined}
                className={`h-9 rounded-[10px] bg-[var(--white)] px-3 text-[13px] text-[var(--grey-900)] ${
                  categoryError ? "border-[var(--red-500)]" : "border-[var(--grey-200)]"
                }`}
              />
              {matchedCategoryPreview && (
                <p className="text-[11px] font-medium text-[var(--mylink-accent,var(--blue-500))]">
                  기존 &apos;{matchedCategoryPreview.name}&apos; 카테고리로 링크가 이동됩니다.
                </p>
              )}
            </div>

            {!matchedCategoryPreview && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-[var(--grey-800)]">
                  머리말 아이콘{" "}
                  <span className="text-[var(--red-500)]" aria-hidden="true">*</span>
                </span>
                <LucideIconPicker
                  value={customCategoryIcon}
                  onChange={(iconName) => {
                    setCustomCategoryIcon(iconName);
                    setCategoryIconError(null);
                  }}
                  placeholder="머리말 아이콘을 선택해 주세요"
                  hasError={Boolean(categoryIconError)}
                  errorId={categoryIconErrorId}
                  triggerRef={customCategoryIconTriggerRef}
                />
                {categoryIconError && (
                  <p
                    id={categoryIconErrorId}
                    role="alert"
                    className="text-[12px] font-medium text-[var(--red-500)]"
                  >
                    {categoryIconError}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {categoryError && (
          <p
            id={categoryErrorId}
            role="alert"
            className="text-[12px] font-medium text-[var(--red-500)]"
          >
            {categoryError}
          </p>
        )}
      </fieldset>

      {submitError && (
        <p
          role="alert"
          className="rounded-[10px] border border-[color-mix(in_oklch,var(--red-500)_35%,transparent)] bg-[color-mix(in_oklch,var(--red-500)_6%,var(--white))] px-3 py-2 text-[12px] font-medium text-[var(--red-500)]"
        >
          {submitError}
        </p>
      )}

      <div className="flex items-center justify-end gap-2 pt-1">
        <Button
          type="button"
          variant="secondary"
          disabled={isSubmitting || isDeletingOption}
          onClick={onCancel}
          className="h-10 rounded-[14px] px-4 text-[14px] font-semibold"
        >
          취소
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || isDeletingOption}
          className="h-10 rounded-[14px] px-4 text-[14px] font-bold text-white hover:opacity-92"
          style={{ backgroundColor: "var(--mylink-accent, var(--blue-500))" }}
        >
          <span className="relative inline-flex items-center justify-center">
            <span className={isSubmitting ? "invisible" : undefined}>저장</span>
            {isSubmitting && (
              <Loader2
                className="absolute size-4 animate-spin"
                aria-hidden="true"
              />
            )}
          </span>
        </Button>
      </div>
    </form>
  );
}
