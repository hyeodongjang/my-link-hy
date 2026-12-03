"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import { useForm, type FieldErrors } from "react-hook-form";
import { z } from "zod";
import { DynamicLucideIcon } from "@/components/DynamicLucideIcon";
import { LucideIconPicker } from "@/components/LucideIconPicker";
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
  addCategoryToFirestore,
  addIconOptionToFirestore,
  addLinkToFirestore,
  checkDuplicateLinkInStorage,
  deleteCategoryFromFirestore,
  deleteIconOptionFromFirestore,
  isDuplicateCategoryName,
  isDuplicateIconLabel,
  isValidHttpUrl,
  type CategoryOptionItem,
  type IconOptionItem,
  type StoredLinkItem,
} from "@/lib/mylinkStorage";

interface AddLinkDialogProps {
  userId: string;
  categories: CategoryOptionItem[];
  iconOptions: IconOptionItem[];
  links: StoredLinkItem[];
  onAdded?: (item: StoredLinkItem) => void;
}

const createAddLinkSchema = (userId: string) =>
  z
    .object({
      title: z.string(),
      href: z.string(),
      subtitle: z.string(),
    })
    .superRefine((values, ctx) => {
      const trimmedTitle = values.title.trim();
      const trimmedHref = values.href.trim();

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
    });

type AddLinkFormValues = z.infer<ReturnType<typeof createAddLinkSchema>>;

interface PendingDeleteCategory {
  category: CategoryOptionItem;
  linkCount: number;
}

export function AddLinkDialog({
  userId,
  categories,
  iconOptions,
  links,
  onAdded,
}: AddLinkDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Category state
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState("");
  const [customCategoryIcon, setCustomCategoryIcon] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categoryIconError, setCategoryIconError] = useState<string | null>(null);
  const [pendingDeleteCategory, setPendingDeleteCategory] =
    useState<PendingDeleteCategory | null>(null);

  // Link icon state
  const [selectedIconId, setSelectedIconId] = useState<string>("");
  const [isCustomIconMode, setIsCustomIconMode] = useState(false);
  const [customIconLabel, setCustomIconLabel] = useState("");
  const [customLinkIconName, setCustomLinkIconName] = useState<string | null>(null);
  const [iconLabelError, setIconLabelError] = useState<string | null>(null);
  const [linkIconError, setLinkIconError] = useState<string | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);
  const customCategoryInputRef = useRef<HTMLInputElement>(null);
  const customCategoryIconTriggerRef = useRef<HTMLButtonElement>(null);
  const customCategoryButtonRef = useRef<HTMLButtonElement>(null);
  const customIconLabelInputRef = useRef<HTMLInputElement>(null);
  const customLinkIconTriggerRef = useRef<HTMLButtonElement>(null);
  const customIconButtonRef = useRef<HTMLButtonElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  const linkTitleFieldId = useId();
  const linkTitleErrorId = useId();
  const urlFieldId = useId();
  const urlHelpId = useId();
  const subtitleFieldId = useId();
  const subtitleCountId = useId();
  const customCategoryFieldId = useId();
  const categoryErrorId = useId();
  const categoryIconErrorId = useId();
  const customIconLabelFieldId = useId();
  const iconLabelErrorId = useId();
  const linkIconErrorId = useId();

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
    },
  });

  const subtitleValue = watch("subtitle");

  // Keep selected category valid if options change externally
  useEffect(() => {
    if (!open) return;
    if (
      !isCreatingCategory &&
      selectedCategoryId &&
      !categories.some((cat) => cat.id === selectedCategoryId)
    ) {
      setSelectedCategoryId("");
    }
  }, [open, categories, isCreatingCategory, selectedCategoryId]);

  // Keep selected link icon valid if options change externally
  useEffect(() => {
    if (!open) return;
    if (
      !isCustomIconMode &&
      selectedIconId &&
      !iconOptions.some((opt) => opt.id === selectedIconId)
    ) {
      setSelectedIconId("");
    }
  }, [open, iconOptions, isCustomIconMode, selectedIconId]);

  const initializeDialogState = () => {
    reset();
    setSubmitError(null);
    setPendingDeleteCategory(null);

    setSelectedCategoryId("");
    setIsCreatingCategory(false);
    setCustomCategoryName("");
    setCustomCategoryIcon(null);
    setCategoryError(null);
    setCategoryIconError(null);

    setSelectedIconId("");
    setIsCustomIconMode(false);
    setCustomIconLabel("");
    setCustomLinkIconName(null);
    setIconLabelError(null);
    setLinkIconError(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      initializeDialogState();
    }
    setOpen(nextOpen);
  };

  const openDialog = () => {
    handleOpenChange(true);
  };

  const closeDialog = () => {
    if (isSubmitting || isDeleting) return;
    setOpen(false);
  };

  const validateCustomFields = (): boolean => {
    let isValid = true;
    let firstInvalidTarget: HTMLElement | null = null;

    if (isCreatingCategory) {
      const trimmedCat = customCategoryName.trim();
      if (!trimmedCat) {
        setCategoryError("새 카테고리 이름을 입력해 주세요.");
        firstInvalidTarget = firstInvalidTarget ?? customCategoryInputRef.current;
        isValid = false;
      } else if (trimmedCat.length > 20) {
        setCategoryError("카테고리 이름은 20자 이하로 입력해 주세요.");
        firstInvalidTarget = firstInvalidTarget ?? customCategoryInputRef.current;
        isValid = false;
      } else if (isDuplicateCategoryName(trimmedCat, categories)) {
        setCategoryError("이미 존재하는 카테고리 이름이에요.");
        firstInvalidTarget = firstInvalidTarget ?? customCategoryInputRef.current;
        isValid = false;
      } else {
        setCategoryError(null);
      }

      if (!customCategoryIcon) {
        setCategoryIconError("카테고리 머리말 아이콘을 선택해 주세요.");
        firstInvalidTarget =
          firstInvalidTarget ?? customCategoryIconTriggerRef.current;
        isValid = false;
      } else {
        setCategoryIconError(null);
      }
    } else if (!selectedCategoryId) {
      setCategoryError("카테고리를 선택하거나 새로 만들어 주세요.");
      firstInvalidTarget = firstInvalidTarget ?? customCategoryButtonRef.current;
      isValid = false;
    } else {
      setCategoryError(null);
      setCategoryIconError(null);
    }

    if (isCustomIconMode) {
      const trimmedIconLabel = customIconLabel.trim();
      if (!trimmedIconLabel) {
        setIconLabelError("새 아이콘 이름을 입력해 주세요.");
        firstInvalidTarget = firstInvalidTarget ?? customIconLabelInputRef.current;
        isValid = false;
      } else if (trimmedIconLabel.length > 10) {
        setIconLabelError("아이콘 이름은 10자 이하로 입력해 주세요.");
        firstInvalidTarget = firstInvalidTarget ?? customIconLabelInputRef.current;
        isValid = false;
      } else if (isDuplicateIconLabel(trimmedIconLabel, iconOptions)) {
        setIconLabelError("이미 존재하는 아이콘 이름이에요.");
        firstInvalidTarget = firstInvalidTarget ?? customIconLabelInputRef.current;
        isValid = false;
      } else {
        setIconLabelError(null);
      }

      if (!customLinkIconName) {
        setLinkIconError("링크 카드 아이콘을 선택해 주세요.");
        firstInvalidTarget =
          firstInvalidTarget ?? customLinkIconTriggerRef.current;
        isValid = false;
      } else {
        setLinkIconError(null);
      }
    } else {
      setIconLabelError(null);
      setLinkIconError(null);
    }

    if (firstInvalidTarget) {
      firstInvalidTarget.focus({ preventScroll: true });
      firstInvalidTarget.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    return isValid;
  };

  const onValidSubmit = async (values: AddLinkFormValues) => {
    if (isSubmitting) return;
    if (!validateCustomFields()) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      let targetCategoryId = selectedCategoryId;

      if (isCreatingCategory && customCategoryIcon) {
        const createdCategory = await addCategoryToFirestore(
          customCategoryName.trim(),
          customCategoryIcon,
        );
        targetCategoryId = createdCategory.id;
      }

      let iconType = "compass";
      let iconName: string | undefined;

      if (isCustomIconMode && customLinkIconName) {
        iconType = "lucide";
        iconName = customLinkIconName;
        await addIconOptionToFirestore(
          customLinkIconName,
          customIconLabel.trim(),
        );
      } else if (selectedIconId) {
        const chosenIcon = iconOptions.find((opt) => opt.id === selectedIconId);
        if (chosenIcon) {
          iconType = chosenIcon.iconType;
          iconName = chosenIcon.iconName;
        }
      }

      const created = await addLinkToFirestore(userId, {
        title: values.title.trim(),
        href: values.href.trim(),
        subtitle: values.subtitle,
        category: targetCategoryId,
        iconType,
        iconName,
        external: true,
      });

      setOpen(false);
      onAdded?.(created);
    } catch (error) {
      console.error("[MyLink] Failed to add link to Firestore:", error);
      setSubmitError(
        "링크를 Firestore에 저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const onInvalidSubmit = (fieldErrors: FieldErrors<AddLinkFormValues>) => {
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

  const handleClickSubmit = () => {
    void rhfHandleSubmit(onValidSubmit, onInvalidSubmit)();
  };

  const performDeleteCategory = async (
    category: CategoryOptionItem,
    deleteLinks: boolean,
  ) => {
    if (isDeleting) return;
    setIsDeleting(true);
    setSubmitError(null);
    try {
      await deleteCategoryFromFirestore(category.id, category.isDefault, deleteLinks);
      setPendingDeleteCategory(null);
      if (selectedCategoryId === category.id) {
        setSelectedCategoryId("");
      }
    } catch (error) {
      console.error("[MyLink] Failed to delete category:", error);
      setSubmitError("카테고리를 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRequestDeleteCategory = (
    e: MouseEvent<HTMLButtonElement>,
    category: CategoryOptionItem,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDeleting || isSubmitting) return;

    const belongingCount = links.filter((l) => l.category === category.id).length;
    if (belongingCount > 0) {
      setPendingDeleteCategory({ category, linkCount: belongingCount });
      return;
    }

    void performDeleteCategory(category, false);
  };

  const handleDeleteIconOption = async (
    e: MouseEvent<HTMLButtonElement>,
    option: IconOptionItem,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDeleting || isSubmitting) return;

    setIsDeleting(true);
    setSubmitError(null);
    try {
      await deleteIconOptionFromFirestore(option.id, option.isDefault);
      if (selectedIconId === option.id) {
        setSelectedIconId("");
      }
    } catch (error) {
      console.error("[MyLink] Failed to delete icon option:", error);
      setSubmitError("아이콘 옵션을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsDeleting(false);
    }
  };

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

  const handleFormKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;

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
        <DialogContent
          initialFocus={titleInputRef}
          className="max-h-[90dvh] overflow-y-auto"
        >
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
            <fieldset className="flex flex-col gap-2">
              <legend className="text-[13px] font-semibold text-[var(--grey-800)]">
                카테고리 <span className="text-[var(--red-500)]" aria-hidden="true">*</span>
              </legend>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const isSelected =
                    !isCreatingCategory && selectedCategoryId === cat.id;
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
                        className={`flex h-9 items-center gap-1.5 rounded-[12px] border px-3 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mylink-accent)] ${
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
                        disabled={isDeleting || isSubmitting}
                        className="pointer-events-none absolute -top-1.5 -right-1.5 flex size-[18px] items-center justify-center rounded-full border border-[var(--grey-200)] bg-[var(--white)] text-[var(--grey-600)] opacity-0 shadow-[var(--shadow-1)] transition-all duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 hover:border-transparent hover:bg-[var(--red-500)] hover:text-white focus-visible:pointer-events-auto focus-visible:opacity-100"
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
                      setSelectedCategoryId("");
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
                  className={`flex h-9 items-center gap-1 rounded-[12px] border px-3 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mylink-accent)] ${
                    isCreatingCategory
                      ? "border-[var(--mylink-accent)] text-[var(--mylink-accent)]"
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
                  className="mt-1 rounded-[14px] border border-[color-mix(in_oklch,var(--red-500)_35%,transparent)] bg-[color-mix(in_oklch,var(--red-500)_6%,var(--white))] p-3"
                >
                  <div className="flex items-start gap-2">
                    <Trash2
                      className="mt-0.5 size-4 shrink-0 text-[var(--red-500)]"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[var(--grey-900)]">
                        &apos;{pendingDeleteCategory.category.name}&apos; 카테고리에{" "}
                        {pendingDeleteCategory.linkCount}개의 링크가 있어요
                      </p>
                      <p className="mt-0.5 text-[12px] leading-[1.45] text-[var(--grey-600)]">
                        카테고리를 삭제하면 등록된 링크도 함께 모두 삭제됩니다.
                      </p>
                      <div className="mt-2.5 flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isDeleting}
                          onClick={() => setPendingDeleteCategory(null)}
                          className="h-8 rounded-[10px] border-[var(--grey-200)] bg-[var(--white)] px-3 text-[12px] font-semibold text-[var(--grey-700)]"
                        >
                          취소
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={isDeleting}
                          onClick={() =>
                            void performDeleteCategory(
                              pendingDeleteCategory.category,
                              true,
                            )
                          }
                          className="h-8 rounded-[10px] bg-[var(--red-500)] px-3 text-[12px] font-semibold text-white hover:opacity-90"
                        >
                          {isDeleting ? "삭제 중..." : "모두 삭제"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {isCreatingCategory && (
                <div className="mt-1 flex flex-col gap-3 rounded-[14px] border border-[var(--grey-200)] bg-[var(--grey-50)] p-3">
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
                      }}
                      placeholder="예: 사이드 프로젝트, 포트폴리오"
                      aria-invalid={Boolean(categoryError)}
                      aria-describedby={categoryError ? categoryErrorId : undefined}
                      className={`h-9 rounded-[10px] bg-[var(--white)] px-3 text-[13px] text-[var(--grey-900)] ${
                        categoryError
                          ? "border-[var(--red-500)]"
                          : "border-[var(--grey-200)]"
                      }`}
                    />
                  </div>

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

            {/* Link Card Icon */}
            <fieldset className="flex flex-col gap-2">
              <legend className="text-[13px] font-semibold text-[var(--grey-800)]">
                아이콘
              </legend>

              <div className="flex flex-wrap gap-2">
                {iconOptions.map((opt) => {
                  const isSelected = !isCustomIconMode && selectedIconId === opt.id;
                  return (
                    <div key={opt.id} className="group relative">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustomIconMode(false);
                          setSelectedIconId(opt.id);
                          setIconLabelError(null);
                          setLinkIconError(null);
                        }}
                        aria-pressed={isSelected}
                        className={`flex h-9 items-center gap-1.5 rounded-[12px] border px-3 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mylink-accent)] ${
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
                        <DynamicLucideIcon
                          name={opt.iconName}
                          iconType={opt.iconType}
                          className="size-3.5 shrink-0"
                          strokeWidth={1.9}
                        />
                        <span>{opt.label}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => void handleDeleteIconOption(e, opt)}
                        aria-label={`${opt.label} 아이콘 삭제`}
                        title={`${opt.label} 삭제`}
                        disabled={isDeleting || isSubmitting}
                        className="pointer-events-none absolute -top-1.5 -right-1.5 flex size-[18px] items-center justify-center rounded-full border border-[var(--grey-200)] bg-[var(--white)] text-[var(--grey-600)] opacity-0 shadow-[var(--shadow-1)] transition-all duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 hover:border-transparent hover:bg-[var(--red-500)] hover:text-white focus-visible:pointer-events-auto focus-visible:opacity-100"
                      >
                        <X className="size-2.5" strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}

                <button
                  ref={customIconButtonRef}
                  type="button"
                  onClick={() => {
                    if (isCustomIconMode) {
                      setIsCustomIconMode(false);
                      setSelectedIconId("");
                      setCustomIconLabel("");
                      setCustomLinkIconName(null);
                      setIconLabelError(null);
                      setLinkIconError(null);
                      return;
                    }
                    setIsCustomIconMode(true);
                    setIconLabelError(null);
                    window.setTimeout(() => {
                      customIconLabelInputRef.current?.focus({ preventScroll: true });
                    }, 0);
                  }}
                  aria-pressed={isCustomIconMode}
                  className={`flex h-9 items-center gap-1 rounded-[12px] border px-3 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mylink-accent)] ${
                    isCustomIconMode
                      ? "border-[var(--mylink-accent)] text-[var(--mylink-accent)]"
                      : "border-dashed border-[var(--grey-300)] bg-[var(--white)] text-[var(--grey-700)] hover:bg-[var(--grey-50)]"
                  }`}
                  style={
                    isCustomIconMode
                      ? { backgroundColor: "var(--mylink-accent-weak, var(--blue-50))" }
                      : undefined
                  }
                >
                  <Plus className="size-3.5" strokeWidth={2.1} aria-hidden="true" />
                  <span>직접 입력</span>
                </button>
              </div>

              {isCustomIconMode && (
                <div className="mt-1 flex flex-col gap-3 rounded-[14px] border border-[var(--grey-200)] bg-[var(--grey-50)] p-3">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={customIconLabelFieldId}
                      className="text-[12px] font-semibold text-[var(--grey-800)]"
                    >
                      새 아이콘 이름{" "}
                      <span className="text-[var(--red-500)]" aria-hidden="true">*</span>
                    </label>
                    <Input
                      ref={customIconLabelInputRef}
                      id={customIconLabelFieldId}
                      type="text"
                      maxLength={10}
                      value={customIconLabel}
                      onChange={(e) => {
                        setCustomIconLabel(e.target.value);
                        if (iconLabelError) setIconLabelError(null);
                      }}
                      placeholder="예: 블로그, 포트폴리오"
                      aria-invalid={Boolean(iconLabelError)}
                      aria-describedby={iconLabelError ? iconLabelErrorId : undefined}
                      className={`h-9 rounded-[10px] bg-[var(--white)] px-3 text-[13px] text-[var(--grey-900)] ${
                        iconLabelError
                          ? "border-[var(--red-500)]"
                          : "border-[var(--grey-200)]"
                      }`}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-semibold text-[var(--grey-800)]">
                      아이콘 선택{" "}
                      <span className="text-[var(--red-500)]" aria-hidden="true">*</span>
                    </span>
                    <LucideIconPicker
                      value={customLinkIconName}
                      onChange={(iconName) => {
                        setCustomLinkIconName(iconName);
                        setLinkIconError(null);
                      }}
                      placeholder="아이콘을 선택해 주세요"
                      hasError={Boolean(linkIconError)}
                      errorId={linkIconErrorId}
                      triggerRef={customLinkIconTriggerRef}
                    />
                    {linkIconError && (
                      <p
                        id={linkIconErrorId}
                        role="alert"
                        className="text-[12px] font-medium text-[var(--red-500)]"
                      >
                        {linkIconError}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {iconLabelError && (
                <p
                  id={iconLabelErrorId}
                  role="alert"
                  className="text-[12px] font-medium text-[var(--red-500)]"
                >
                  {iconLabelError}
                </p>
              )}
            </fieldset>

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
                disabled={isSubmitting || isDeleting}
                onClick={closeDialog}
                className="h-11 rounded-[14px] px-4 text-[14px] font-semibold"
              >
                취소
              </Button>
              <Button
                ref={submitButtonRef}
                type="button"
                disabled={isSubmitting || isDeleting}
                onClick={handleClickSubmit}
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
