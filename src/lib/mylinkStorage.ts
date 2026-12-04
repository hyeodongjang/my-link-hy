import {
  arrayUnion,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export type DefaultLinkCategory = "dev" | "contact" | "project";
export type LinkCategory = string;

export interface CategoryOptionItem {
  id: string;
  name: string;
  iconName: string;
  isDefault: boolean;
  order: number;
  createdAt?: string;
}

export interface CustomCategoryItem {
  id: string;
  name: string;
  iconName: string;
  order: number;
  createdAt: string;
}

export interface UserPreferences {
  deletedDefaultCategories: string[];
}

export type ThemePreset = "light" | "dark";
export type AccentPreset =
  | "red"
  | "orange"
  | "amber"
  | "emerald"
  | "teal"
  | "blue"
  | "violet"
  | "rose"
  | "brown"
  | "mono";

export type SocialPlatform =
  | "instagram"
  | "youtube"
  | "github"
  | "x"
  | "linkedin"
  | "threads"
  | "website";

export interface SocialLinkItem {
  id: string;
  userId: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  position: number;
  isActive: boolean;
}

export interface ProfileData {
  userId: string;
  displayName: string;
  nickname: string;
  bio: string;
  avatarUrl?: string;
  avatarInitials: string;
  email: string;
  themePreset: ThemePreset;
  accentColor: AccentPreset;
  showContactCta: boolean;
}

export interface AnalyticsEvent {
  id: string;
  profileId: string;
  linkId: string | null;
  eventType: "page_view" | "link_click";
  referrer: string;
  createdAt: string;
}

export interface DailyStatItem {
  date: string;
  totalClicks: number;
  uniqueClicks: number;
}

export const DEFAULT_USER_ID = "user_hanyang_dev";
export const DEFAULT_DISPLAY_NAME = "hanyang_dev";

export const DEFAULT_PROFILE: ProfileData = {
  userId: DEFAULT_USER_ID,
  displayName: DEFAULT_DISPLAY_NAME,
  nickname: "장현동",
  bio: "사용자 중심의 프로덕트를 만들고 기록하는 개발자예요",
  avatarInitials: "HY",
  email: "hyeodongjang@gmail.com",
  themePreset: "light",
  accentColor: "blue",
  showContactCta: true,
};

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "social-ig",
    userId: DEFAULT_USER_ID,
    platform: "instagram",
    label: "Instagram",
    url: "https://instagram.com",
    position: 1,
    isActive: true,
  },
  {
    id: "social-yt",
    userId: DEFAULT_USER_ID,
    platform: "youtube",
    label: "YouTube",
    url: "https://youtube.com",
    position: 2,
    isActive: true,
  },
  {
    id: "social-gh",
    userId: DEFAULT_USER_ID,
    platform: "github",
    label: "GitHub",
    url: "https://github.com",
    position: 3,
    isActive: true,
  },
  {
    id: "social-x",
    userId: DEFAULT_USER_ID,
    platform: "x",
    label: "X",
    url: "https://x.com",
    position: 4,
    isActive: true,
  },
  {
    id: "social-in",
    userId: DEFAULT_USER_ID,
    platform: "linkedin",
    label: "LinkedIn",
    url: "https://linkedin.com",
    position: 5,
    isActive: true,
  },
];

export interface StoredLinkItem {
  id: string;
  userId: string;
  title: string;
  subtitle: string;
  href: string;
  category: LinkCategory;
  external?: boolean;
  emailAddress?: string;
  order: number;
  isActive: boolean;
  clickCount: number;
  totalClicks: number;
  uniqueClicks: number;
  createdAt: string;
  updatedAt: string;
}

export interface MyLinkStateSnapshot {
  profile: ProfileData;
  links: StoredLinkItem[];
  socialLinks: SocialLinkItem[];
  customCategories: CustomCategoryItem[];
  preferences: UserPreferences;
  isLoadingLinks: boolean;
  linksError: string | null;
}

export const DEFAULT_CATEGORIES: readonly CategoryOptionItem[] = [
  { id: "dev", name: "개발", iconName: "code-2", isDefault: true, order: 1 },
  { id: "project", name: "프로젝트", iconName: "folder-kanban", isDefault: true, order: 2 },
  { id: "contact", name: "연락", iconName: "mail", isDefault: true, order: 3 },
];

export const CATEGORY_LABELS: Record<string, string> = {
  all: "전체",
  dev: "개발",
  project: "프로젝트",
  contact: "연락",
};

export const ACCENT_PRESETS: Record<
  AccentPreset,
  { label: string; light: string; dark: string; weakLight: string; weakDark: string }
> = {
  red: {
    label: "토스 레드",
    light: "oklch(0.641 0.208 21)",
    dark: "oklch(0.665 0.205 21)",
    weakLight: "oklch(0.958 0.022 21)",
    weakDark: "oklch(0.295 0.065 21)",
  },
  orange: {
    label: "웜 오렌지",
    light: "oklch(0.680 0.180 48)",
    dark: "oklch(0.730 0.175 48)",
    weakLight: "oklch(0.960 0.028 52)",
    weakDark: "oklch(0.300 0.055 48)",
  },
  amber: {
    label: "골드 앰버",
    light: "oklch(0.645 0.160 82)",
    dark: "oklch(0.760 0.155 82)",
    weakLight: "oklch(0.962 0.028 85)",
    weakDark: "oklch(0.300 0.055 82)",
  },
  emerald: {
    label: "에메랄드",
    light: "oklch(0.550 0.155 158)",
    dark: "oklch(0.630 0.160 158)",
    weakLight: "oklch(0.955 0.025 158)",
    weakDark: "oklch(0.280 0.055 158)",
  },
  teal: {
    label: "오션 틸",
    light: "oklch(0.565 0.135 202)",
    dark: "oklch(0.665 0.135 202)",
    weakLight: "oklch(0.956 0.022 202)",
    weakDark: "oklch(0.285 0.050 202)",
  },
  blue: {
    label: "토스 블루",
    light: "oklch(0.620 0.191 258)",
    dark: "oklch(0.630 0.192 258)",
    weakLight: "oklch(0.959 0.020 250)",
    weakDark: "oklch(0.300 0.062 267)",
  },
  violet: {
    label: "바이올렛",
    light: "oklch(0.560 0.195 285)",
    dark: "oklch(0.650 0.190 285)",
    weakLight: "oklch(0.955 0.025 285)",
    weakDark: "oklch(0.285 0.060 285)",
  },
  rose: {
    label: "로즈 핑크",
    light: "oklch(0.610 0.195 348)",
    dark: "oklch(0.690 0.185 348)",
    weakLight: "oklch(0.958 0.024 348)",
    weakDark: "oklch(0.295 0.062 348)",
  },
  brown: {
    label: "웜 브라운",
    light: "oklch(0.535 0.073 39)",
    dark: "oklch(0.659 0.097 41)",
    weakLight: "oklch(0.956 0.016 40)",
    weakDark: "oklch(0.290 0.032 39)",
  },
  mono: {
    label: "모노",
    light: "oklch(0.237 0.020 258)",
    dark: "oklch(0.919 0.001 286)",
    weakLight: "oklch(0.945 0.005 248)",
    weakDark: "oklch(0.320 0.015 285)",
  },
};

/**
 * Validate external/internal URLs to block javascript: and data: schemes.
 */
export function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("#") || trimmed.startsWith("/")) return true;
  if (trimmed.startsWith("mailto:")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Validate user-entered external URLs (http:// or https:// only).
 */
export function isValidHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
}

function normalizeComparableUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    return parsed.href.replace(/\/+$/, "").toLowerCase();
  } catch {
    return trimmed.toLowerCase();
  }
}

/**
 * Check whether the given title or URL already exists in the user's links.
 */
export function checkDuplicateLinkInStorage(
  userId: string,
  title: string,
  href: string,
  excludeLinkId?: string,
): { duplicateTitle: boolean; duplicateHref: boolean } {
  const links =
    typeof window !== "undefined" ? ensureMemoryStore().links : [];
  const userLinks = links.filter(
    (link) =>
      (!excludeLinkId || link.id !== excludeLinkId) &&
      (link.userId === userId ||
        (userId === DEFAULT_USER_ID && link.userId === "anonymous")),
  );
  const normalizedTitle = title.trim().toLowerCase();
  const normalizedHref = normalizeComparableUrl(href);

  return {
    duplicateTitle:
      Boolean(normalizedTitle) &&
      userLinks.some((link) => link.title.trim().toLowerCase() === normalizedTitle),
    duplicateHref:
      Boolean(normalizedHref) &&
      userLinks.some((link) => normalizeComparableUrl(link.href) === normalizedHref),
  };
}

/**
 * Validate whether an avatar URL is a safe http(s) URL or raster image Data URL.
 */
export function isSafeAvatarUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  return isValidHttpUrl(trimmed);
}

/**
 * Normalize displayName string from route param (e.g. "/홍길동" or "/%ED%99%8D%EA%B8%B8%EB%8F%99").
 */
export function normalizeDisplayName(rawDisplayName: string): string {
  try {
    return decodeURIComponent(rawDisplayName).trim();
  } catch {
    return rawDisplayName.trim();
  }
}

function toTimestampMs(value: unknown): number {
  if (typeof value === "string") {
    const ms = Date.parse(value);
    return Number.isNaN(ms) ? 0 : ms;
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (value && typeof value === "object") {
    const maybeTimestamp = value as {
      toDate?: () => Date;
      seconds?: number;
    };
    if (typeof maybeTimestamp.toDate === "function") {
      return maybeTimestamp.toDate().getTime();
    }
    if (typeof maybeTimestamp.seconds === "number") {
      return maybeTimestamp.seconds * 1000;
    }
  }
  return 0;
}

function toIsoDateString(value: unknown, fallback: string): string {
  if (typeof value === "string" && value.trim()) {
    const ms = Date.parse(value);
    return Number.isNaN(ms) ? value : new Date(ms).toISOString();
  }
  const ms = toTimestampMs(value);
  return ms > 0 ? new Date(ms).toISOString() : fallback;
}

export function compareLinksByCreatedAtDesc(
  a: Pick<StoredLinkItem, "createdAt" | "order">,
  b: Pick<StoredLinkItem, "createdAt" | "order">,
): number {
  const diff = toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt);
  if (diff !== 0) return diff;
  return a.order - b.order;
}

interface InMemoryStoreState {
  activeUserId: string | null;
  profiles: Record<string, ProfileData>;
  links: StoredLinkItem[];
  socialLinks: SocialLinkItem[];
  customCategories: CustomCategoryItem[];
  preferences: UserPreferences;
  analyticsEvents: AnalyticsEvent[];
  isLoadingLinks: boolean;
  linksError: string | null;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  deletedDefaultCategories: [],
};

function createInitialMemoryState(): InMemoryStoreState {
  return {
    activeUserId: null,
    profiles: { [DEFAULT_USER_ID]: { ...DEFAULT_PROFILE } },
    links: [],
    socialLinks: DEFAULT_SOCIAL_LINKS.map((item) => ({ ...item })),
    customCategories: [],
    preferences: { ...DEFAULT_PREFERENCES },
    analyticsEvents: [],
    isLoadingLinks: false,
    linksError: null,
  };
}

let memoryStore: InMemoryStoreState | null = null;

function ensureMemoryStore(): InMemoryStoreState {
  if (!memoryStore) {
    memoryStore = createInitialMemoryState();
  }
  return memoryStore;
}

function getActiveWorkspaceUserId(explicitUserId?: string): string {
  if (explicitUserId && explicitUserId !== DEFAULT_USER_ID) {
    return explicitUserId;
  }
  const store = typeof window !== "undefined" ? ensureMemoryStore() : null;
  return store?.activeUserId ?? explicitUserId ?? "anonymous";
}

export interface AuthUserSummary {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export function buildInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "ML";
  return trimmed.slice(0, 2).toUpperCase();
}

const RESERVED_DISPLAY_NAMES = new Set([
  "api",
  "login",
  "logout",
  "admin",
  "settings",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  DEFAULT_DISPLAY_NAME,
]);

const URL_SAFE_HANDLE_REGEX = /^[a-z0-9._-]{1,60}$/;

function sanitizeDisplayNameCandidate(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "_")
    .replace(/^[._-]+|[._-]+$/g, "")
    .slice(0, 50);
}

function buildDisplayNameFromAuth(authUser: AuthUserSummary): string {
  const emailPrefix = authUser.email?.split("@")[0] ?? "";
  const sanitizedEmailPrefix = sanitizeDisplayNameCandidate(emailPrefix);
  if (sanitizedEmailPrefix.length >= 2) {
    if (RESERVED_DISPLAY_NAMES.has(sanitizedEmailPrefix)) {
      return `${sanitizedEmailPrefix}_${authUser.uid.slice(0, 4).toLowerCase()}`;
    }
    return sanitizedEmailPrefix;
  }

  return `user_${authUser.uid.slice(0, 6).toLowerCase()}`;
}

function buildDisplayNameCandidates(baseHandle: string, uid: string): string[] {
  const shortUid4 = uid.slice(0, 4).toLowerCase();
  const shortUid6 = uid.slice(0, 6).toLowerCase();
  const shortUid10 = uid.slice(0, 10).toLowerCase();
  const safeBase = sanitizeDisplayNameCandidate(baseHandle) || `user_${shortUid6}`;

  const rawCandidates = [
    ...(RESERVED_DISPLAY_NAMES.has(safeBase) ? [] : [safeBase]),
    `${safeBase.slice(0, 50)}_${shortUid4}`,
    `${safeBase.slice(0, 48)}_${shortUid6}`,
    `user_${shortUid10}`,
  ];

  return Array.from(new Set(rawCandidates));
}

export function syncAuthenticatedUserProfile(authUser: AuthUserSummary): ProfileData {
  const store = ensureMemoryStore();
  const existing = store.profiles[authUser.uid];
  const rawNickname =
    authUser.displayName?.trim() ||
    authUser.email?.split("@")[0]?.trim() ||
    existing?.nickname ||
    "사용자";
  const nickname = rawNickname.slice(0, 20);
  const displayName = existing?.displayName || buildDisplayNameFromAuth(authUser);

  const mergedProfile: ProfileData = {
    userId: authUser.uid,
    displayName,
    nickname,
    bio: existing?.bio || "나만의 링크 허브를 관리하고 있어요",
    avatarUrl: authUser.photoURL ?? existing?.avatarUrl,
    avatarInitials: buildInitials(nickname),
    email: authUser.email ?? existing?.email ?? "",
    themePreset: existing?.themePreset ?? "light",
    accentColor: existing?.accentColor ?? "blue",
    showContactCta: existing?.showContactCta ?? true,
  };

  store.activeUserId = authUser.uid;
  store.profiles = {
    ...store.profiles,
    [authUser.uid]: mergedProfile,
  };
  if (!store.socialLinks.some((item) => item.userId === authUser.uid)) {
    store.socialLinks = [
      ...store.socialLinks,
      ...normalizeFirestoreSocialLinks(authUser.uid, undefined),
    ];
  }
  store.isLoadingLinks = true;
  store.linksError = null;
  emitMyLinkChange();

  if (typeof window !== "undefined") {
    const profileDocRef = getUserProfileDoc(authUser.uid);
    void runTransaction(db, async (tx) => {
      const docSnap = await tx.get(profileDocRef);

      if (docSnap.exists()) {
        const data = docSnap.data() as Record<string, unknown>;
        const existingDisplayName =
          typeof data.displayName === "string" && data.displayName.trim().length > 0
            ? data.displayName.trim()
            : typeof data.username === "string" && data.username.trim().length > 0
              ? data.username.trim()
              : "";
        const hasDisplayName =
          typeof data.displayName === "string" && data.displayName.trim().length > 0;
        const hasUsernameField = "username" in data;

        if (existingDisplayName) {
          const normalizedHandle = existingDisplayName.toLowerCase();
          if (URL_SAFE_HANDLE_REGEX.test(normalizedHandle) && !RESERVED_DISPLAY_NAMES.has(normalizedHandle)) {
            const handleRef = getDisplayNameDoc(normalizedHandle);
            const handleSnap = await tx.get(handleRef);
            if (!handleSnap.exists()) {
              tx.set(handleRef, {
                uid: authUser.uid,
                displayName: existingDisplayName,
                createdAt: serverTimestamp(),
              });
            }
          }

          if (!hasDisplayName || hasUsernameField) {
            const updatePayload: Record<string, unknown> = {
              updatedAt: serverTimestamp(),
            };
            if (!hasDisplayName) {
              updatePayload.displayName = existingDisplayName;
            }
            if (hasUsernameField) {
              updatePayload.username = deleteField();
            }
            tx.set(profileDocRef, updatePayload, { merge: true });
          }

          return existingDisplayName;
        }
      }

      const candidates = buildDisplayNameCandidates(mergedProfile.displayName, authUser.uid);
      let chosenDisplayName = candidates[candidates.length - 1];
      let chosenHandleRef = getDisplayNameDoc(chosenDisplayName);
      let chosenHandleAlreadyExists = false;

      for (const candidate of candidates) {
        const handleRef = getDisplayNameDoc(candidate);
        const handleSnap = await tx.get(handleRef);
        const ownerUid = handleSnap.exists()
          ? (handleSnap.data() as Record<string, unknown>).uid
          : null;

        if (!handleSnap.exists() || ownerUid === authUser.uid) {
          chosenDisplayName = candidate;
          chosenHandleRef = handleRef;
          chosenHandleAlreadyExists = handleSnap.exists();
          break;
        }
      }

      if (!chosenHandleAlreadyExists) {
        tx.set(chosenHandleRef, {
          uid: authUser.uid,
          displayName: chosenDisplayName,
          createdAt: serverTimestamp(),
        });
      }

      const existingDocData = docSnap.exists()
        ? (docSnap.data() as Record<string, unknown>)
        : null;

      tx.set(
        profileDocRef,
        {
          uid: authUser.uid,
          displayName: chosenDisplayName,
          nickname: mergedProfile.nickname,
          bio: mergedProfile.bio,
          email: mergedProfile.email,
          avatarUrl: mergedProfile.avatarUrl ?? null,
          avatarInitials: mergedProfile.avatarInitials,
          themePreset: mergedProfile.themePreset,
          accentColor: mergedProfile.accentColor,
          showContactCta: mergedProfile.showContactCta,
          ...(existingDocData && "username" in existingDocData
            ? { username: deleteField() }
            : {}),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      return chosenDisplayName;
    })
      .then((confirmedDisplayName) => {
        if (!confirmedDisplayName) return;
        const currentStore = ensureMemoryStore();
        const currentProfile = currentStore.profiles[authUser.uid];
        if (currentProfile && currentProfile.displayName !== confirmedDisplayName) {
          currentStore.profiles = {
            ...currentStore.profiles,
            [authUser.uid]: {
              ...currentProfile,
              displayName: confirmedDisplayName,
            },
          };
          emitMyLinkChange();
        }
      })
      .catch((error) => {
        console.error("[MyLink] Failed to sync user profile to Firestore:", error);
      });
  }

  return mergedProfile;
}

export function clearAuthenticatedWorkspace(): void {
  if (typeof window === "undefined") return;
  const store = ensureMemoryStore();
  store.activeUserId = null;
  store.links = [];
  store.customCategories = [];
  store.preferences = { ...DEFAULT_PREFERENCES };
  store.isLoadingLinks = false;
  store.linksError = null;
  emitMyLinkChange();
}

/**
 * Load profile & links from the in-memory store, seeding with Mock Data if empty.
 */
export function loadOrSeedMyLinkData(
  displayName: string = DEFAULT_DISPLAY_NAME,
): { found: boolean; snapshot: MyLinkStateSnapshot } {
  const normalizedTarget = normalizeDisplayName(displayName);
  const targetLower = normalizedTarget.toLowerCase();

  if (typeof window === "undefined") {
    return {
      found: targetLower === DEFAULT_DISPLAY_NAME,
      snapshot: {
        profile: { ...DEFAULT_PROFILE },
        links: [],
        socialLinks: DEFAULT_SOCIAL_LINKS.map((item) => ({ ...item })),
        customCategories: [],
        preferences: { ...DEFAULT_PREFERENCES },
        isLoadingLinks: true,
        linksError: null,
      },
    };
  }

  const store = ensureMemoryStore();
  const activeProfile =
    store.activeUserId && targetLower === DEFAULT_DISPLAY_NAME
      ? store.profiles[store.activeUserId]
      : undefined;
  const matchedProfile =
    activeProfile ??
    Object.values(store.profiles).find(
      (p) => p.displayName.toLowerCase() === targetLower,
    );

  if (!matchedProfile) {
    return {
      found: false,
      snapshot: {
        profile: { ...DEFAULT_PROFILE },
        links: [],
        socialLinks: DEFAULT_SOCIAL_LINKS.map((item) => ({ ...item })),
        customCategories: [],
        preferences: { ...DEFAULT_PREFERENCES },
        isLoadingLinks: false,
        linksError: null,
      },
    };
  }

  const userLinks = store.links
    .filter(
      (l) =>
        l.userId === matchedProfile.userId ||
        (matchedProfile.userId === DEFAULT_USER_ID && l.userId === "anonymous"),
    )
    .sort(compareLinksByCreatedAtDesc);

  const existingSocials = store.socialLinks
    .filter((s) => s.userId === matchedProfile.userId)
    .sort((a, b) => a.position - b.position);
  const userSocials =
    existingSocials.length > 0
      ? existingSocials
      : normalizeFirestoreSocialLinks(matchedProfile.userId, undefined);

  return {
    found: true,
    snapshot: {
      profile: matchedProfile,
      links: userLinks,
      socialLinks: userSocials,
      customCategories: store.customCategories,
      preferences: store.preferences,
      isLoadingLinks: store.isLoadingLinks,
      linksError: store.linksError,
    },
  };
}

export interface MyLinkLoadResult {
  found: boolean;
  snapshot: MyLinkStateSnapshot;
}

const listeners = new Set<() => void>();
let cachedResultKey: string | null = null;
let cachedResult: MyLinkLoadResult | null = null;

export function subscribeMyLinkStorage(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emitMyLinkChange(): void {
  cachedResult = null;
  for (const listener of listeners) {
    listener();
  }
}

const SERVER_FALLBACK_SNAPSHOT: MyLinkStateSnapshot = {
  profile: DEFAULT_PROFILE,
  links: [],
  socialLinks: DEFAULT_SOCIAL_LINKS,
  customCategories: [],
  preferences: DEFAULT_PREFERENCES,
  isLoadingLinks: true,
  linksError: null,
};

const SERVER_FOUND_RESULT: MyLinkLoadResult = {
  found: true,
  snapshot: SERVER_FALLBACK_SNAPSHOT,
};

const SERVER_NOT_FOUND_RESULT: MyLinkLoadResult = {
  found: false,
  snapshot: SERVER_FALLBACK_SNAPSHOT,
};

export function getMyLinkServerSnapshot(
  displayName: string = DEFAULT_DISPLAY_NAME,
): MyLinkLoadResult {
  const normalized = normalizeDisplayName(displayName).toLowerCase();
  return normalized === DEFAULT_DISPLAY_NAME
    ? SERVER_FOUND_RESULT
    : SERVER_NOT_FOUND_RESULT;
}

export function getMyLinkClientSnapshot(
  displayName: string = DEFAULT_DISPLAY_NAME,
): MyLinkLoadResult {
  const key = normalizeDisplayName(displayName);
  if (cachedResult && cachedResultKey === key) {
    return cachedResult;
  }
  cachedResultKey = key;
  cachedResult = loadOrSeedMyLinkData(key);
  return cachedResult;
}

function buildProfilePatch(
  current: ProfileData,
  patch: Partial<ProfileData>,
): { nextProfile: ProfileData; firestorePayload: Record<string, unknown> } {
  const nextNickname =
    typeof patch.nickname === "string" ? patch.nickname.trim() : current.nickname;
  const nextAvatarInitials =
    patch.avatarInitials ??
    (typeof patch.nickname === "string"
      ? buildInitials(nextNickname)
      : current.avatarInitials);

  const nextProfile: ProfileData = {
    ...current,
    ...patch,
    nickname: nextNickname,
    avatarInitials: nextAvatarInitials,
  };

  const firestorePayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if ("displayName" in patch) firestorePayload.displayName = nextProfile.displayName;
  if ("nickname" in patch) {
    firestorePayload.nickname = nextProfile.nickname;
    firestorePayload.avatarInitials = nextProfile.avatarInitials;
  }
  if ("bio" in patch) firestorePayload.bio = nextProfile.bio;
  if ("email" in patch) firestorePayload.email = nextProfile.email;
  if ("avatarUrl" in patch) {
    firestorePayload.avatarUrl = nextProfile.avatarUrl ?? null;
  }
  if ("avatarInitials" in patch) {
    firestorePayload.avatarInitials = nextProfile.avatarInitials;
  }
  if ("themePreset" in patch) firestorePayload.themePreset = nextProfile.themePreset;
  if ("accentColor" in patch) firestorePayload.accentColor = nextProfile.accentColor;
  if ("showContactCta" in patch) {
    firestorePayload.showContactCta = nextProfile.showContactCta;
  }

  return { nextProfile, firestorePayload };
}

/**
 * Save updated profile settings (such as themePreset or accentColor) to the in-memory store.
 */
export function updateProfileInStorage(
  userId: string,
  patch: Partial<ProfileData>,
): ProfileData | null {
  if (typeof window === "undefined") return null;
  const store = ensureMemoryStore();

  const current = store.profiles[userId];
  if (!current) return null;

  const { nextProfile, firestorePayload } = buildProfilePatch(current, patch);
  store.profiles = {
    ...store.profiles,
    [userId]: nextProfile,
  };
  emitMyLinkChange();

  if (store.activeUserId === userId) {
    void setDoc(getUserProfileDoc(userId), firestorePayload, { merge: true }).catch(
      (error) => {
        console.error("[MyLink] Failed to persist profile update:", error);
      },
    );
  }

  return nextProfile;
}

/**
 * Persist profile edits to Firestore and update the in-memory store upon completion.
 */
export async function saveProfileToFirestore(
  userId: string,
  patch: Partial<ProfileData>,
): Promise<ProfileData> {
  if (typeof window === "undefined") {
    throw new Error("브라우저 환경에서만 프로필을 저장할 수 있어요.");
  }

  const store = ensureMemoryStore();
  const current = store.profiles[userId];
  if (!current) {
    throw new Error("프로필 정보를 찾을 수 없어요.");
  }

  const { nextProfile, firestorePayload } = buildProfilePatch(current, patch);

  if (store.activeUserId === userId) {
    await setDoc(getUserProfileDoc(userId), firestorePayload, { merge: true });
  }

  store.profiles = {
    ...store.profiles,
    [userId]: nextProfile,
  };
  emitMyLinkChange();

  return nextProfile;
}

/**
 * Optimistically apply profile edits to the in-memory store immediately,
 * persist to Firestore in the background, and roll back on failure.
 */
export function saveProfileOptimistically(
  userId: string,
  patch: Partial<ProfileData>,
): { optimisticProfile: ProfileData; persistence: Promise<ProfileData> } {
  if (typeof window === "undefined") {
    throw new Error("브라우저 환경에서만 프로필을 저장할 수 있어요.");
  }

  const store = ensureMemoryStore();
  const previousProfile = store.profiles[userId];
  if (!previousProfile) {
    throw new Error("프로필 정보를 찾을 수 없어요.");
  }

  const { nextProfile, firestorePayload } = buildProfilePatch(previousProfile, patch);

  store.profiles = {
    ...store.profiles,
    [userId]: nextProfile,
  };
  emitMyLinkChange();

  const persistence =
    store.activeUserId === userId
      ? setDoc(getUserProfileDoc(userId), firestorePayload, { merge: true })
          .then(() => nextProfile)
          .catch((error) => {
            const latestStore = ensureMemoryStore();
            latestStore.profiles = {
              ...latestStore.profiles,
              [userId]: previousProfile,
            };
            emitMyLinkChange();
            throw error;
          })
      : Promise.resolve(nextProfile);

  return { optimisticProfile: nextProfile, persistence };
}

/**
 * Optimistically update a single social link URL in the in-memory store,
 * persist the user's socialLinks array to Firestore, and roll back on failure.
 */
export function saveSocialLinkOptimistically(
  userId: string,
  socialId: string,
  rawUrl: string,
): { optimisticSocialLinks: SocialLinkItem[]; persistence: Promise<SocialLinkItem[]> } {
  if (typeof window === "undefined") {
    throw new Error("브라우저 환경에서만 소셜 링크를 저장할 수 있어요.");
  }

  const store = ensureMemoryStore();
  const previousSocialLinks = store.socialLinks;
  const currentUserSocials = store.socialLinks
    .filter((item) => item.userId === userId)
    .sort((a, b) => a.position - b.position);
  const baseUserSocials =
    currentUserSocials.length > 0
      ? currentUserSocials
      : normalizeFirestoreSocialLinks(userId, undefined);

  const trimmedUrl = rawUrl.trim();
  const hasTarget = baseUserSocials.some((item) => item.id === socialId);
  if (!hasTarget) {
    throw new Error("수정할 소셜 링크를 찾을 수 없어요.");
  }

  const nextUserSocials = baseUserSocials.map((item) =>
    item.id === socialId
      ? {
          ...item,
          url: trimmedUrl,
          isActive: trimmedUrl.length > 0,
        }
      : item,
  );

  store.socialLinks = [
    ...store.socialLinks.filter((item) => item.userId !== userId),
    ...nextUserSocials,
  ];
  emitMyLinkChange();

  const persistence =
    store.activeUserId === userId
      ? setDoc(
          getUserProfileDoc(userId),
          {
            socialLinks: nextUserSocials,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        )
          .then(() => nextUserSocials)
          .catch((error) => {
            const latestStore = ensureMemoryStore();
            latestStore.socialLinks = previousSocialLinks;
            emitMyLinkChange();
            throw error;
          })
      : Promise.resolve(nextUserSocials);

  return { optimisticSocialLinks: nextUserSocials, persistence };
}

const CLICKED_LINKS_STORAGE_KEY = "clicked_links";
const CLICK_THROTTLE_MS = 1000;
const UNIQUE_CLICK_WINDOW_MS = 24 * 60 * 60 * 1000;
const recentLinkClickTimestamps = new Map<string, number>();

function readClickedLinksMap(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CLICKED_LINKS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const result: Record<string, number> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "number" && Number.isFinite(value)) {
        result[key] = value;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function shouldCountUniqueClickAndRecord(linkId: string, now: number): boolean {
  if (typeof window === "undefined") return false;
  try {
    const map = readClickedLinksMap();
    const lastClickedAt = map[linkId];
    if (
      typeof lastClickedAt === "number" &&
      now - lastClickedAt < UNIQUE_CLICK_WINDOW_MS
    ) {
      return false;
    }
    map[linkId] = now;
    window.localStorage.setItem(CLICKED_LINKS_STORAGE_KEY, JSON.stringify(map));
    return true;
  } catch {
    return false;
  }
}

/**
 * Record a link click in the in-memory store (optimistic, non-blocking).
 */
export function recordLinkClickInStorage(
  profileId: string,
  linkId: string,
  options?: { isUnique?: boolean },
): StoredLinkItem[] {
  if (typeof window === "undefined") return [];

  const store = ensureMemoryStore();
  const isUnique = options?.isUnique ?? false;

  const updatedLinks = store.links.map((link) => {
    if (
      link.id === linkId &&
      (link.userId === profileId ||
        (profileId === DEFAULT_USER_ID && link.userId === "anonymous"))
    ) {
      const prevTotal = link.totalClicks ?? link.clickCount ?? 0;
      const prevUnique = link.uniqueClicks ?? 0;
      return {
        ...link,
        clickCount: (link.clickCount ?? 0) + 1,
        totalClicks: prevTotal + 1,
        uniqueClicks: prevUnique + (isUnique ? 1 : 0),
        updatedAt: new Date().toISOString(),
      };
    }
    return link;
  });

  store.links = updatedLinks;

  const nextEvent: AnalyticsEvent = {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    profileId,
    linkId,
    eventType: "link_click",
    referrer: document.referrer || "direct",
    createdAt: new Date().toISOString(),
  };

  store.analyticsEvents = [...store.analyticsEvents.slice(-199), nextEvent];

  emitMyLinkChange();

  return updatedLinks
    .filter((l) => l.userId === profileId)
    .sort(compareLinksByCreatedAtDesc);
}

/**
 * Format a Date object into a local `YYYY-MM-DD` key.
 */
export function formatLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildRecentDateKeys(days: number): string[] {
  const keys: string[] = [];
  const today = new Date();
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const target = new Date(today);
    target.setDate(today.getDate() - offset);
    keys.push(formatLocalDateKey(target));
  }
  return keys;
}

/**
 * Atomically increment click counters in Firestore (`users/{uid}/links/{linkId}`)
 * and record daily aggregated click stats (`users/{uid}/dailyStats/{dateKey}`).
 */
export async function recordLinkClickInFirestore(
  userId: string,
  linkId: string,
  isUnique: boolean,
): Promise<void> {
  const uid = userId.trim();
  if (!uid || !linkId) return;

  const nowIso = new Date().toISOString();
  const dateKey = formatLocalDateKey();
  const linkDocRef = doc(getUserLinksCollection(uid), linkId);
  const dailyStatRef = doc(getUserDailyStatsCollection(uid), dateKey);

  await updateDoc(linkDocRef, {
    clickCount: increment(1),
    totalClicks: increment(1),
    ...(isUnique ? { uniqueClicks: increment(1) } : {}),
    updatedAt: nowIso,
    serverUpdatedAt: serverTimestamp(),
  });

  try {
    await updateDoc(dailyStatRef, {
      totalClicks: increment(1),
      ...(isUnique ? { uniqueClicks: increment(1) } : {}),
      updatedAt: nowIso,
      serverUpdatedAt: serverTimestamp(),
    });
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    if (code === "not-found" || code === "permission-denied") {
      try {
        await setDoc(dailyStatRef, {
          date: dateKey,
          totalClicks: 1,
          uniqueClicks: isUnique ? 1 : 0,
          updatedAt: nowIso,
          serverUpdatedAt: serverTimestamp(),
        });
      } catch (setError) {
        const setCode =
          typeof setError === "object" && setError !== null && "code" in setError
            ? String((setError as { code?: unknown }).code)
            : "";
        if (setCode === "permission-denied") {
          console.warn(
            "[MyLink] dailyStats write skipped (deploy firestore.rules to enable daily stats).",
          );
          return;
        }
        throw setError;
      }
    } else {
      throw error;
    }
  }
}

/**
 * Fetch daily click statistics for the last `days` days from `users/{uid}/dailyStats`,
 * filling missing dates with zeros in chronological order.
 */
export async function fetchDailyStatsFromFirestore(
  userId: string,
  days: 7 | 30 = 7,
): Promise<DailyStatItem[]> {
  const uid = userId.trim();
  const dateKeys = buildRecentDateKeys(days);
  if (!uid || dateKeys.length === 0) {
    return dateKeys.map((date) => ({ date, totalClicks: 0, uniqueClicks: 0 }));
  }

  const startDateKey = dateKeys[0];
  const statsQuery = query(
    getUserDailyStatsCollection(uid),
    where("date", ">=", startDateKey),
    orderBy("date", "asc"),
  );
  const snapshot = await getDocs(statsQuery);
  const byDate = new Map<string, DailyStatItem>();

  snapshot.forEach((docSnap) => {
    const data = docSnap.data() as Record<string, unknown>;
    const date = typeof data.date === "string" ? data.date : docSnap.id;
    const totalClicks =
      typeof data.totalClicks === "number" && Number.isFinite(data.totalClicks)
        ? Math.max(0, data.totalClicks)
        : 0;
    const uniqueClicks =
      typeof data.uniqueClicks === "number" && Number.isFinite(data.uniqueClicks)
        ? Math.max(0, data.uniqueClicks)
        : 0;
    byDate.set(date, { date, totalClicks, uniqueClicks });
  });

  return dateKeys.map(
    (date) => byDate.get(date) ?? { date, totalClicks: 0, uniqueClicks: 0 },
  );
}

/**
 * Track a link click with 1-second throttling, 24-hour localStorage unique detection,
 * optimistic memory update, and non-blocking Firestore atomic increment.
 */
export function trackLinkClick(
  profileId: string,
  linkId: string,
): { counted: boolean; isUnique: boolean } {
  if (typeof window === "undefined" || !profileId || !linkId) {
    return { counted: false, isUnique: false };
  }

  const now = Date.now();
  const prevTimestamp = recentLinkClickTimestamps.get(linkId);
  if (
    typeof prevTimestamp === "number" &&
    now - prevTimestamp < CLICK_THROTTLE_MS
  ) {
    return { counted: false, isUnique: false };
  }
  recentLinkClickTimestamps.set(linkId, now);

  const isUnique = shouldCountUniqueClickAndRecord(linkId, now);
  recordLinkClickInStorage(profileId, linkId, { isUnique });

  void recordLinkClickInFirestore(profileId, linkId, isUnique).catch((error) => {
    console.error("[MyLink] Failed to increment link clicks in Firestore:", error);
  });

  return { counted: true, isUnique };
}

export interface AddLinkInput {
  title: string;
  href: string;
  subtitle?: string;
  category: LinkCategory;
  external?: boolean;
}

function getUserProfileDoc(uid: string) {
  return doc(db, "users", uid);
}

function getDisplayNameDoc(handle: string) {
  return doc(db, "displayNames", handle.toLowerCase());
}

function getUserLinksCollection(uid: string) {
  return collection(db, "users", uid, "links");
}

function getUserDailyStatsCollection(uid: string) {
  return collection(db, "users", uid, "dailyStats");
}

function getUserCategoriesCollection(uid: string) {
  return collection(db, "users", uid, "categories");
}

function getUserPreferencesDoc(uid: string) {
  return doc(db, "users", uid, "meta", "preferences");
}

function upsertById<T extends { id: string }>(items: readonly T[], item: T): T[] {
  const exists = items.some((existing) => existing.id === item.id);
  return exists
    ? items.map((existing) => (existing.id === item.id ? item : existing))
    : [...items, item];
}

function dedupeById<T extends { id: string }>(items: readonly T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export function getActiveCategoryOptions(
  snapshot: Pick<MyLinkStateSnapshot, "customCategories" | "preferences">,
): CategoryOptionItem[] {
  const deletedSet = new Set(snapshot.preferences.deletedDefaultCategories);
  const activeDefaults = DEFAULT_CATEGORIES.filter((cat) => !deletedSet.has(cat.id));
  const customItems: CategoryOptionItem[] = [...snapshot.customCategories]
    .sort((a, b) => a.order - b.order || toTimestampMs(a.createdAt) - toTimestampMs(b.createdAt))
    .map((cat) => ({
      id: cat.id,
      name: cat.name,
      iconName: cat.iconName,
      isDefault: false,
      order: cat.order,
      createdAt: cat.createdAt,
    }));
  return dedupeById([...activeDefaults, ...customItems]);
}

export function isDuplicateCategoryName(
  rawName: string,
  activeCategories: readonly Pick<CategoryOptionItem, "name">[],
): boolean {
  const normalized = rawName.trim().toLowerCase();
  if (!normalized) return false;
  return activeCategories.some((cat) => cat.name.trim().toLowerCase() === normalized);
}

function buildNewLinkItem(
  userId: string,
  input: AddLinkInput,
  existingLinks: StoredLinkItem[],
): StoredLinkItem {
  const now = new Date().toISOString();
  const title = input.title.trim();
  const href = input.href.trim();
  const subtitle = (input.subtitle ?? "").trim().slice(0, 34);

  const maxOrder = existingLinks
    .filter((link) => link.userId === userId)
    .reduce((max, link) => Math.max(max, link.order), 0);

  return {
    id: `link_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId,
    title,
    subtitle,
    href,
    category: input.category,
    external: input.external ?? true,
    order: maxOrder + 1,
    isActive: true,
    clickCount: 0,
    totalClicks: 0,
    uniqueClicks: 0,
    createdAt: now,
    updatedAt: now,
  };
}

function upsertLinkInMemory(newItem: StoredLinkItem): void {
  if (typeof window === "undefined") return;
  const store = ensureMemoryStore();
  const exists = store.links.some((link) => link.id === newItem.id);
  const nextLinks = exists
    ? store.links.map((link) => (link.id === newItem.id ? newItem : link))
    : [newItem, ...store.links];
  store.links = nextLinks.sort(compareLinksByCreatedAtDesc);
  store.isLoadingLinks = false;
  store.linksError = null;
  emitMyLinkChange();
}

function removeLinkInMemory(linkId: string): void {
  if (typeof window === "undefined") return;
  const store = ensureMemoryStore();
  store.links = store.links.filter((link) => link.id !== linkId);
  store.isLoadingLinks = false;
  store.linksError = null;
  emitMyLinkChange();
}

/**
 * Add a new link item for the given user to the in-memory store and notify subscribers.
 */
export function addLinkToStorage(
  userId: string,
  input: AddLinkInput,
): StoredLinkItem {
  const store = typeof window !== "undefined" ? ensureMemoryStore() : null;
  const existingLinks = store ? store.links : [];
  const newItem = buildNewLinkItem(userId, input, existingLinks);

  if (store) {
    upsertLinkInMemory(newItem);
  }

  return newItem;
}

/**
 * Persist a new link item to Firestore (`users/{uid}/links`) and sync to the in-memory store.
 */
export async function addLinkToFirestore(
  userId: string,
  input: AddLinkInput,
): Promise<StoredLinkItem> {
  const uid = getActiveWorkspaceUserId(userId);
  const store = typeof window !== "undefined" ? ensureMemoryStore() : null;
  const existingLinks = store ? store.links : [];
  const newItem = buildNewLinkItem(uid, input, existingLinks);

  const linkDocRef = doc(getUserLinksCollection(uid), newItem.id);
  await setDoc(linkDocRef, {
    ...newItem,
    serverCreatedAt: serverTimestamp(),
  });

  if (store) {
    upsertLinkInMemory(newItem);
  }

  return newItem;
}

export interface UpdateLinkInput {
  title: string;
  href: string;
  subtitle?: string;
  category: LinkCategory;
}

/**
 * Update an existing link item in Firestore (`users/{uid}/links`) and sync to the in-memory store.
 */
export async function updateLinkInFirestore(
  existingItem: StoredLinkItem,
  updates: UpdateLinkInput,
): Promise<StoredLinkItem> {
  const uid = getActiveWorkspaceUserId(existingItem.userId);
  const now = new Date().toISOString();
  const title = updates.title.trim();
  const href = updates.href.trim();
  const subtitle = (updates.subtitle ?? "").trim().slice(0, 34);

  const updatedItem: StoredLinkItem = {
    ...existingItem,
    userId: uid,
    title,
    href,
    subtitle,
    category: updates.category,
    updatedAt: now,
  };

  const linkDocRef = doc(getUserLinksCollection(uid), existingItem.id);
  await updateDoc(linkDocRef, {
    title,
    href,
    subtitle,
    category: updates.category,
    updatedAt: now,
    serverUpdatedAt: serverTimestamp(),
  });

  upsertLinkInMemory(updatedItem);
  return updatedItem;
}

/**
 * Delete a link item from Firestore (`users/{uid}/links`) and sync to the in-memory store.
 */
export async function deleteLinkFromFirestore(
  linkId: string,
  userId?: string,
): Promise<void> {
  const uid = getActiveWorkspaceUserId(userId);
  const linkDocRef = doc(getUserLinksCollection(uid), linkId);
  await deleteDoc(linkDocRef);
  removeLinkInMemory(linkId);
}

/**
 * 새 사용자 정의 카테고리를 Firestore(`users/{uid}/categories`)에 저장하고 메모리 스토어를 갱신합니다.
 */
export async function addCategoryToFirestore(
  name: string,
  iconName: string,
  userId?: string,
): Promise<CustomCategoryItem> {
  const uid = getActiveWorkspaceUserId(userId);
  const store = typeof window !== "undefined" ? ensureMemoryStore() : null;
  const trimmedName = name.trim().slice(0, 20);
  const now = new Date().toISOString();
  const maxOrder = store
    ? store.customCategories.reduce((max, item) => Math.max(max, item.order), 0)
    : 0;

  const newCategory: CustomCategoryItem = {
    id: `cat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: trimmedName,
    iconName,
    order: maxOrder + 1,
    createdAt: now,
  };

  await setDoc(doc(getUserCategoriesCollection(uid), newCategory.id), {
    ...newCategory,
    serverCreatedAt: serverTimestamp(),
  });

  if (store) {
    store.customCategories = upsertById(store.customCategories, newCategory);
    emitMyLinkChange();
  }

  return newCategory;
}

/**
 * 카테고리를 Firestore에서 삭제(기본 카테고리는 preferences에 숨김 기록)하고,
 * deleteLinks가 true이면 해당 카테고리에 속한 링크들도 원자적으로 일괄 삭제합니다.
 */
export async function deleteCategoryFromFirestore(
  categoryId: string,
  isDefault: boolean,
  deleteLinks = true,
  userId?: string,
): Promise<void> {
  const uid = getActiveWorkspaceUserId(userId);
  const batch = writeBatch(db);

  if (isDefault) {
    batch.set(
      getUserPreferencesDoc(uid),
      { deletedDefaultCategories: arrayUnion(categoryId) },
      { merge: true },
    );
  } else {
    batch.delete(doc(getUserCategoriesCollection(uid), categoryId));
  }

  if (deleteLinks) {
    const store = typeof window !== "undefined" ? ensureMemoryStore() : null;
    const linkIdsToDelete = new Set<string>(
      store
        ? store.links
            .filter((link) => link.category === categoryId)
            .map((link) => link.id)
        : [],
    );

    const linksSnap = await getDocs(
      query(getUserLinksCollection(uid), where("category", "==", categoryId)),
    );
    linksSnap.forEach((docSnap) => {
      linkIdsToDelete.add(docSnap.id);
    });

    linkIdsToDelete.forEach((linkId) => {
      batch.delete(doc(getUserLinksCollection(uid), linkId));
    });
  }

  await batch.commit();

  if (typeof window !== "undefined") {
    const store = ensureMemoryStore();
    if (isDefault) {
      if (!store.preferences.deletedDefaultCategories.includes(categoryId)) {
        store.preferences = {
          ...store.preferences,
          deletedDefaultCategories: [
            ...store.preferences.deletedDefaultCategories,
            categoryId,
          ],
        };
      }
    } else {
      store.customCategories = store.customCategories.filter(
        (cat) => cat.id !== categoryId,
      );
    }
    if (deleteLinks) {
      store.links = store.links.filter((link) => link.category !== categoryId);
    }
    emitMyLinkChange();
  }
}

function normalizeFirestoreLink(
  id: string,
  data: Record<string, unknown>,
  fallbackUserId: string,
): StoredLinkItem | null {
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const href = typeof data.href === "string" ? data.href.trim() : "";
  if (!title || !href) return null;

  const category =
    typeof data.category === "string" && data.category.trim()
      ? data.category.trim()
      : "dev";

  const createdAt = toIsoDateString(
    data.createdAt ?? data.serverCreatedAt,
    new Date(0).toISOString(),
  );
  const updatedAt = toIsoDateString(data.updatedAt ?? data.serverCreatedAt, createdAt);

  return {
    id,
    userId: typeof data.userId === "string" && data.userId ? data.userId : fallbackUserId,
    title,
    subtitle: typeof data.subtitle === "string" ? data.subtitle : "",
    href,
    category,
    external: typeof data.external === "boolean" ? data.external : true,
    order: typeof data.order === "number" ? data.order : 999,
    isActive: typeof data.isActive === "boolean" ? data.isActive : true,
    clickCount: typeof data.clickCount === "number" ? data.clickCount : 0,
    totalClicks:
      typeof data.totalClicks === "number"
        ? data.totalClicks
        : typeof data.clickCount === "number"
          ? data.clickCount
          : 0,
    uniqueClicks: typeof data.uniqueClicks === "number" ? data.uniqueClicks : 0,
    createdAt,
    updatedAt,
  };
}

export interface SubscribeFirestoreLinksOptions {
  onLoaded?: () => void;
  onError?: (error: unknown) => void;
}

/**
 * Subscribe to Firestore `users/{uid}/links` and replace local links with remote data.
 */
export function subscribeFirestoreLinks(
  userId: string,
  options?: SubscribeFirestoreLinksOptions,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const uid = getActiveWorkspaceUserId(userId);
  let hasSettled = false;
  const markSettled = (err?: unknown) => {
    if (hasSettled) return;
    hasSettled = true;
    if (err) {
      options?.onError?.(err);
    } else {
      options?.onLoaded?.();
    }
  };

  const linksQuery = query(getUserLinksCollection(uid), orderBy("createdAt", "desc"));

  return onSnapshot(
    linksQuery,
    (snapshot) => {
      const store = ensureMemoryStore();
      const remoteLinks: StoredLinkItem[] = [];

      snapshot.forEach((docSnap) => {
        const parsed = normalizeFirestoreLink(
          docSnap.id,
          docSnap.data() as Record<string, unknown>,
          uid,
        );
        if (parsed) {
          remoteLinks.push(parsed);
        }
      });

      store.links = remoteLinks.sort(compareLinksByCreatedAtDesc);
      store.isLoadingLinks = false;
      store.linksError = null;
      emitMyLinkChange();
      markSettled();
    },
    (error) => {
      console.error("[MyLink] Firestore links subscription error:", error);
      const store = ensureMemoryStore();
      store.isLoadingLinks = false;
      store.linksError = "링크 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
      emitMyLinkChange();
      markSettled(error);
    },
  );
}

/**
 * Firestore 사용자 정의 카테고리(`users/{uid}/categories`)를 실시간 구독합니다.
 */
export function subscribeFirestoreCategories(userId: string): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const uid = getActiveWorkspaceUserId(userId);
  const categoriesQuery = query(
    getUserCategoriesCollection(uid),
    orderBy("order", "asc"),
  );

  return onSnapshot(
    categoriesQuery,
    (snapshot) => {
      const store = ensureMemoryStore();
      const remoteCategories: CustomCategoryItem[] = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Record<string, unknown>;
        const name = typeof data.name === "string" ? data.name.trim() : "";
        const iconName =
          typeof data.iconName === "string" ? data.iconName.trim() : "folder";
        if (!name) return;

        remoteCategories.push({
          id: docSnap.id,
          name,
          iconName,
          order: typeof data.order === "number" ? data.order : 999,
          createdAt: toIsoDateString(
            data.createdAt ?? data.serverCreatedAt,
            new Date(0).toISOString(),
          ),
        });
      });

      store.customCategories = remoteCategories;
      emitMyLinkChange();
    },
    (error) => {
      console.error("[MyLink] Firestore categories subscription error:", error);
    },
  );
}

/**
 * Firestore 기본 항목 삭제 상태(`users/{uid}/meta/preferences`)를 실시간 구독합니다.
 */
export function subscribeFirestorePreferences(userId: string): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const uid = getActiveWorkspaceUserId(userId);
  return onSnapshot(
    getUserPreferencesDoc(uid),
    (docSnap) => {
      const store = ensureMemoryStore();
      if (!docSnap.exists()) {
        store.preferences = { ...DEFAULT_PREFERENCES };
      } else {
        const data = docSnap.data() as Record<string, unknown>;
        store.preferences = {
          deletedDefaultCategories: Array.isArray(data.deletedDefaultCategories)
            ? data.deletedDefaultCategories.filter(
                (v): v is string => typeof v === "string",
              )
            : [],
        };
      }
      emitMyLinkChange();
    },
    (error) => {
      console.error("[MyLink] Firestore preferences subscription error:", error);
    },
  );
}

function normalizeFirestoreSocialLinks(
  userId: string,
  rawSocialLinks: unknown,
): SocialLinkItem[] {
  const rawList = Array.isArray(rawSocialLinks) ? rawSocialLinks : [];

  return DEFAULT_SOCIAL_LINKS.map((template) => {
    const matched = rawList.find((entry) => {
      if (!entry || typeof entry !== "object") return false;
      const record = entry as Record<string, unknown>;
      return record.platform === template.platform || record.id === template.id;
    }) as Record<string, unknown> | undefined;

    const rawUrl =
      matched && typeof matched.url === "string"
        ? matched.url.trim()
        : template.url.trim();

    const isActive =
      rawUrl.length > 0
        ? matched && typeof matched.isActive === "boolean"
          ? matched.isActive
          : true
        : false;

    return {
      ...template,
      userId,
      url: rawUrl,
      isActive,
    };
  });
}

function normalizeFirestoreProfile(
  uid: string,
  data: Record<string, unknown>,
  fallback?: ProfileData,
): ProfileData {
  const base = fallback ?? {
    ...DEFAULT_PROFILE,
    userId: uid,
    displayName: uid,
    nickname: "사용자",
    bio: "",
    avatarUrl: undefined,
    avatarInitials: "ML",
    email: "",
  };

  const nextDisplayName =
    typeof data.displayName === "string" && data.displayName.trim()
      ? data.displayName.trim()
      : base.displayName;

  const nextNickname =
    typeof data.nickname === "string" && data.nickname.trim()
      ? data.nickname.trim()
      : base.nickname;

  const nextAvatarUrl =
    data.avatarUrl === null
      ? undefined
      : typeof data.avatarUrl === "string" && data.avatarUrl.trim()
        ? data.avatarUrl.trim()
        : base.avatarUrl;

  const nextAvatarInitials =
    typeof data.avatarInitials === "string" && data.avatarInitials.trim()
      ? data.avatarInitials.trim()
      : buildInitials(nextNickname);

  return {
    ...base,
    userId: uid,
    displayName: nextDisplayName,
    nickname: nextNickname,
    avatarUrl: nextAvatarUrl,
    avatarInitials: nextAvatarInitials,
    ...(typeof data.bio === "string" ? { bio: data.bio } : {}),
    ...(typeof data.email === "string" ? { email: data.email } : {}),
    ...(typeof data.showContactCta === "boolean"
      ? { showContactCta: data.showContactCta }
      : {}),
    ...(data.themePreset === "light" || data.themePreset === "dark"
      ? { themePreset: data.themePreset }
      : {}),
    ...(typeof data.accentColor === "string" &&
    Object.prototype.hasOwnProperty.call(ACCENT_PRESETS, data.accentColor)
      ? { accentColor: data.accentColor as AccentPreset }
      : {}),
  };
}

export interface PublicProfileBundle {
  profile: ProfileData;
  links: StoredLinkItem[];
  socialLinks: SocialLinkItem[];
  customCategories: CustomCategoryItem[];
  preferences: UserPreferences;
}

/**
 * `displayName`으로 Firestore `users` 컬렉션을 검색하고,
 * 해당 유저의 `users/{userId}/links` 및 카테고리/설정을 함께 조회합니다.
 */
export async function fetchPublicProfileByDisplayName(
  rawDisplayName: string,
): Promise<PublicProfileBundle | null> {
  const targetName = normalizeDisplayName(rawDisplayName);
  if (!targetName) return null;

  let userId: string | null = null;
  let userData: Record<string, unknown> | null = null;

  const normalizedHandle = targetName.toLowerCase();
  if (URL_SAFE_HANDLE_REGEX.test(normalizedHandle)) {
    const handleSnap = await getDoc(getDisplayNameDoc(normalizedHandle));
    if (handleSnap.exists()) {
      const handleData = handleSnap.data() as Record<string, unknown>;
      if (typeof handleData.uid === "string" && handleData.uid.trim()) {
        const mappedUserSnap = await getDoc(getUserProfileDoc(handleData.uid.trim()));
        if (mappedUserSnap.exists()) {
          userId = mappedUserSnap.id;
          userData = mappedUserSnap.data() as Record<string, unknown>;
        }
      }
    }
  }

  if (!userId || !userData) {
    const usersRef = collection(db, "users");
    const userSnapshot = await getDocs(
      query(usersRef, where("displayName", "==", targetName), limit(1)),
    );

    if (userSnapshot.empty) {
      return null;
    }

    const userDoc = userSnapshot.docs[0];
    userId = userDoc.id;
    userData = userDoc.data() as Record<string, unknown>;
  }

  const profile = normalizeFirestoreProfile(userId, userData);

  const [linksSnap, categoriesSnap, prefsSnap] = await Promise.all([
    getDocs(query(getUserLinksCollection(userId), orderBy("createdAt", "desc"))),
    getDocs(query(getUserCategoriesCollection(userId), orderBy("order", "asc"))),
    getDoc(getUserPreferencesDoc(userId)),
  ]);

  const links: StoredLinkItem[] = [];
  linksSnap.forEach((docSnap) => {
    const parsed = normalizeFirestoreLink(
      docSnap.id,
      docSnap.data() as Record<string, unknown>,
      userId,
    );
    if (parsed) {
      links.push(parsed);
    }
  });

  const customCategories: CustomCategoryItem[] = [];
  categoriesSnap.forEach((docSnap) => {
    const data = docSnap.data() as Record<string, unknown>;
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const iconName =
      typeof data.iconName === "string" ? data.iconName.trim() : "folder";
    if (!name) return;

    customCategories.push({
      id: docSnap.id,
      name,
      iconName,
      order: typeof data.order === "number" ? data.order : 999,
      createdAt: toIsoDateString(
        data.createdAt ?? data.serverCreatedAt,
        new Date(0).toISOString(),
      ),
    });
  });

  const prefsData = prefsSnap.exists()
    ? (prefsSnap.data() as Record<string, unknown>)
    : null;
  const preferences: UserPreferences = {
    deletedDefaultCategories:
      prefsData && Array.isArray(prefsData.deletedDefaultCategories)
        ? prefsData.deletedDefaultCategories.filter(
            (v): v is string => typeof v === "string",
          )
        : [],
  };

  return {
    profile,
    links: links.sort(compareLinksByCreatedAtDesc),
    socialLinks: normalizeFirestoreSocialLinks(userId, userData.socialLinks),
    customCategories,
    preferences,
  };
}

/**
 * Firestore 유저 프로필 문서(`users/{uid}`)를 실시간 구독해 테마/소개 등을 동기화합니다.
 */
export function subscribeFirestoreProfile(userId: string): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const uid = getActiveWorkspaceUserId(userId);
  return onSnapshot(
    getUserProfileDoc(uid),
    (docSnap) => {
      if (!docSnap.exists()) return;
      const store = ensureMemoryStore();
      const current = store.profiles[uid];
      if (!current) return;

      const data = docSnap.data() as Record<string, unknown>;
      store.profiles = {
        ...store.profiles,
        [uid]: normalizeFirestoreProfile(uid, data, current),
      };
      const nextSocials = normalizeFirestoreSocialLinks(uid, data.socialLinks);
      store.socialLinks = [
        ...store.socialLinks.filter((item) => item.userId !== uid),
        ...nextSocials,
      ];
      emitMyLinkChange();
    },
    (error) => {
      console.error("[MyLink] Firestore profile subscription error:", error);
    },
  );
}

/**
 * 링크, 카테고리, 설정(preferences), 프로필을 모두 한 번에 구독하고 해제 함수를 반환합니다.
 */
export function subscribeFirestoreWorkspace(
  userId: string,
  options?: SubscribeFirestoreLinksOptions,
): () => void {
  const unsubLinks = subscribeFirestoreLinks(userId, options);
  const unsubCategories = subscribeFirestoreCategories(userId);
  const unsubPrefs = subscribeFirestorePreferences(userId);
  const unsubProfile = subscribeFirestoreProfile(userId);

  return () => {
    unsubLinks();
    unsubCategories();
    unsubPrefs();
    unsubProfile();
  };
}

/**
 * Reset profile appearance settings while keeping Firestore-synced links intact.
 */
export function resetMyLinkStorage(): MyLinkStateSnapshot {
  const store = ensureMemoryStore();
  store.profiles = { [DEFAULT_USER_ID]: { ...DEFAULT_PROFILE } };
  store.socialLinks = DEFAULT_SOCIAL_LINKS.map((item) => ({ ...item }));
  store.analyticsEvents = [];

  emitMyLinkChange();

  return {
    profile: store.profiles[DEFAULT_USER_ID],
    links: store.links,
    socialLinks: store.socialLinks,
    customCategories: store.customCategories,
    preferences: store.preferences,
    isLoadingLinks: store.isLoadingLinks,
    linksError: store.linksError,
  };
}
