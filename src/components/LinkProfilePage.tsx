"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import Link from "next/link";
import {
  Compass,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Moon,
  Search,
  Share2,
  Sun,
} from "lucide-react";
import { AddLinkDialog } from "@/components/AddLinkDialog";
import { DeleteLinkDialog } from "@/components/DeleteLinkDialog";
import { DynamicLucideIcon } from "@/components/DynamicLucideIcon";
import { EmailModalTrigger } from "@/components/EmailModalTrigger";
import { LinkItemCard } from "@/components/LinkItemCard";
import { ProfileHeader } from "@/components/ProfileHeader";
import { TdsToast } from "@/components/TdsToast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ACCENT_PRESETS,
  DEFAULT_PROFILE,
  clearAuthenticatedWorkspace,
  compareLinksByCreatedAtDesc,
  getActiveCategoryOptions,
  getMyLinkClientSnapshot,
  getMyLinkServerSnapshot,
  isSafeHref,
  recordLinkClickInStorage,
  subscribeFirestoreWorkspace,
  subscribeMyLinkStorage,
  syncAuthenticatedUserProfile,
  updateProfileInStorage,
  type AccentPreset,
  type LinkCategory,
  type StoredLinkItem,
} from "@/lib/mylinkStorage";
import { useFirebaseAuth } from "@/lib/useFirebaseAuth";

interface LinkProfilePageProps {
  username?: string;
}

const emptySubscribe = () => () => {};

function GoogleLogoIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.72-2.45 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.14 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.02A7.18 7.18 0 0 1 4.65 12c0-.7.13-1.38.38-2.02V6.84H1.03A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.03 5.16l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.86 1.03 6.84l4 3.14C6.01 6.94 8.76 4.75 12 4.75Z"
      />
    </svg>
  );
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
  username = DEFAULT_PROFILE.username,
}: LinkProfilePageProps) {
  const hasHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { found: profileFound, snapshot } = useSyncExternalStore(
    subscribeMyLinkStorage,
    () => getMyLinkClientSnapshot(username),
    () => getMyLinkServerSnapshot(username),
  );
  const [selectedCategory, setSelectedCategory] = useState<"all" | LinkCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSmallMobile, setIsSmallMobile] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [deletingLink, setDeletingLink] = useState<StoredLinkItem | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const {
    user,
    isAuthLoading,
    isSigningIn,
    authError,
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
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const { profile, links, socialLinks, isLoadingLinks, linksError } = snapshot;
  const isDark = profile.themePreset === "dark";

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

  useEffect(() => {
    if (!authError) return;
    const timerId = window.setTimeout(() => {
      clearAuthError();
    }, 2600);
    return () => window.clearTimeout(timerId);
  }, [authError, clearAuthError]);

  useEffect(() => {
    if (!hasHydrated) return;
    document.documentElement.classList.toggle("dark", isDark);
  }, [hasHydrated, isDark]);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  const activeCategoryOptions = useMemo(
    () => getActiveCategoryOptions(snapshot),
    [snapshot],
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
    updateProfileInStorage(profile.userId, {
      themePreset: isDark ? "light" : "dark",
    });
  };

  const handleSelectAccent = (nextAccent: AccentPreset) => {
    updateProfileInStorage(profile.userId, {
      accentColor: nextAccent,
    });
  };

  const handleCopyProfileUrl = async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/@${profile.username}`
        : `/@${profile.username}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("프로필 링크를 클립보드에 복사했어요");
    } catch {
      showToast("링크를 복사하지 못했어요. 주소창에서 복사해 주세요");
    }
  };

  const handleLinkClick = (linkId: string) => {
    recordLinkClickInStorage(profile.userId, linkId);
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

  if (hasHydrated && !profileFound) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--grey-background)] px-4 py-12">
        <Card className="w-full max-w-[440px] p-7 text-center shadow-[var(--shadow-1)]">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-[var(--grey-100)] text-[var(--grey-600)]">
            <Search className="size-6" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h1 className="text-[20px] font-bold tracking-[-0.015em] text-[var(--grey-900)]">
            찾으시는 프로필이 없어요
          </h1>
          <p className="mt-2 text-[15px] leading-[1.5] text-[var(--grey-600)]">
            입력하신 핸들(
            <span className="font-medium">@{username.replace(/^@/, "")}</span>)에
            해당하는 공개 페이지가 아직 없어요.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex h-[48px] w-full items-center justify-center rounded-[14px] bg-[var(--blue-500)] px-5 text-[15px] font-semibold text-white transition-opacity duration-[120ms] hover:opacity-95"
          >
            기본 프로필로 이동
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div
      style={accentVars}
      className="flex min-h-dvh flex-col bg-[var(--grey-background)] text-[var(--grey-900)] transition-colors duration-200"
    >
      {/* TopAppBar (56px) */}
      <header className="sticky top-0 z-20 border-b border-[var(--grey-200)] bg-[color-mix(in_oklch,var(--white)_88%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between gap-2 px-3 sm:px-4 md:px-6">
          <Link
            href="/"
            className="shrink-0 text-[16px] font-bold tracking-[-0.02em] text-[var(--grey-900)] sm:text-[18px]"
          >
            MyLink
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleToggleTheme}
              aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
              title={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
              className="size-9 shrink-0 rounded-full border-[var(--grey-200)] bg-[var(--white)] text-[var(--grey-700)] hover:bg-[var(--grey-100)]"
            >
              {isDark ? (
                <Sun className="size-[17px]" strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Moon className="size-[17px]" strokeWidth={1.8} aria-hidden="true" />
              )}
            </Button>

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

                <EmailModalTrigger
                  email={profile.email}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full bg-[var(--mylink-accent)] px-2.5 text-[12px] font-semibold whitespace-nowrap text-white transition-opacity duration-[120ms] hover:opacity-92 sm:gap-1.5 sm:px-3.5 sm:text-[13px]"
                >
                  <Mail className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="md:hidden">문의</span>
                  <span className="hidden md:inline">문의하기</span>
                </EmailModalTrigger>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSignOut}
                  aria-label="로그아웃"
                  title={`${profile.nickname} 로그아웃`}
                  className="h-9 shrink-0 gap-1.5 rounded-full border-[var(--grey-200)] bg-[var(--white)] px-2.5 text-[12px] font-semibold whitespace-nowrap text-[var(--grey-700)] hover:bg-[var(--grey-100)] sm:px-3 sm:text-[13px]"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="size-5 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[var(--mylink-accent)]"
                      style={{ backgroundColor: "var(--mylink-accent-weak)" }}
                    >
                      {profile.avatarInitials.slice(0, 1)}
                    </span>
                  )}
                  <span className="hidden max-w-[84px] truncate md:inline">
                    {profile.nickname}
                  </span>
                  <LogOut className="size-3.5 shrink-0 text-[var(--grey-500)]" strokeWidth={2} aria-hidden="true" />
                  <span className="sm:hidden">로그아웃</span>
                </Button>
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
      {!hasHydrated || isAuthLoading ? (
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
                로그인 상태를 확인하고 있어요...
              </p>
            </CardContent>
          </Card>
        </main>
      ) : !user ? (
        <main className="mx-auto flex w-full flex-1 flex-col justify-center px-4 py-10 md:max-w-[560px] md:px-0 lg:max-w-[520px]">
          <Card className="px-5 py-8 text-center sm:px-7 sm:py-10">
            <CardContent className="flex flex-col items-center p-0">
              <div
                className="flex size-16 items-center justify-center rounded-full text-[var(--mylink-accent)]"
                style={{ backgroundColor: "var(--mylink-accent-weak)" }}
                aria-hidden="true"
              >
                <Lock className="size-7" strokeWidth={1.9} />
              </div>

              <h1 className="mt-5 text-[22px] font-bold leading-[1.35] tracking-[-0.02em] text-[var(--grey-900)]">
                로그인 후 나만의 링크를 관리하세요
              </h1>

              <p className="mt-2.5 max-w-[360px] break-keep text-[15px] leading-[1.55] text-[var(--grey-600)]">
                Google 계정으로 로그인하면 내 계정에 연결된 프로필과 링크 목록을 바로 사용할 수 있어요.
              </p>

              <Button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="mt-7 flex h-12 w-full items-center justify-center gap-2.5 rounded-[14px] bg-[var(--mylink-accent)] px-5 text-[15px] font-semibold text-white transition-opacity duration-[120ms] hover:opacity-92 disabled:opacity-60"
              >
                {isSigningIn ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <span className="flex size-5 items-center justify-center rounded-full bg-white">
                    <GoogleLogoIcon className="size-3.5" />
                  </span>
                )}
                <span>
                  {isSigningIn ? "Google 계정 연결 중..." : "Google 계정으로 로그인하기"}
                </span>
              </Button>
            </CardContent>
          </Card>

          <footer className="mt-6 text-center text-[12px] text-[var(--grey-500)]">
            <span>© 2026 MyLink</span>
          </footer>
        </main>
      ) : (
        <main className="mx-auto w-full flex-1 px-4 py-6 md:max-w-[560px] md:px-0 md:py-10 lg:max-w-[520px]">
        <Card className="px-4 py-5 sm:p-5 md:p-7">
          <CardContent className="p-0">
            <ProfileHeader profile={profile} socialLinks={socialLinks} />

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
              <AddLinkDialog
                userId={profile.userId}
                categories={activeCategoryOptions}
                links={links}
                onAdded={(item) => handleLinkAdded(item.category)}
              />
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
                      <Badge variant="default" size="sm" className="rounded-full px-2">
                        {items.length}
                      </Badge>
                    </div>
                    <ul className="mt-2 flex flex-col gap-2.5">
                      {items.map((item) => (
                        <li key={item.id}>
                          <LinkItemCard
                            item={item}
                            onSelect={handleLinkClick}
                            onCopy={showToast}
                            isEditing={editingLinkId === item.id}
                            userId={profile.userId}
                            categories={activeCategoryOptions}
                            links={links}
                            onEditStart={(target) => setEditingLinkId(target.id)}
                            onEditCancel={() => setEditingLinkId(null)}
                            onEditSaved={handleEditSaved}
                            onDeleteRequest={(target) => setDeletingLink(target)}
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
                      isEditing={editingLinkId === item.id}
                      userId={profile.userId}
                      categories={activeCategoryOptions}
                      links={links}
                      onEditStart={(target) => setEditingLinkId(target.id)}
                      onEditCancel={() => setEditingLinkId(null)}
                      onEditSaved={handleEditSaved}
                      onDeleteRequest={(target) => setDeletingLink(target)}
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
          <div
            className="flex items-center gap-2"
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

          <div className="flex items-center gap-3 text-[12px] text-[var(--grey-500)]">
            <span>© 2026 MyLink · @{profile.username}</span>
          </div>
        </footer>
        </main>
      )}

      <DeleteLinkDialog
        item={deletingLink}
        onOpenChange={(open) => {
          if (!open) setDeletingLink(null);
        }}
        onDeleted={handleLinkDeleted}
      />
      <TdsToast message={toastMessage ?? authError} />
    </div>
  );
}
