import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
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
export type AccentPreset = "blue" | "emerald" | "violet" | "orange" | "mono";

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
  username: string;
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

export const DEFAULT_USER_ID = "user_hanyang_dev";
export const DEFAULT_USERNAME = "hanyang_dev";

export const DEFAULT_PROFILE: ProfileData = {
  userId: DEFAULT_USER_ID,
  username: DEFAULT_USERNAME,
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
  blue: {
    label: "토스 블루",
    light: "oklch(0.620 0.191 258)",
    dark: "oklch(0.630 0.192 258)",
    weakLight: "oklch(0.959 0.020 250)",
    weakDark: "oklch(0.300 0.062 267)",
  },
  emerald: {
    label: "에메랄드",
    light: "oklch(0.550 0.155 158)",
    dark: "oklch(0.630 0.160 158)",
    weakLight: "oklch(0.955 0.025 158)",
    weakDark: "oklch(0.280 0.055 158)",
  },
  violet: {
    label: "바이올렛",
    light: "oklch(0.560 0.195 285)",
    dark: "oklch(0.650 0.190 285)",
    weakLight: "oklch(0.955 0.025 285)",
    weakDark: "oklch(0.285 0.060 285)",
  },
  orange: {
    label: "웜 오렌지",
    light: "oklch(0.680 0.180 48)",
    dark: "oklch(0.730 0.175 48)",
    weakLight: "oklch(0.960 0.028 52)",
    weakDark: "oklch(0.300 0.055 48)",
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
 * Normalize handle string from route param (e.g. "/@hanyang_dev" or "%40hanyang_dev").
 */
export function normalizeHandle(rawHandle: string): string {
  const decoded = decodeURIComponent(rawHandle).trim().toLowerCase();
  return decoded.startsWith("@") ? decoded.slice(1) : decoded;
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

function buildInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "ML";
  return trimmed.slice(0, 2).toUpperCase();
}

function buildUsernameFromAuth(authUser: AuthUserSummary): string {
  const emailPrefix = authUser.email?.split("@")[0] ?? "";
  const normalized = normalizeHandle(emailPrefix);
  if (normalized.length >= 3) {
    return normalized;
  }
  return `user_${authUser.uid.slice(0, 6).toLowerCase()}`;
}

export function syncAuthenticatedUserProfile(authUser: AuthUserSummary): ProfileData {
  const store = ensureMemoryStore();
  const existing = store.profiles[authUser.uid];
  const nickname =
    authUser.displayName?.trim() ||
    authUser.email?.split("@")[0]?.trim() ||
    existing?.nickname ||
    "사용자";
  const username = existing?.username || buildUsernameFromAuth(authUser);

  const mergedProfile: ProfileData = {
    userId: authUser.uid,
    username,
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
  store.isLoadingLinks = true;
  store.linksError = null;
  emitMyLinkChange();

  if (typeof window !== "undefined") {
    void setDoc(
      getUserProfileDoc(authUser.uid),
      {
        uid: authUser.uid,
        username: mergedProfile.username,
        nickname: mergedProfile.nickname,
        email: mergedProfile.email,
        avatarUrl: mergedProfile.avatarUrl ?? null,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    ).catch((error) => {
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
  username: string = DEFAULT_USERNAME,
): { found: boolean; snapshot: MyLinkStateSnapshot } {
  const normalizedTarget = normalizeHandle(username);

  if (typeof window === "undefined") {
    return {
      found: normalizedTarget === DEFAULT_USERNAME,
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
    store.activeUserId && normalizedTarget === DEFAULT_USERNAME
      ? store.profiles[store.activeUserId]
      : undefined;
  const matchedProfile =
    activeProfile ??
    Object.values(store.profiles).find(
      (p) => p.username.toLowerCase() === normalizedTarget,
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

  const userSocials = store.socialLinks
    .filter((s) => s.userId === matchedProfile.userId && s.isActive)
    .sort((a, b) => a.position - b.position);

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
  username: string = DEFAULT_USERNAME,
): MyLinkLoadResult {
  const normalized = normalizeHandle(username);
  return normalized === DEFAULT_USERNAME
    ? SERVER_FOUND_RESULT
    : SERVER_NOT_FOUND_RESULT;
}

export function getMyLinkClientSnapshot(
  username: string = DEFAULT_USERNAME,
): MyLinkLoadResult {
  const key = normalizeHandle(username);
  if (cachedResult && cachedResultKey === key) {
    return cachedResult;
  }
  cachedResultKey = key;
  cachedResult = loadOrSeedMyLinkData(key);
  return cachedResult;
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

  const updated = { ...current, ...patch };
  store.profiles = {
    ...store.profiles,
    [userId]: updated,
  };
  emitMyLinkChange();

  if (store.activeUserId === userId) {
    void setDoc(
      getUserProfileDoc(userId),
      {
        ...patch,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    ).catch((error) => {
      console.error("[MyLink] Failed to persist profile update:", error);
    });
  }

  return updated;
}

/**
 * Record a link click in the in-memory store (optimistic, non-blocking).
 */
export function recordLinkClickInStorage(
  profileId: string,
  linkId: string,
): StoredLinkItem[] {
  if (typeof window === "undefined") return [];

  const store = ensureMemoryStore();

  const updatedLinks = store.links.map((link) =>
    link.id === linkId &&
    (link.userId === profileId ||
      (profileId === DEFAULT_USER_ID && link.userId === "anonymous"))
      ? {
          ...link,
          clickCount: (link.clickCount ?? 0) + 1,
          updatedAt: new Date().toISOString(),
        }
      : link,
  );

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

function getUserLinksCollection(uid: string) {
  return collection(db, "users", uid, "links");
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
  await setDoc(
    linkDocRef,
    {
      ...updatedItem,
      serverUpdatedAt: serverTimestamp(),
    },
    { merge: true },
  );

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
        [uid]: {
          ...current,
          ...(typeof data.username === "string" && data.username.trim()
            ? { username: data.username.trim() }
            : {}),
          ...(typeof data.nickname === "string" && data.nickname.trim()
            ? { nickname: data.nickname.trim() }
            : {}),
          ...(typeof data.bio === "string" ? { bio: data.bio } : {}),
          ...(data.themePreset === "light" || data.themePreset === "dark"
            ? { themePreset: data.themePreset }
            : {}),
          ...(data.accentColor === "blue" ||
          data.accentColor === "emerald" ||
          data.accentColor === "violet" ||
          data.accentColor === "orange" ||
          data.accentColor === "mono"
            ? { accentColor: data.accentColor }
            : {}),
        },
      };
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
