"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  BarChart3,
  ChevronDown,
  Compass,
  ExternalLink,
  Layers,
  Loader2,
  LogOut,
  Mail,
  Moon,
  MousePointerClick,
  Pencil,
  Search,
  Share2,
  Sun,
  Users,
} from "lucide-react";
import { DynamicLucideIcon } from "@/components/DynamicLucideIcon";
import { EmailModalTrigger } from "@/components/EmailModalTrigger";
import { LinkItemCard } from "@/components/LinkItemCard";
import { GoogleLogoIcon, LoginView } from "@/components/LoginView";
import { ProfileHeader } from "@/components/ProfileHeader";
import {
  applyThemeTokensToRoot,
  runSmoothThemeTransition,
} from "@/lib/themeTransition";

const AddLinkDialog = dynamic(
  () => import("@/components/AddLinkDialog").then((m) => m.AddLinkDialog),
  { ssr: false },
);
const DeleteLinkDialog = dynamic(
  () => import("@/components/DeleteLinkDialog").then((m) => m.DeleteLinkDialog),
  { ssr: false },
);
const NotFoundView = dynamic(
  () => import("@/components/NotFoundView").then((m) => m.NotFoundView),
  { ssr: false },
);
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  ACCENT_PRESETS,
  DEFAULT_DISPLAY_NAME,
  DEFAULT_PROFILE,
  clearAuthenticatedWorkspace,
  compareLinksByCreatedAtDesc,
  fetchPublicProfileByDisplayName,
  getActiveCategoryOptions,
  getMyLinkClientSnapshot,
  getMyLinkServerSnapshot,
  isSafeHref,
  subscribeFirestoreWorkspace,
  subscribeMyLinkStorage,
  syncAuthenticatedUserProfile,
  trackLinkClick,
  updateProfileInStorage,
  type AccentPreset,
  type LinkCategory,
  type PublicProfileBundle,
  type SocialLinkItem,
  type StoredLinkItem,
} from "@/lib/mylinkStorage";
import { useFirebaseAuth } from "@/lib/useFirebaseAuth";

interface LinkProfilePageProps {
  displayName?: string;
  publicBundle?: PublicProfileBundle | null;
  isPreview?: boolean;
  isPublicLoading?: boolean;
  needsClientPublicFetch?: boolean;
}

const emptySubscribe = () => () => {};

function normalizeUrlForMatch(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    const pathname = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.protocol.toLowerCase()}//${parsed.host.toLowerCase()}${pathname}${parsed.search}`;
  } catch {
    return rawUrl.trim().replace(/\/+$/, "").toLowerCase();
  }
}

const STACK_ITEMS = [
  {
    id: "frontend",
    label: "Frontend",
    metric: "UI / UX",
    title: "사용자 경험을 가장 먼저 생각해요",
    description:
      "시맨틱 마크업과 웹 접근성을 바탕으로 누구나 편하게 쓸 수 있는 인터페이스를 만들어요.",
  },
  {
    id: "react",
    label: "React",
    metric: "React 19",
    title: "예측 가능한 컴포넌트 구조를 설계해요",
    description:
      "재사용 가능한 UI 블록과 깔끔한 상태 관리로 유지보수하기 좋은 코드를 작성해요.",
  },
  {
    id: "nextjs",
    label: "Next.js",
    metric: "Next.js 16",
    title: "빠르고 안정적인 웹 서비스를 구현해요",
    description:
      "App Router와 서버 컴포넌트를 활용해 빠른 초기 로딩과 매끄러운 화면 전환을 제공해요.",
  },
  {
    id: "typescript",
    label: "TypeScript",
    metric: "Strict",
    title: "타입으로 안전한 협업을 만들어요",
    description:
      "컴파일 단계에서 오류를 먼저 잡아내고, 명확한 데이터 구조로 팀의 생산성을 높여요.",
  },
] as const;

const PHILOSOPHY_PRINCIPLES = [
  {
    title: "명확한 정보 구조",
    description: "방문자가 원하는 링크와 연락 수단을 한눈에 찾고 바로 이동할 수 있도록 정리했어요.",
  },
  {
    title: "부드러운 사용자 경험",
    description: "모바일과 데스크톱 어디서든 자연스럽게 읽히고 반응하는 인터랙션을 지향해요.",
  },
  {
    title: "누구나 쓸 수 있는 접근성",
    description: "명확한 대비와 키보드 탐색, 시맨틱 마크업을 기본으로 설계했어요.",
  },
] as const;

export function LinkProfilePage({
  displayName,
  publicBundle = null,
  isPreview = false,
  isPublicLoading = false,
  needsClientPublicFetch = false,
}: LinkProfilePageProps) {
  const isPublicRoute = Boolean(
    publicBundle || isPublicLoading || needsClientPublicFetch || displayName,
  );
  const targetDisplayName = displayName ?? DEFAULT_DISPLAY_NAME;

  const [clientPublicBundle, setClientPublicBundle] =
    useState<PublicProfileBundle | null>(publicBundle);
  const [isClientPublicLoading, setIsClientPublicLoading] = useState<boolean>(
    needsClientPublicFetch && !publicBundle,
  );
  const [clientPublicError, setClientPublicError] = useState<string | null>(null);

  const hasHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { snapshot: myWorkspaceSnapshot } = useSyncExternalStore(
    subscribeMyLinkStorage,
    () => getMyLinkClientSnapshot(DEFAULT_DISPLAY_NAME),
    () => getMyLinkServerSnapshot(DEFAULT_DISPLAY_NAME),
  );
  const [selectedCategory, setSelectedCategory] = useState<"all" | LinkCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSmallMobile, setIsSmallMobile] = useState(false);
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [deletingLink, setDeletingLink] = useState<StoredLinkItem | null>(null);
  const [publicThemeOverride, setPublicThemeOverride] = useState<"light" | "dark" | null>(
    null,
  );
  const [failedHeaderAvatarUrl, setFailedHeaderAvatarUrl] = useState<string | null>(null);
  const {
    user,
    isAuthLoading,
    isSigningIn,
    authError,
    authErrorVariant,
    signInWithGoogle,
    signOutUser,
    clearAuthError,
  } = useFirebaseAuth();

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 639px)");
    const syncViewport = () => setIsSmallMobile(mediaQuery.matches);
    syncViewport();
    mediaQuery.addEventListener("change", syncViewport);
    return () => mediaQuery.removeEventListener("change", syncViewport);
  }, []);

  useEffect(() => {
    if (!needsClientPublicFetch || publicBundle || !displayName) return;
    if (isAuthLoading) return;

    let cancelled = false;

    void fetchPublicProfileByDisplayName(displayName)
      .then((bundle) => {
        if (cancelled) return;
        setClientPublicError(null);
        setClientPublicBundle(bundle);
        setIsClientPublicLoading(false);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("[MyLink] Client fetchPublicProfileByDisplayName failed:", error);
        setClientPublicError("프로필 정보를 불러오지 못했어요. 권한 설정을 확인해 주세요.");
        setIsClientPublicLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [needsClientPublicFetch, publicBundle, displayName, isAuthLoading, user]);

  const resolvedPublicBundle = publicBundle ?? clientPublicBundle;
  const effectivePublicLoading = isPublicLoading || isClientPublicLoading;

  const activeSnapshot = useMemo(() => {
    if (isPublicRoute && resolvedPublicBundle) {
      return {
        profile: resolvedPublicBundle.profile,
        links: resolvedPublicBundle.links,
        socialLinks: resolvedPublicBundle.socialLinks,
        customCategories: resolvedPublicBundle.customCategories,
        preferences: resolvedPublicBundle.preferences,
        isLoadingLinks: false,
        linksError: null,
      };
    }
    return myWorkspaceSnapshot;
  }, [isPublicRoute, resolvedPublicBundle, myWorkspaceSnapshot]);

  const { profile, links, socialLinks, isLoadingLinks, linksError } = activeSnapshot;
  const isEditorMode = !isPublicRoute && !isPreview && Boolean(user);
  const isOwnerViewer = isEditorMode || Boolean(user && user.uid === profile.userId);
  const showPublicPreviewBadge =
    (isPreview && isOwnerViewer) ||
    (isPublicRoute &&
      Boolean(resolvedPublicBundle && user && resolvedPublicBundle.profile.userId === user.uid));
  const effectiveThemePreset =
    isPublicRoute && publicThemeOverride
      ? publicThemeOverride
      : profile.themePreset;
  const isDark = effectiveThemePreset === "dark";

  useEffect(() => {
    if (isAuthLoading) return;

    if (!user) {
      clearAuthenticatedWorkspace();
      return;
    }

    syncAuthenticatedUserProfile({
      uid: user.uid,
      displayName: user.displayName,
      email: user.email,
      photoURL: user.photoURL,
    });

    return subscribeFirestoreWorkspace(user.uid);
  }, [isAuthLoading, user]);

  const pendingAuthToastIdRef = useRef<string | number | null>(null);
  const dismissPendingAuthToast = (delayMs = 1000) => {
    const pendingId = pendingAuthToastIdRef.current;
    if (pendingId === null) return;
    pendingAuthToastIdRef.current = null;
    window.setTimeout(() => {
      toast.dismiss(pendingId);
    }, delayMs);
  };

  useEffect(() => {
    if (!authError) return;
    if (authErrorVariant === "pending") {
      if (pendingAuthToastIdRef.current !== null) {
        toast.dismiss(pendingAuthToastIdRef.current);
      }
      pendingAuthToastIdRef.current = toast(authError, { duration: Infinity });
    } else if (authErrorVariant === "success") {
      toast.success(authError);
      dismissPendingAuthToast(1000);
    } else if (authErrorVariant === "info") {
      toast(authError);
      dismissPendingAuthToast(1000);
    } else {
      toast.error(authError);
      dismissPendingAuthToast(1000);
    }
    clearAuthError();
  }, [authError, authErrorVariant, clearAuthError]);

  useEffect(() => {
    if (!isSigningIn) {
      dismissPendingAuthToast(1000);
    }
  }, [isSigningIn]);

  useEffect(() => {
    if (!hasHydrated) return;
    document.documentElement.classList.toggle("dark", isDark);
  }, [hasHydrated, isDark]);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    if (type === "error") {
      toast.error(message);
      return;
    }
    toast.success(message);
  };

  const activeCategoryOptions = useMemo(
    () => getActiveCategoryOptions(activeSnapshot),
    [activeSnapshot],
  );

  const effectiveSelectedCategory =
    selectedCategory === "all" ||
    activeCategoryOptions.some((cat) => cat.id === selectedCategory)
      ? selectedCategory
      : "all";

  const activeLinks = useMemo(
    () =>
      links
        .filter((item) => item.isActive && isSafeHref(item.href))
        .sort(compareLinksByCreatedAtDesc),
    [links],
  );

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeLinks.filter((item) => {
      const matchesCategory =
        effectiveSelectedCategory === "all" ||
        item.category === effectiveSelectedCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [activeLinks, effectiveSelectedCategory, searchQuery]);

  const groupedLinks = useMemo(() => {
    if (effectiveSelectedCategory !== "all") return [];

    const knownGroups = activeCategoryOptions
      .map((cat) => ({
        category: cat,
        items: filteredLinks.filter((item) => item.category === cat.id),
      }))
      .filter((group) => group.items.length > 0);

    const knownIds = new Set(activeCategoryOptions.map((cat) => cat.id));
    const orphanItems = filteredLinks.filter((item) => !knownIds.has(item.category));

    if (orphanItems.length > 0) {
      knownGroups.push({
        category: {
          id: "other",
          name: "기타",
          iconName: "folder",
          isDefault: false,
          order: 9999,
        },
        items: orphanItems,
      });
    }

    return knownGroups;
  }, [activeCategoryOptions, filteredLinks, effectiveSelectedCategory]);

  const accent = ACCENT_PRESETS[profile.accentColor] ?? ACCENT_PRESETS.blue;
  const accentColorValue = isDark ? accent.dark : accent.light;
  const accentWeakColorValue = isDark ? accent.weakDark : accent.weakLight;
  const accentVars = {
    "--mylink-accent": accentColorValue,
    "--mylink-accent-weak": accentWeakColorValue,
  } as CSSProperties;

  useEffect(() => {
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--mylink-accent", accentColorValue);
    rootStyle.setProperty("--mylink-accent-weak", accentWeakColorValue);
  }, [accentColorValue, accentWeakColorValue]);

  const handleToggleTheme = () => {
    const nextIsDark = !isDark;
    const nextTheme = nextIsDark ? "dark" : "light";
    const nextAccentColor = nextIsDark ? accent.dark : accent.light;
    const nextAccentWeakColor = nextIsDark ? accent.weakDark : accent.weakLight;

    runSmoothThemeTransition(() => {
      applyThemeTokensToRoot(nextIsDark, nextAccentColor, nextAccentWeakColor);
      if (!isEditorMode) {
        setPublicThemeOverride(nextTheme);
        return;
      }
      updateProfileInStorage(profile.userId, {
        themePreset: nextTheme,
      });
    });
  };

  const handleSelectAccent = (nextAccent: AccentPreset) => {
    if (!isEditorMode) return;
    updateProfileInStorage(profile.userId, {
      accentColor: nextAccent,
    });
  };

  const handleCopyProfileUrl = async () => {
    const encodedPath = `/${encodeURIComponent(profile.displayName)}`;
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${encodedPath}`
        : encodedPath;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("프로필 링크를 클립보드에 복사했어요");
    } catch {
      showToast("링크를 복사하지 못했어요. 주소창에서 복사해 주세요", "error");
    }
  };

  const handleLinkClick = (linkId: string) => {
    if (isOwnerViewer) return;
    trackLinkClick(profile.userId, linkId);
  };

  const handleSocialClick = (social: SocialLinkItem) => {
    if (isOwnerViewer || !social.isActive || !isSafeHref(social.url)) return;
    const normalizedSocialUrl = normalizeUrlForMatch(social.url);
    const matchedLink = activeLinks.find(
      (link) => normalizeUrlForMatch(link.href) === normalizedSocialUrl,
    );
    if (matchedLink) {
      handleLinkClick(matchedLink.id);
    }
  };

  const handleLinkAdded = (createdCategory: LinkCategory) => {
    setSearchQuery("");
    if (selectedCategory !== "all" && selectedCategory !== createdCategory) {
      setSelectedCategory("all");
    }
    showToast("새 링크를 추가했어요");
  };

  const handleEditSaved = (updated: StoredLinkItem) => {
    setEditingLinkId(null);
    if (selectedCategory !== "all" && selectedCategory !== updated.category) {
      setSelectedCategory("all");
    }
    showToast("링크를 수정했어요");
  };

  const handleLinkDeleted = (deleted: StoredLinkItem) => {
    if (editingLinkId === deleted.id) {
      setEditingLinkId(null);
    }
    showToast("링크를 삭제했어요");
  };

  const handleGoogleSignIn = async () => {
    const signedInUser = await signInWithGoogle();
    if (signedInUser) {
      showToast(`${signedInUser.displayName || "Google 계정"}으로 로그인했어요`);
    }
  };

  const handleSignOut = async () => {
    setEditingLinkId(null);
    setDeletingLink(null);
    setSearchQuery("");
    setSelectedCategory("all");
    await signOutUser();
    showToast("로그아웃했어요");
  };

  const myProfile = myWorkspaceSnapshot.profile;
  const myDisplayName =
    myProfile.displayName || user?.displayName?.trim() || DEFAULT_PROFILE.displayName;
  const myPublicPath = `/${encodeURIComponent(myDisplayName)}`;
  const headerAvatarSrc =
    myProfile.avatarUrl && myProfile.avatarUrl !== failedHeaderAvatarUrl
      ? myProfile.avatarUrl
      : null;

  if (isPublicRoute && !effectivePublicLoading && !resolvedPublicBundle) {
    return (
      <NotFoundView
        displayName={targetDisplayName}
        errorMessage={clientPublicError}
      />
    );
  }

  return (
    <div
      style={accentVars}
      className="flex min-h-dvh flex-col bg-[var(--grey-background)] text-[var(--grey-900)]"
    >
      {/* TopAppBar (56px) */}
      <header className="sticky top-0 z-30 border-b border-[var(--grey-200)] bg-[color-mix(in_oklch,var(--white)_88%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between gap-1.5 px-3 sm:gap-2 sm:px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/"
              className="shrink-0 text-[15px] font-bold tracking-[-0.02em] text-[var(--grey-900)] transition-opacity hover:opacity-80 sm:text-[18px]"
            >
              MyLink
            </Link>

            {(isEditorMode || showPublicPreviewBadge) && (
              <>
                <span
                  className="h-3.5 w-px shrink-0 bg-[var(--grey-200)] sm:h-4"
                  aria-hidden="true"
                />
                <div className="inline-flex min-w-0 items-center gap-1 rounded-full bg-[var(--grey-100)] px-2 py-0.5 sm:gap-1.5 sm:px-2.5 sm:py-1">
                  {isEditorMode ? (
                    <Pencil
                      className="size-3 shrink-0 text-[var(--mylink-accent,var(--blue-500))] sm:size-3.5"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  ) : (
                    <ExternalLink
                      className="size-3 shrink-0 text-[var(--mylink-accent,var(--blue-500))] sm:size-3.5"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate text-[11px] font-semibold tracking-[-0.01em] text-[var(--grey-800)] sm:text-[14px]">
                    <span className="sm:hidden">
                      {isEditorMode ? "수정하기" : "미리보기"}
                    </span>
                    <span className="hidden sm:inline">
                      {isEditorMode ? "내 페이지 수정하기" : "공개 페이지 미리보기"}
                    </span>
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleToggleTheme}
              aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
              title={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
              className="relative size-8 shrink-0 rounded-full border-[var(--grey-200)] bg-[var(--white)] text-[var(--grey-700)] hover:bg-[var(--grey-100)] sm:size-9"
            >
              <Sun
                className={`size-[17px] transition-[opacity,transform] duration-200 ease-[var(--ease)] ${
                  isDark ? "scale-100 rotate-0 opacity-100" : "scale-75 -rotate-45 opacity-0"
                }`}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <Moon
                className={`absolute size-[17px] transition-[opacity,transform] duration-200 ease-[var(--ease)] ${
                  isDark ? "scale-75 rotate-45 opacity-0" : "scale-100 rotate-0 opacity-100"
                }`}
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </Button>

            {isPublicRoute && (
              <Button
                type="button"
                variant="outline"
                onClick={handleCopyProfileUrl}
                className="h-9 shrink-0 gap-1 rounded-full border-[var(--grey-200)] bg-[var(--white)] px-2.5 text-[12px] font-semibold whitespace-nowrap text-[var(--grey-800)] hover:bg-[var(--grey-100)] sm:gap-1.5 sm:px-3.5 sm:text-[13px]"
              >
                <Share2 className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span className="md:hidden">공유</span>
                <span className="hidden md:inline">URL 복사</span>
              </Button>
            )}

            {isAuthLoading ? (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--grey-200)] bg-[var(--white)] px-3 text-[12px] font-medium text-[var(--grey-500)]"
              >
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                <span className="hidden sm:inline">확인 중</span>
              </span>
            ) : user ? (
              <>
                {!isPublicRoute && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopyProfileUrl}
                    className="h-8 shrink-0 gap-1 rounded-full border-[var(--grey-200)] bg-[var(--white)] px-2 text-[11px] font-semibold whitespace-nowrap text-[var(--grey-800)] hover:bg-[var(--grey-100)] sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-[13px]"
                  >
                    <Share2 className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span className="md:hidden">공유</span>
                    <span className="hidden md:inline">URL 복사</span>
                  </Button>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label="프로필 메뉴 열기"
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--grey-200)] bg-[var(--white)] px-1.5 text-[12px] font-semibold whitespace-nowrap text-[var(--grey-700)] transition-colors duration-[120ms] outline-none hover:bg-[var(--grey-100)] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-[13px]"
                  >
                    {headerAvatarSrc ? (
                      <Image
                        src={headerAvatarSrc}
                        alt=""
                        width={20}
                        height={20}
                        unoptimized
                        referrerPolicy="no-referrer"
                        onError={() => setFailedHeaderAvatarUrl(headerAvatarSrc)}
                        className="size-5 shrink-0 rounded-full border border-[var(--grey-200)] bg-[var(--grey-100)] object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[var(--mylink-accent)]"
                        style={{ backgroundColor: "var(--mylink-accent-weak)" }}
                      >
                        {myProfile.avatarInitials.slice(0, 1)}
                      </span>
                    )}
                    <span className="hidden max-w-[84px] truncate md:inline">
                      {myProfile.nickname}
                    </span>
                    <ChevronDown
                      className="size-3.5 shrink-0 text-[var(--grey-500)]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>
                      <p className="truncate text-[14px] font-semibold text-[var(--grey-900)]">
                        {myProfile.nickname}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-[var(--grey-500)]">
                        {myProfile.email || `@${myDisplayName}`}
                      </p>
                    </DropdownMenuLabel>

                    <DropdownMenuSeparator />

                    <DropdownMenuLinkItem render={<Link href="/" />}>
                      <Pencil
                        className="size-4 shrink-0 text-[var(--grey-500)]"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                      <span>내 페이지 수정하기</span>
                    </DropdownMenuLinkItem>

                    <DropdownMenuLinkItem render={<Link href={myPublicPath} />}>
                      <ExternalLink
                        className="size-4 shrink-0 text-[var(--grey-500)]"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                      <span>공개 페이지 미리보기</span>
                    </DropdownMenuLinkItem>

                    <DropdownMenuLinkItem render={<Link href="/stats" />}>
                      <BarChart3
                        className="size-4 shrink-0 text-[var(--grey-500)]"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                      <span>클릭 통계</span>
                    </DropdownMenuLinkItem>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
                      <LogOut
                        className="size-4 shrink-0"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                      <span>로그아웃</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="h-9 shrink-0 gap-1.5 rounded-full border-[var(--grey-200)] bg-[var(--white)] px-3 text-[12px] font-semibold whitespace-nowrap text-[var(--grey-800)] hover:bg-[var(--grey-100)] sm:px-3.5 sm:text-[13px]"
              >
                {isSigningIn ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <GoogleLogoIcon className="size-3.5 shrink-0" />
                )}
                <span className="sm:hidden">로그인</span>
                <span className="hidden sm:inline">Google 로그인</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      {effectivePublicLoading || (!isPublicRoute && (!hasHydrated || isAuthLoading)) ? (
        <main className="mx-auto flex w-full flex-1 flex-col items-center justify-center px-4 py-12 md:max-w-[560px] md:px-0 lg:max-w-[520px]">
          <Card className="w-full px-5 py-10 text-center">
            <CardContent className="flex flex-col items-center p-0">
              <div
                className="flex size-14 items-center justify-center rounded-full text-[var(--mylink-accent)]"
                style={{ backgroundColor: "var(--mylink-accent-weak)" }}
              >
                <Loader2 className="size-6 animate-spin" aria-hidden="true" />
              </div>
              <p className="mt-4 text-[15px] font-medium text-[var(--grey-600)]">
                {effectivePublicLoading
                  ? "프로필을 불러오고 있어요..."
                  : "로그인 상태를 확인하고 있어요..."}
              </p>
            </CardContent>
          </Card>
        </main>
      ) : !isPublicRoute && !user ? (
        <LoginView
          isSigningIn={isSigningIn}
          onGoogleSignIn={handleGoogleSignIn}
        />
      ) : (
        <main className="mx-auto w-full flex-1 px-4 py-6 md:max-w-[560px] md:px-0 md:py-10 lg:max-w-[520px]">
        <Card className="px-4 py-5 sm:p-5 md:p-7">
          <CardContent className="p-0">
            <ProfileHeader
              profile={profile}
              socialLinks={socialLinks}
              canEdit={isEditorMode}
              onProfileSaved={() => showToast("프로필을 수정했어요")}
              onSocialClick={handleSocialClick}
            />

            <hr className="my-6 border-t border-[var(--grey-200)]" />

            {/* Link List Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-[var(--grey-900)]">
                  링크 목록
                </h2>
                <Badge variant="accent" size="md">
                  {filteredLinks.length}개
                </Badge>
                {isLoadingLinks && (
                  <span
                    role="status"
                    aria-live="polite"
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--grey-500)]"
                  >
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                    <span>불러오는 중</span>
                  </span>
                )}
              </div>
              {isEditorMode && (
                <AddLinkDialog
                  userId={profile.userId}
                  categories={activeCategoryOptions}
                  links={links}
                  onAdded={(item) => handleLinkAdded(item.category)}
                />
              )}
            </div>

            {activeLinks.length > 0 && (
              <>
                {/* Search Field */}
                <search className="mt-3.5">
                  <label htmlFor="mylink-search" className="sr-only">
                    링크 검색
                  </label>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 size-[17px] -translate-y-1/2 text-[var(--grey-500)] sm:left-3.5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <Input
                      id="mylink-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        isSmallMobile
                          ? "제목, 태그로 링크 검색"
                          : "찾고 싶은 링크를 입력해 보세요"
                      }
                      className="pl-9! pr-3! text-[14px] sm:pl-10! sm:text-sm"
                    />
                  </div>
                </search>

                {/* Category Filter Chips */}
                <div
                  className="relative z-10 -mx-1 -mb-1 mt-2 flex flex-nowrap items-center gap-1 overflow-x-auto px-1 py-1 whitespace-nowrap [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:gap-1.5 sm:overflow-visible"
                  role="group"
                  aria-label="링크 카테고리 필터"
                >
                  {[
                    { id: "all", name: "전체" },
                    ...activeCategoryOptions.map((cat) => ({
                      id: cat.id,
                      name: cat.name,
                    })),
                  ].map((cat) => {
                    const isActive = effectiveSelectedCategory === cat.id;
                    return (
                      <Button
                        key={cat.id}
                        type="button"
                        variant={isActive ? "default" : "outline"}
                        onClick={() => setSelectedCategory(cat.id)}
                        aria-pressed={isActive}
                        className={`h-8 shrink-0 rounded-full px-2.5 text-[13px] font-semibold whitespace-nowrap sm:px-3.5 ${
                          isActive
                            ? "border-transparent text-white hover:opacity-95"
                            : "border-[var(--grey-200)] bg-[var(--white)] text-[var(--grey-700)] hover:bg-[var(--grey-100)]"
                        }`}
                        style={
                          isActive
                            ? { backgroundColor: "var(--mylink-accent)" }
                            : undefined
                        }
                      >
                        {cat.name}
                      </Button>
                    );
                  })}
                </div>

                {isEditorMode && (
                  <div className="mt-2.5 flex justify-end">
                    <Popover>
                      <PopoverTrigger
                        openOnHover
                        delay={0}
                        closeDelay={60}
                        aria-label="총 클릭수 및 고유 클릭수 안내 보기"
                        className="inline-flex cursor-default items-center gap-2 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-[var(--grey-400)] transition-colors duration-[120ms] hover:bg-[var(--grey-100)] hover:text-[var(--grey-600)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                      >
                        <span className="inline-flex items-center gap-1">
                          <MousePointerClick className="size-3" strokeWidth={1.9} aria-hidden="true" />
                          <span>총 클릭수</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3" strokeWidth={1.9} aria-hidden="true" />
                          <span>고유 클릭수</span>
                        </span>
                      </PopoverTrigger>
                      <PopoverContent
                        align="end"
                        sideOffset={8}
                        className="w-[min(316px,calc(100vw-32px))]"
                      >
                        <div className="flex flex-col gap-3 text-left">
                          <div className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--mylink-accent-weak,var(--blue-50))] text-[var(--mylink-accent,var(--blue-500))]">
                              <MousePointerClick className="size-3.5" strokeWidth={2} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold leading-[1.4] tracking-[-0.005em] text-[var(--grey-900)]">
                                총 클릭수
                              </p>
                              <p className="mt-1 text-[12px] leading-[1.5] text-[var(--grey-600)]">
                                방문자가 링크를 클릭한 전체 누적 횟수예요.
                                <br />
                                (본인 클릭 및 1초 이내 중복 클릭 제외)
                              </p>
                            </div>
                          </div>
                          <div className="h-px bg-[var(--grey-200)]/70" />
                          <div className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--mylink-accent-weak,var(--blue-50))] text-[var(--mylink-accent,var(--blue-500))]">
                              <Users className="size-3.5" strokeWidth={2} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold leading-[1.4] tracking-[-0.005em] text-[var(--grey-900)]">
                                고유 클릭수
                              </p>
                              <p className="mt-1 text-[12px] leading-[1.5] text-[var(--grey-600)]">
                                같은 브라우저 기준 24시간 동안 1회만 집계한
                                <br />
                                순수 방문 클릭수예요.
                              </p>
                            </div>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                )}
              </>
            )}

            {/* Active Links List */}
            {isLoadingLinks ? (
              <ul
                className="mt-4 flex flex-col gap-2.5"
                aria-label="링크 목록 불러오는 중"
                aria-busy="true"
              >
                {[0, 1, 2].map((idx) => (
                  <li
                    key={idx}
                    className="h-[72px] animate-pulse rounded-[16px] border border-[var(--grey-200)] bg-[var(--grey-50)]"
                  />
                ))}
              </ul>
            ) : linksError ? (
              <ul className="mt-4 flex flex-col gap-2.5" aria-label="링크 목록 오류">
                <li className="rounded-[16px] border border-dashed border-[var(--grey-200)] px-4 py-8 text-center text-[14px] text-[var(--grey-600)]">
                  {linksError}
                </li>
              </ul>
            ) : activeLinks.length === 0 ? (
              <ul className="mt-4 flex flex-col gap-2.5" aria-label="등록된 링크 없음">
                <li className="rounded-[16px] border border-dashed border-[var(--grey-200)] px-4 py-8 text-center text-[14px] leading-[1.6] text-[var(--grey-600)]">
                  아직 등록된 링크가 없습니다.
                  <br />새 링크를 추가해 나만의 카테고리와 링크를 만들어 보세요!
                </li>
              </ul>
            ) : filteredLinks.length === 0 ? (
              <ul className="mt-4 flex flex-col gap-2.5" aria-label="활성 링크 목록">
                <li className="rounded-[16px] border border-dashed border-[var(--grey-200)] px-4 py-8 text-center text-[14px] text-[var(--grey-600)]">
                  검색어와 일치하는 링크를 찾지 못했어요.
                </li>
              </ul>
            ) : effectiveSelectedCategory === "all" ? (
              <div className="mt-4 flex flex-col gap-5" aria-label="카테고리별 활성 링크 목록">
                {groupedLinks.map(({ category, items }) => (
                  <section key={category.id} aria-label={category.name}>
                    <div className="flex items-center justify-between px-1">
                      <h3 className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--grey-700)]">
                        <DynamicLucideIcon
                          name={category.iconName}
                          className="size-4 text-[var(--grey-500)]"
                          strokeWidth={1.9}
                        />
                        <span>{category.name}</span>
                      </h3>
                      <Badge variant="accent" size="sm">
                        {items.length}개
                      </Badge>
                    </div>
                    <ul className="mt-2 flex flex-col gap-2.5">
                      {items.map((item) => (
                        <li key={item.id}>
                          <LinkItemCard
                            item={item}
                            onSelect={handleLinkClick}
                            onCopy={showToast}
                            showClickStats={isEditorMode}
                            isEditing={isEditorMode && editingLinkId === item.id}
                            userId={profile.userId}
                            categories={activeCategoryOptions}
                            links={links}
                            onEditStart={
                              isEditorMode
                                ? (target) => setEditingLinkId(target.id)
                                : undefined
                            }
                            onEditCancel={
                              isEditorMode ? () => setEditingLinkId(null) : undefined
                            }
                            onEditSaved={isEditorMode ? handleEditSaved : undefined}
                            onDeleteRequest={
                              isEditorMode
                                ? (target) => setDeletingLink(target)
                                : undefined
                            }
                          />
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-2.5" aria-label="활성 링크 목록">
                {filteredLinks.map((item) => (
                  <li key={item.id}>
                    <LinkItemCard
                      item={item}
                      onSelect={handleLinkClick}
                      onCopy={showToast}
                      showClickStats={isEditorMode}
                      isEditing={isEditorMode && editingLinkId === item.id}
                      userId={profile.userId}
                      categories={activeCategoryOptions}
                      links={links}
                      onEditStart={
                        isEditorMode
                          ? (target) => setEditingLinkId(target.id)
                          : undefined
                      }
                      onEditCancel={
                        isEditorMode ? () => setEditingLinkId(null) : undefined
                      }
                      onEditSaved={isEditorMode ? handleEditSaved : undefined}
                      onDeleteRequest={
                        isEditorMode ? (target) => setDeletingLink(target) : undefined
                      }
                    />
                  </li>
                ))}
              </ul>
            )}

            {/* Quick Contact CTA */}
            {profile.showContactCta && (
              <div className="mt-5">
                <EmailModalTrigger
                  email={profile.email}
                  className="flex h-[50px] w-full items-center justify-center gap-2 rounded-[16px] bg-[var(--grey-100)] px-4 text-[15px] font-semibold text-[var(--grey-800)] transition-colors duration-[120ms] hover:bg-[var(--grey-200)]"
                >
                  <Mail className="size-[17px]" strokeWidth={1.9} aria-hidden="true" />
                  <span>이메일로 빠르게 문의하기</span>
                </EmailModalTrigger>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tech Stack Section (#stack) */}
        <section
          id="stack"
          aria-labelledby="stack-section-title"
          className="mt-5 scroll-mt-20"
        >
          <Card className="px-4 py-5 sm:p-5 md:p-7">
            <CardContent className="p-0">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="stack-section-title"
                  className="inline-flex items-center gap-2 text-[18px] font-semibold tracking-[-0.01em] text-[var(--grey-900)]"
                >
                  <Layers
                    className="size-[18px] text-[var(--mylink-accent)]"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>기술 스택</span>
                </h2>
                <Badge variant="accent" size="md">
                  Frontend
                </Badge>
              </div>

              <p className="mt-2 text-[14px] leading-[1.5] text-[var(--grey-600)]">
                빠르고 안정적인 웹 경험을 만들기 위해 주로 사용하는 핵심 기술들이에요.
              </p>

              <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {STACK_ITEMS.map((stack) => (
                  <li
                    key={stack.id}
                    className="rounded-[16px] border border-[var(--grey-200)] bg-[var(--white)] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-[var(--grey-900)]">
                        {stack.label}
                      </span>
                      <Badge variant="default" size="sm">
                        {stack.metric}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-[13px] font-medium text-[var(--grey-800)]">
                      {stack.title}
                    </p>
                    <p className="mt-1 break-keep text-[12px] leading-[1.45] text-[var(--grey-600)]">
                      {stack.description}
                    </p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>

        {/* Project Philosophy Section (#philosophy) */}
        <section
          id="philosophy"
          aria-labelledby="philosophy-section-title"
          className="mt-5 scroll-mt-20"
        >
          <Card className="px-4 py-5 sm:p-5 md:p-7">
            <CardContent className="p-0">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="philosophy-section-title"
                  className="inline-flex items-center gap-2 text-[18px] font-semibold tracking-[-0.01em] text-[var(--grey-900)]"
                >
                  <Compass
                    className="size-[18px] text-[var(--mylink-accent)]"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>My Link 프로젝트 소개</span>
                </h2>
                <Badge variant="accent" size="md">
                  대표 프로젝트
                </Badge>
              </div>

              <p className="mt-2 break-keep text-[14px] leading-[1.55] text-[var(--grey-600)]">
                My Link는 개발자의 작업물과 연락 채널을 하나의 간결한 페이지에 담아내는
                링크 허브 프로젝트예요. 불필요한 장식을 덜어내고, 방문자가 필요한 정보에
                가장 빠르게 도달할 수 있는 흐름을 고민하며 만들었어요.
              </p>

              <ul className="mt-4 flex flex-col gap-2.5">
                {PHILOSOPHY_PRINCIPLES.map((item) => (
                  <li
                    key={item.title}
                    className="rounded-[16px] border border-[var(--grey-200)] bg-[var(--grey-50)] px-3.5 py-3"
                  >
                    <p className="text-[14px] font-semibold text-[var(--grey-900)]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 break-keep text-[13px] leading-[1.45] text-[var(--grey-600)]">
                      {item.description}
                    </p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>

        {/* Footer & Theme Accent + Reset Utility */}
        <footer className="mt-6 flex flex-col items-center gap-3 pb-6 text-center">
          {isEditorMode && (
            <div
              className="flex flex-wrap items-center justify-center gap-2"
              role="group"
              aria-label="포인트 컬러 선택"
            >
              {(Object.keys(ACCENT_PRESETS) as AccentPreset[]).map((key) => {
                const preset = ACCENT_PRESETS[key];
                const isSelected = profile.accentColor === key;
                return (
                  <Button
                    key={key}
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleSelectAccent(key)}
                    aria-label={`${preset.label} 포인트 컬러`}
                    aria-pressed={isSelected}
                    title={preset.label}
                    className={`size-5 rounded-full p-0 transition-transform duration-[120ms] ${
                      isSelected
                        ? "scale-110 ring-2 ring-[var(--grey-900)] ring-offset-2 ring-offset-[var(--grey-background)]"
                        : "opacity-80 hover:opacity-100"
                    }`}
                    style={{
                      backgroundColor: isDark ? preset.dark : preset.light,
                    }}
                  />
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-3 text-[12px] text-[var(--grey-500)]">
            <span>© 2026 MyLink · @{profile.displayName}</span>
          </div>
        </footer>
        </main>
      )}

      {isEditorMode && (
        <DeleteLinkDialog
          item={deletingLink}
          onOpenChange={(open) => {
            if (!open) setDeletingLink(null);
          }}
          onDeleted={handleLinkDeleted}
        />
      )}
    </div>
  );
}
