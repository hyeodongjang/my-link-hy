"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import NextImage from "next/image";
import { Camera, Loader2, Pencil, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { SocialIcon } from "@/components/SocialIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  isSafeAvatarUrl,
  isSafeHref,
  saveProfileOptimistically,
  saveSocialLinkOptimistically,
  type ProfileData,
  type SocialLinkItem,
} from "@/lib/mylinkStorage";
import {
  PROFILE_BIO_MAX_LENGTH,
  PROFILE_NICKNAME_MAX_LENGTH,
  validateSocialLinkUrl,
} from "@/lib/profileFormValidation";

interface ProfileHeaderProps {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  canEdit?: boolean;
  onProfileSaved?: (updated: ProfileData) => void;
  onSocialClick?: (social: SocialLinkItem) => void;
}

type EditableField = "avatar" | "nickname" | "bio" | "social";

const MAX_AVATAR_DIMENSION = 256;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const BIO_MAX_HEIGHT_PX = 180;

function resizeImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const scale = Math.min(
          1,
          MAX_AVATAR_DIMENSION / Math.max(img.width, img.height),
        );
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("이미지를 처리할 수 없어요."));
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      } catch {
        reject(new Error("이미지를 변환하는 중 오류가 발생했어요."));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("이미지 파일을 불러올 수 없어요."));
    };

    img.src = objectUrl;
  });
}

function adjustTextareaHeight(
  textarea: HTMLTextAreaElement | null,
  maxHeightPx?: number,
) {
  if (!textarea) return;
  textarea.style.height = "auto";
  const nextHeight =
    typeof maxHeightPx === "number"
      ? Math.min(textarea.scrollHeight, maxHeightPx)
      : textarea.scrollHeight;
  textarea.style.height = `${nextHeight}px`;
}

export function ProfileHeader({
  profile,
  socialLinks,
  canEdit = false,
  onProfileSaved,
  onSocialClick,
}: ProfileHeaderProps) {
  const [editingField, setEditingField] = useState<EditableField | null>(null);
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);
  const [initialValue, setInitialValue] = useState("");
  const [draftValue, setDraftValue] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

  const avatarButtonRef = useRef<HTMLButtonElement>(null);
  const avatarPopoverRef = useRef<HTMLFormElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const uploadButtonRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nicknameTextareaRef = useRef<HTMLTextAreaElement>(null);
  const bioTextareaRef = useRef<HTMLTextAreaElement>(null);
  const socialNavRef = useRef<HTMLElement>(null);
  const socialEditorRef = useRef<HTMLFormElement>(null);
  const socialInputRef = useRef<HTMLInputElement>(null);

  const avatarSrc =
    profile.avatarUrl && profile.avatarUrl !== failedAvatarUrl
      ? profile.avatarUrl
      : null;

  useEffect(() => {
    if (editingField === "nickname") {
      const el = nicknameTextareaRef.current;
      if (!el) return;
      const end = el.value.length;
      el.focus();
      el.setSelectionRange(end, end);
      return;
    }

    if (editingField === "bio") {
      const el = bioTextareaRef.current;
      if (!el) return;
      const end = el.value.length;
      el.focus();
      el.setSelectionRange(end, end);
      return;
    }

    if (editingField === "social") {
      const el = socialInputRef.current;
      if (!el) return;
      const end = el.value.length;
      el.focus();
      el.setSelectionRange(end, end);
    }
  }, [editingField, editingSocialId]);

  useEffect(() => {
    if (editingField === "nickname") {
      adjustTextareaHeight(nicknameTextareaRef.current);
    } else if (editingField === "bio") {
      adjustTextareaHeight(bioTextareaRef.current, BIO_MAX_HEIGHT_PX);
    }
  }, [editingField, draftValue]);

  useEffect(() => {
    if (editingField !== "avatar") return;

    const focusTimer = window.setTimeout(() => {
      uploadButtonRef.current?.focus();
    }, 0);

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        avatarPopoverRef.current?.contains(target) ||
        avatarButtonRef.current?.contains(target)
      ) {
        return;
      }
      if (!isProcessingImage) {
        setEditingField(null);
        setFieldError(null);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !isProcessingImage) {
        event.preventDefault();
        setEditingField(null);
        setFieldError(null);
        avatarButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [editingField, isProcessingImage]);

  const closeEditing = () => {
    setEditingField(null);
    setEditingSocialId(null);
    setInitialValue("");
    setDraftValue("");
    setFieldError(null);
  };

  const commitSocialLink = (options?: { closeAfter?: boolean }): boolean => {
    if (!editingSocialId) {
      if (options?.closeAfter !== false) {
        closeEditing();
      }
      return true;
    }

    const validationError = validateSocialLinkUrl(draftValue);
    if (validationError) {
      setFieldError(validationError);
      return false;
    }

    const normalizedNext = draftValue.trim();
    const normalizedInitial = initialValue.trim();

    if (normalizedNext === normalizedInitial) {
      if (options?.closeAfter !== false) {
        closeEditing();
      }
      return true;
    }

    try {
      const { persistence } = saveSocialLinkOptimistically(
        profile.userId,
        editingSocialId,
        normalizedNext,
      );
      if (options?.closeAfter !== false) {
        closeEditing();
      } else {
        setInitialValue(normalizedNext);
        setDraftValue(normalizedNext);
        setFieldError(null);
      }
      onProfileSaved?.(profile);
      void persistence.catch((error) => {
        console.error("[MyLink] Failed to persist social link update:", error);
        toast.error("소셜 링크를 저장하지 못했어요. 원래 내용으로 되돌렸어요.");
      });
      return true;
    } catch (error) {
      console.error("[MyLink] Failed to apply optimistic social link update:", error);
      setFieldError(
        error instanceof Error
          ? error.message
          : "저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
      );
      return false;
    }
  };

  useEffect(() => {
    if (editingField !== "social" || !editingSocialId) return;

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        socialEditorRef.current?.contains(target) ||
        socialNavRef.current?.contains(target)
      ) {
        return;
      }

      const savedOrValid = commitSocialLink({ closeAfter: true });
      if (!savedOrValid) {
        event.preventDefault();
        event.stopPropagation();
        socialInputRef.current?.focus();
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeEditing();
      }
    };

    document.addEventListener("click", handleDocumentClick, true);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      document.removeEventListener("keydown", handleKeyDown);
    };
  });

  const openAvatarPopover = () => {
    if (!canEdit || isProcessingImage) return;
    if (editingField === "avatar") {
      closeEditing();
      return;
    }

    setEditingSocialId(null);
    setFieldError(null);
    setInitialValue(profile.avatarUrl ?? "");
    setDraftValue(profile.avatarUrl ?? "");
    setEditingField("avatar");
  };

  const startInlineTextEditing = (field: "nickname" | "bio") => {
    if (!canEdit || isProcessingImage) return;
    const currentText = field === "nickname" ? profile.nickname : profile.bio;
    setEditingSocialId(null);
    setFieldError(null);
    setInitialValue(currentText);
    setDraftValue(currentText);
    setEditingField(field);
  };

  const handleSocialIconClick = (social: SocialLinkItem) => {
    if (!canEdit || isProcessingImage) return;

    if (editingField === "social" && editingSocialId === social.id) {
      closeEditing();
      return;
    }

    if (editingField === "social" && editingSocialId && editingSocialId !== social.id) {
      const canSwitch = commitSocialLink({ closeAfter: false });
      if (!canSwitch) {
        socialInputRef.current?.focus();
        return;
      }
    }

    const currentUrl = social.url.trim();
    setFieldError(null);
    setInitialValue(currentUrl);
    setDraftValue(currentUrl);
    setEditingSocialId(social.id);
    setEditingField("social");
  };

  const submitSocialUrl = () => {
    if (isProcessingImage) return;
    const savedOrValid = commitSocialLink({ closeAfter: true });
    if (!savedOrValid) {
      socialInputRef.current?.focus();
    }
  };

  const handleSaveSocialUrl = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitSocialUrl();
  };

  const handleSocialInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeEditing();
    }
  };

  const applyOptimisticPatch = (patch: Partial<ProfileData>) => {
    try {
      const { optimisticProfile, persistence } = saveProfileOptimistically(
        profile.userId,
        patch,
      );
      closeEditing();
      onProfileSaved?.(optimisticProfile);
      void persistence.catch((error) => {
        console.error("[MyLink] Failed to persist profile update:", error);
        toast.error("프로필을 저장하지 못했어요. 원래 내용으로 되돌렸어요.");
      });
    } catch (error) {
      console.error("[MyLink] Failed to apply optimistic profile update:", error);
      setFieldError(
        error instanceof Error
          ? error.message
          : "저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
      );
    }
  };

  const handleAvatarFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || isProcessingImage) return;

    if (!file.type.startsWith("image/")) {
      setFieldError("이미지 파일만 업로드할 수 있어요.");
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setFieldError("5MB 이하의 이미지 파일을 선택해 주세요.");
      return;
    }

    setIsProcessingImage(true);
    setFieldError(null);
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      setFailedAvatarUrl(null);
      applyOptimisticPatch({ avatarUrl: dataUrl });
    } catch (error) {
      setFieldError(
        error instanceof Error
          ? error.message
          : "이미지를 불러오지 못했어요.",
      );
    } finally {
      setIsProcessingImage(false);
    }
  };

  const submitAvatarUrl = () => {
    if (isProcessingImage) return;

    const trimmed = draftValue.trim();
    const nextAvatarUrl = trimmed || undefined;
    const currentAvatarUrl = profile.avatarUrl?.trim() || undefined;

    if (nextAvatarUrl && !isSafeAvatarUrl(nextAvatarUrl)) {
      setFieldError("http://, https:// 주소 또는 이미지 파일을 사용해 주세요.");
      avatarInputRef.current?.focus();
      return;
    }

    if (nextAvatarUrl === currentAvatarUrl) {
      closeEditing();
      return;
    }

    setFailedAvatarUrl(null);
    applyOptimisticPatch({ avatarUrl: nextAvatarUrl });
  };

  const handleSaveAvatarUrl = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitAvatarUrl();
  };

  const commitNickname = () => {
    const trimmed = draftValue.trim();
    if (!trimmed) {
      setFieldError("닉네임을 입력해 주세요.");
      return;
    }
    if (trimmed.length > PROFILE_NICKNAME_MAX_LENGTH) {
      setFieldError(
        `닉네임은 ${PROFILE_NICKNAME_MAX_LENGTH}자 이하로 입력해 주세요.`,
      );
      return;
    }

    if (trimmed === initialValue.trim()) {
      closeEditing();
      return;
    }

    applyOptimisticPatch({ nickname: trimmed });
  };

  const commitBio = () => {
    const normalized = draftValue.trim();
    if (normalized.length > PROFILE_BIO_MAX_LENGTH) {
      setFieldError(
        `한 줄 소개는 ${PROFILE_BIO_MAX_LENGTH}자 이하로 입력해 주세요.`,
      );
      return;
    }

    if (normalized === initialValue.trim()) {
      closeEditing();
      return;
    }

    applyOptimisticPatch({ bio: normalized });
  };

  const handleNicknameChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = event.target.value
      .replace(/[\r\n]+/g, " ")
      .slice(0, PROFILE_NICKNAME_MAX_LENGTH);
    if (event.target.value !== nextValue) {
      event.target.value = nextValue;
    }
    setDraftValue(nextValue);
    if (!nextValue.trim()) {
      setFieldError("닉네임을 입력해 주세요.");
    } else {
      setFieldError(null);
    }
  };

  const handleNicknameKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Enter") {
      event.preventDefault();
      void commitNickname();
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeEditing();
    }
  };

  const handleBioChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = event.target.value.slice(0, PROFILE_BIO_MAX_LENGTH);
    if (event.target.value !== nextValue) {
      event.target.value = nextValue;
    }
    setDraftValue(nextValue);
    setFieldError(null);
  };

  const handleBioKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void commitBio();
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeEditing();
    }
  };

  const handleUndoDraft = () => {
    if (draftValue === initialValue) return;
    setDraftValue(initialValue);
    if (editingField === "nickname") {
      setFieldError(initialValue.trim() ? null : "닉네임을 입력해 주세요.");
    } else {
      setFieldError(null);
    }
  };

  const avatarElement = avatarSrc ? (
    <div className="size-[88px] overflow-hidden rounded-full border border-[var(--grey-200)] bg-[var(--grey-100)] md:size-[96px]">
      <NextImage
        src={avatarSrc}
        alt={`${profile.nickname} 프로필 사진`}
        width={96}
        height={96}
        unoptimized
        referrerPolicy="no-referrer"
        onError={() => setFailedAvatarUrl(avatarSrc)}
        className="size-full object-cover"
      />
    </div>
  ) : (
    <div
      className="flex size-[88px] items-center justify-center rounded-full text-[26px] font-bold tracking-[-0.02em] text-[var(--mylink-accent)] md:size-[96px]"
      style={{ backgroundColor: "var(--mylink-accent-weak)" }}
      aria-hidden="true"
    >
      {profile.avatarInitials}
    </div>
  );

  const isUndoDisabled = draftValue === initialValue;

  return (
    <div className="flex flex-col items-center text-center">
      {/* 1. 프로필 사진 */}
      {canEdit ? (
        <div className="relative inline-flex flex-col items-center">
          <button
            ref={avatarButtonRef}
            type="button"
            onClick={openAvatarPopover}
            aria-label="프로필 사진 수정"
            aria-expanded={editingField === "avatar"}
            title="클릭하여 프로필 사진 수정"
            className="group relative cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            {avatarElement}
            <span
              aria-hidden="true"
              className={`absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white transition-opacity duration-[120ms] ${
                editingField === "avatar"
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
              }`}
            >
              <Camera className="size-5" strokeWidth={2} />
            </span>
          </button>

          {/* 프로필 사진 바로 아래 플로팅 팝오버 */}
          {editingField === "avatar" && (
            <form
              ref={avatarPopoverRef}
              onSubmit={handleSaveAvatarUrl}
              noValidate
              aria-label="프로필 사진 수정"
              className="absolute top-full left-1/2 z-20 mt-2 w-[min(300px,calc(100vw-64px))] -translate-x-1/2 rounded-[18px] border border-[var(--grey-200)] bg-[var(--white)] p-3.5 text-left shadow-[var(--shadow-3)]"
            >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleAvatarFileChange}
            className="sr-only"
            aria-label="프로필 사진 파일 선택"
          />

          <Button
            ref={uploadButtonRef}
            type="button"
            variant="outline"
            size="sm"
            disabled={isProcessingImage}
            onClick={() => fileInputRef.current?.click()}
            className="h-9 w-full justify-center gap-1.5 rounded-[12px] border-[var(--grey-200)] bg-[var(--grey-50)] px-3 text-[13px] font-semibold text-[var(--grey-800)] hover:bg-[var(--grey-100)]"
          >
            {isProcessingImage ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="size-3.5" strokeWidth={2} aria-hidden="true" />
            )}
            <span>{isProcessingImage ? "업로드 중..." : "사진 업로드"}</span>
          </Button>

          <div className="mt-2.5 flex items-center gap-1.5">
            <Input
              ref={avatarInputRef}
              type="url"
              value={draftValue.startsWith("data:image/") ? "" : draftValue}
              onChange={(e) => {
                setFieldError(null);
                setDraftValue(e.target.value);
              }}
              disabled={isProcessingImage}
              aria-invalid={Boolean(fieldError)}
              placeholder={
                draftValue.startsWith("data:image/")
                  ? "새 이미지 URL 입력"
                  : "이미지 URL 입력 (https://...)"
              }
              aria-label="프로필 사진 URL 입력"
              className="h-9 flex-1 rounded-[10px] border-[var(--grey-200)] bg-[var(--grey-50)] px-3 text-left text-[12px]"
            />
            <Button
              type="button"
              size="sm"
              disabled={isProcessingImage}
              onClick={submitAvatarUrl}
              className="h-9 shrink-0 rounded-[10px] border-transparent px-3 text-[12px] font-semibold text-white hover:opacity-95"
              style={{ backgroundColor: "var(--mylink-accent)" }}
            >
              저장
            </Button>
          </div>

          {fieldError && (
            <p
              role="alert"
              className="mt-1.5 text-[12px] font-medium text-[var(--red-500)]"
            >
              {fieldError}
            </p>
          )}
            </form>
          )}
        </div>
      ) : (
        avatarElement
      )}

      {/* 2. 닉네임 (제자리 인라인 수정) */}
      {canEdit && editingField === "nickname" ? (
        <div className="mt-4 flex w-full flex-col items-center">
          <div className="flex w-[min(280px,calc(100vw-112px))] flex-col items-end">
            <div className="relative w-full">
              <textarea
                ref={nicknameTextareaRef}
                rows={1}
                autoFocus
                value={draftValue}
                maxLength={PROFILE_NICKNAME_MAX_LENGTH}
                onChange={handleNicknameChange}
                onKeyDown={handleNicknameKeyDown}
                onBlur={() => void commitNickname()}
                aria-label="닉네임 수정"
                aria-invalid={Boolean(fieldError)}
                placeholder="닉네임을 입력해 주세요"
                className={`block min-h-[38px] w-full resize-none overflow-hidden break-keep break-words rounded-[12px] border bg-[var(--grey-50)] px-3.5 py-[7px] text-left text-[15px] font-semibold leading-[1.5] tracking-[-0.01em] text-[var(--grey-900)] transition-[color,box-shadow,background-color] outline-none placeholder:text-[15px] placeholder:font-medium placeholder:leading-[1.5] placeholder:text-[var(--grey-400)] disabled:opacity-50 ${
                  fieldError
                    ? "border-[var(--red-500)] focus-visible:border-[var(--red-500)] focus-visible:ring-3 focus-visible:ring-[color-mix(in_oklch,var(--red-500)_20%,transparent)]"
                    : "border-[var(--grey-200)] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                }`}
              />
              <button
                type="button"
                disabled={isUndoDisabled}
                onMouseDown={(e) => e.preventDefault()}
                onPointerDown={(e) => e.preventDefault()}
                onClick={handleUndoDraft}
                aria-label="원래 닉네임으로 되돌리기"
                title="원래 내용으로 되돌리기"
                className="absolute top-1.5 left-full ml-1.5 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--mylink-accent)] transition-colors hover:bg-[var(--mylink-accent-weak)] hover:text-[var(--mylink-accent)] disabled:cursor-not-allowed disabled:text-[var(--grey-300)] disabled:hover:bg-transparent"
              >
                <RotateCcw className="size-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-1 flex w-full items-center justify-between gap-2 px-1">
              {fieldError ? (
                <p
                  role="alert"
                  className="text-left text-[11px] font-medium text-[var(--red-500)]"
                >
                  {fieldError}
                </p>
              ) : (
                <span aria-hidden="true" />
              )}
              <span className="shrink-0 text-[11px] font-medium tabular-nums text-[var(--grey-500)]">
                {draftValue.length} / {PROFILE_NICKNAME_MAX_LENGTH}
              </span>
            </div>
          </div>
        </div>
      ) : canEdit ? (
        <button
          type="button"
          onClick={() => startInlineTextEditing("nickname")}
          aria-label="닉네임 수정"
          title="클릭하여 닉네임 수정"
          className="group relative mt-4 inline-flex max-w-[min(320px,calc(100vw-80px))] cursor-pointer items-center justify-center rounded-[10px] px-3 py-0.5 transition-colors duration-[120ms] hover:bg-[var(--grey-100)] focus-visible:bg-[var(--grey-100)] focus-visible:outline-none"
        >
          <h1 className="w-full break-keep break-words text-[24px] font-bold leading-[1.3] tracking-[-0.02em] text-[var(--grey-900)]">
            {profile.nickname}
          </h1>
          <Pencil
            className="pointer-events-none absolute top-1/2 left-full ml-1.5 size-3.5 -translate-y-1/2 text-[var(--grey-400)] opacity-0 transition-opacity duration-[120ms] group-hover:opacity-100 group-focus-visible:opacity-100"
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
      ) : (
        <h1 className="mt-4 max-w-[min(320px,calc(100vw-80px))] break-keep break-words text-[24px] font-bold leading-[1.3] tracking-[-0.02em] text-[var(--grey-900)]">
          {profile.nickname}
        </h1>
      )}

      <Badge variant="default" size="lg" className="mt-1.5">
        @{profile.displayName}
      </Badge>

      {/* 3. 한 줄 소개 (제자리 인라인 수정) */}
      {canEdit && editingField === "bio" ? (
        <div className="mt-2.5 flex w-full flex-col items-center">
          <div className="flex w-[min(340px,calc(100vw-112px))] flex-col items-end">
            <div className="relative w-full">
              <textarea
                ref={bioTextareaRef}
                rows={1}
                autoFocus
                value={draftValue}
                maxLength={PROFILE_BIO_MAX_LENGTH}
                onChange={handleBioChange}
                onKeyDown={handleBioKeyDown}
                onBlur={() => void commitBio()}
                aria-label="한 줄 소개 수정"
                placeholder="한 줄 소개를 입력해 보세요"
                className="block max-h-[180px] min-h-[40px] w-full resize-none overflow-y-auto break-keep break-words rounded-[12px] border border-[var(--grey-200)] bg-[var(--grey-50)] px-3.5 py-2 text-left text-[14px] font-normal leading-[1.5] tracking-[-0.005em] text-[var(--grey-900)] transition-[color,box-shadow,background-color] outline-none [scrollbar-width:thin] [scrollbar-color:var(--grey-300)_transparent] placeholder:text-[var(--grey-500)] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-50 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--grey-300)] hover:[&::-webkit-scrollbar-thumb]:bg-[var(--grey-400)] [&::-webkit-scrollbar-track]:bg-transparent"
              />
              <button
                type="button"
                disabled={isUndoDisabled}
                onMouseDown={(e) => e.preventDefault()}
                onPointerDown={(e) => e.preventDefault()}
                onClick={handleUndoDraft}
                aria-label="원래 한 줄 소개로 되돌리기"
                title="원래 내용으로 되돌리기"
                className="absolute top-1.5 left-full ml-1.5 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--mylink-accent)] transition-colors hover:bg-[var(--mylink-accent-weak)] hover:text-[var(--mylink-accent)] disabled:cursor-not-allowed disabled:text-[var(--grey-300)] disabled:hover:bg-transparent"
              >
                <RotateCcw className="size-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-1 flex w-full items-center justify-between gap-2 px-1">
              {fieldError ? (
                <p
                  role="alert"
                  className="text-left text-[11px] font-medium text-[var(--red-500)]"
                >
                  {fieldError}
                </p>
              ) : (
                <span aria-hidden="true" />
              )}
              <span className="shrink-0 text-[11px] font-medium tabular-nums text-[var(--grey-500)]">
                {draftValue.length} / {PROFILE_BIO_MAX_LENGTH}
              </span>
            </div>
          </div>
        </div>
      ) : canEdit ? (
        <button
          type="button"
          onClick={() => startInlineTextEditing("bio")}
          aria-label="한 줄 소개 수정"
          title="클릭하여 한 줄 소개 수정"
          className="group relative mt-2.5 inline-flex max-w-[380px] cursor-pointer items-center justify-center rounded-[10px] px-3 py-1 text-center text-[15px] leading-[1.5] text-[var(--grey-600)] transition-colors duration-[120ms] hover:bg-[var(--grey-100)] hover:text-[var(--grey-900)] focus-visible:bg-[var(--grey-100)] focus-visible:outline-none"
        >
          <span
            className={`break-keep break-words whitespace-pre-line ${
              profile.bio.trim() ? "" : "text-[var(--grey-400)]"
            }`}
          >
            {profile.bio.trim() ? profile.bio : "한 줄 소개를 입력해 보세요"}
          </span>
          <Pencil
            className="pointer-events-none absolute top-1/2 left-full ml-1.5 size-3.5 -translate-y-1/2 text-[var(--grey-400)] opacity-0 transition-opacity duration-[120ms] group-hover:opacity-100 group-focus-visible:opacity-100"
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
      ) : profile.bio.trim() ? (
        <p className="mt-2.5 max-w-[380px] break-keep break-words whitespace-pre-line text-[15px] leading-[1.5] text-[var(--grey-600)]">
          {profile.bio}
        </p>
      ) : null}

      {(() => {
        const editingSocial =
          canEdit && editingField === "social" && editingSocialId
            ? socialLinks.find((item) => item.id === editingSocialId) ?? null
            : null;
        const displayedSocialLinks = canEdit
          ? socialLinks
          : socialLinks.filter((social) => social.isActive && isSafeHref(social.url));

        if (displayedSocialLinks.length === 0) {
          return null;
        }

        return (
          <div className="relative mt-5 flex w-full flex-col items-center">
            <nav ref={socialNavRef} aria-label="소셜 미디어 링크">
              <ul className="flex flex-wrap items-center justify-center gap-2.5 md:gap-3">
                {displayedSocialLinks.map((social) => {
                  const isConnected = social.isActive && isSafeHref(social.url);
                  const isSelected = editingSocial?.id === social.id;

                  if (!canEdit) {
                    return (
                      <li key={social.id}>
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onSocialClick?.(social)}
                          aria-label={`${social.label} 바로가기`}
                          title={social.label}
                          className="flex size-10 items-center justify-center rounded-full border border-[var(--grey-200)] bg-[var(--grey-50)] text-[var(--grey-700)] transition-colors duration-[120ms] hover:border-[var(--mylink-accent)] hover:bg-[var(--mylink-accent-weak)] hover:text-[var(--mylink-accent)]"
                        >
                          <SocialIcon platform={social.platform} />
                        </a>
                      </li>
                    );
                  }

                  return (
                    <li key={social.id}>
                      <button
                        type="button"
                        onClick={() => handleSocialIconClick(social)}
                        aria-label={`${social.label} URL 수정`}
                        aria-expanded={isSelected}
                        title={
                          isConnected
                            ? `${social.label} URL 수정`
                            : `${social.label} URL 연결하기 (현재 숨김)`
                        }
                        className={`flex size-10 cursor-pointer items-center justify-center rounded-full border transition-all duration-[120ms] outline-none focus-visible:ring-3 focus-visible:ring-ring/40 ${
                          isSelected
                            ? "border-[var(--mylink-accent)] bg-[var(--mylink-accent-weak)] text-[var(--mylink-accent)]"
                            : isConnected
                              ? "border-[var(--grey-200)] bg-[var(--grey-50)] text-[var(--grey-700)] hover:border-[var(--mylink-accent)] hover:bg-[var(--mylink-accent-weak)] hover:text-[var(--mylink-accent)]"
                              : "border-dashed border-[var(--grey-300)] bg-[var(--grey-50)]/60 text-[var(--grey-400)] opacity-55 hover:border-[var(--mylink-accent)] hover:bg-[var(--mylink-accent-weak)] hover:text-[var(--mylink-accent)] hover:opacity-90"
                        }`}
                      >
                        <SocialIcon platform={social.platform} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {editingSocial && (
              <form
                ref={socialEditorRef}
                onSubmit={handleSaveSocialUrl}
                noValidate
                aria-label={`${editingSocial.label} 연결 URL 수정`}
                className="absolute top-full left-1/2 z-20 mt-2 w-[min(300px,calc(100vw-64px))] -translate-x-1/2 rounded-[18px] border border-[var(--grey-200)] bg-[var(--white)] p-3.5 text-left shadow-[var(--shadow-3)]"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[var(--grey-800)]">
                    {editingSocial.label} 연결 URL
                  </span>
                  <span className="text-[11px] font-medium text-[var(--grey-500)]">
                    비워두면 숨겨져요
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Input
                    ref={socialInputRef}
                    type="url"
                    value={draftValue}
                    onChange={(e) => {
                      setFieldError(null);
                      setDraftValue(e.target.value);
                    }}
                    onKeyDown={handleSocialInputKeyDown}
                    aria-label={`${editingSocial.label} URL 입력`}
                    aria-invalid={Boolean(fieldError)}
                    placeholder="https://..."
                    className={`h-9 flex-1 rounded-[10px] bg-[var(--grey-50)] px-3 text-left text-[12px] ${
                      fieldError
                        ? "border-[var(--red-500)] focus-visible:border-[var(--red-500)] focus-visible:ring-3 focus-visible:ring-[color-mix(in_oklch,var(--red-500)_20%,transparent)]"
                        : "border-[var(--grey-200)]"
                    }`}
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={submitSocialUrl}
                    className="h-9 shrink-0 rounded-[10px] border-transparent px-3 text-[12px] font-semibold text-white hover:opacity-95"
                    style={{ backgroundColor: "var(--mylink-accent)" }}
                  >
                    저장
                  </Button>
                </div>

                {fieldError && (
                  <p
                    role="alert"
                    className="mt-1.5 text-[12px] font-medium text-[var(--red-500)]"
                  >
                    {fieldError}
                  </p>
                )}
              </form>
            )}
          </div>
        );
      })()}
    </div>
  );
}
