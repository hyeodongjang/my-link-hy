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
export type DefaultIconType = "github" | "mail" | "compass" | "layers";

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

export interface CustomIconOptionItem {
  id: string;
  iconName: string;
  label: string;
  order: number;
  createdAt: string;
}

export interface IconOptionItem {
  id: string;
  iconType: string;
  iconName?: string;
  label: string;
  isDefault: boolean;
}

export interface UserPreferences {
  deletedDefaultCategories: string[];
  deletedDefaultIcons: string[];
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
  iconType: string;
  iconName?: string;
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
  customIconOptions: CustomIconOptionItem[];
  preferences: UserPreferences;
  isLoadingLinks: boolean;
  linksError: string | null;
}

export const DEFAULT_CATEGORIES: readonly CategoryOptionItem[] = [
  { id: "dev", name: "개발", iconName: "code-2", isDefault: true, order: 1 },
  { id: "project", name: "프로젝트", iconName: "folder-kanban", isDefault: true, order: 2 },
  { id: "contact", name: "연락", iconName: "mail", isDefault: true, order: 3 },
];

export const DEFAULT_ICON_OPTIONS: readonly IconOptionItem[] = [
  { id: "compass", iconType: "compass", label: "웹/링크", isDefault: true },
  { id: "github", iconType: "github", label: "GitHub", isDefault: true },
  { id: "layers", iconType: "layers", label: "프로젝트", isDefault: true },
  { id: "mail", iconType: "mail", label: "메일", isDefault: true },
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
): { duplicateTitle: boolean; duplicateHref: boolean } {
  const links =
    typeof window !== "undefined" ? ensureMemoryStore().links : [];
  const userLinks = links.filter(
    (link) =>
      link.userId === userId ||
      (userId === DEFAULT_USER_ID && link.userId === "anonymous"),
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
  profiles: Record<string, ProfileData>;
  links: StoredLinkItem[];
  socialLinks: SocialLinkItem[];
  customCategories: CustomCategoryItem[];
  customIconOptions: CustomIconOptionItem[];
  preferences: UserPreferences;
  analyticsEvents: AnalyticsEvent[];
  isLoadingLinks: boolean;
  linksError: string | null;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  deletedDefaultCategories: [],
  deletedDefaultIcons: [],
};

function createInitialMemoryState(): InMemoryStoreState {
  return {
    profiles: { [DEFAULT_USER_ID]: { ...DEFAULT_PROFILE } },
    links: [],
    socialLinks: DEFAULT_SOCIAL_LINKS.map((item) => ({ ...item })),
    customCategories: [],
    customIconOptions: [],
    preferences: { ...DEFAULT_PREFERENCES },
    analyticsEvents: [],
    isLoadingLinks: true,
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
        customIconOptions: [],
        preferences: { ...DEFAULT_PREFERENCES },
        isLoadingLinks: true,
        linksError: null,
      },
    };
  }

  const store = ensureMemoryStore();
  const matchedProfile = Object.values(store.profiles).find(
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
        customIconOptions: [],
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
      customIconOptions: store.customIconOptions,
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
  customIconOptions: [],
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
  iconType: string;
  iconName?: string;
  external?: boolean;
}

export const FIRESTORE_LINKS_PATH = ["users", "anonymous", "links"] as const;
export const FIRESTORE_CATEGORIES_PATH = ["users", "anonymous", "categories"] as const;
export const FIRESTORE_ICON_OPTIONS_PATH = ["users", "anonymous", "iconOptions"] as const;
export const FIRESTORE_PREFERENCES_DOC_PATH = ["users", "anonymous", "meta", "preferences"] as const;

function getAnonymousLinksCollection() {
  return collection(db, ...FIRESTORE_LINKS_PATH);
}

function getAnonymousCategoriesCollection() {
  return collection(db, ...FIRESTORE_CATEGORIES_PATH);
}

function getAnonymousIconOptionsCollection() {
  return collection(db, ...FIRESTORE_ICON_OPTIONS_PATH);
}

function getAnonymousPreferencesDoc() {
  return doc(db, ...FIRESTORE_PREFERENCES_DOC_PATH);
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
  return [...activeDefaults, ...customItems];
}

export function getActiveIconOptions(
  snapshot: Pick<MyLinkStateSnapshot, "customIconOptions" | "preferences">,
): IconOptionItem[] {
  const deletedSet = new Set(snapshot.preferences.deletedDefaultIcons);
  const activeDefaults = DEFAULT_ICON_OPTIONS.filter((opt) => !deletedSet.has(opt.id));
  const customItems: IconOptionItem[] = [...snapshot.customIconOptions]
    .sort((a, b) => a.order - b.order || toTimestampMs(a.createdAt) - toTimestampMs(b.createdAt))
    .map((opt) => ({
      id: opt.id,
      iconType: "lucide",
      iconName: opt.iconName,
      label: opt.label,
      isDefault: false,
    }));
  return [...activeDefaults, ...customItems];
}

export function isDuplicateCategoryName(
  rawName: string,
  activeCategories: readonly Pick<CategoryOptionItem, "name">[],
): boolean {
  const normalized = rawName.trim().toLowerCase();
  if (!normalized) return false;
  return activeCategories.some((cat) => cat.name.trim().toLowerCase() === normalized);
}

export function isDuplicateIconLabel(
  rawLabel: string,
  activeIcons: readonly Pick<IconOptionItem, "label">[],
): boolean {
  const normalized = rawLabel.trim().toLowerCase();
  if (!normalized) return false;
  return activeIcons.some((icon) => icon.label.trim().toLowerCase() === normalized);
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
    iconType: input.iconType,
    ...(input.iconName ? { iconName: input.iconName } : {}),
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
 * Persist a new link item to Firestore (`users/anonymous/links`) and sync to the in-memory store.
 */
export async function addLinkToFirestore(
  userId: string,
  input: AddLinkInput,
): Promise<StoredLinkItem> {
  const store = typeof window !== "undefined" ? ensureMemoryStore() : null;
  const existingLinks = store ? store.links : [];
  const newItem = buildNewLinkItem(userId, input, existingLinks);

  const linkDocRef = doc(getAnonymousLinksCollection(), newItem.id);
  await setDoc(linkDocRef, {
    ...newItem,
    serverCreatedAt: serverTimestamp(),
  });

  if (store) {
    upsertLinkInMemory(newItem);
  }

  return newItem;
}

/**
 * 새 사용자 정의 카테고리를 Firestore(`users/anonymous/categories`)에 저장하고 메모리 스토어를 갱신합니다.
 */
export async function addCategoryToFirestore(
  name: string,
  iconName: string,
): Promise<CustomCategoryItem> {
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

  await setDoc(doc(getAnonymousCategoriesCollection(), newCategory.id), {
    ...newCategory,
    serverCreatedAt: serverTimestamp(),
  });

  if (store) {
    store.customCategories = [...store.customCategories, newCategory];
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
): Promise<void> {
  const batch = writeBatch(db);

  if (isDefault) {
    batch.set(
      getAnonymousPreferencesDoc(),
      { deletedDefaultCategories: arrayUnion(categoryId) },
      { merge: true },
    );
  } else {
    batch.delete(doc(getAnonymousCategoriesCollection(), categoryId));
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
      query(getAnonymousLinksCollection(), where("category", "==", categoryId)),
    );
    linksSnap.forEach((docSnap) => {
      linkIdsToDelete.add(docSnap.id);
    });

    linkIdsToDelete.forEach((linkId) => {
      batch.delete(doc(getAnonymousLinksCollection(), linkId));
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

/**
 * 사용자가 선택한 Lucide 아이콘 옵션을 Firestore(`users/anonymous/iconOptions`)에 저장합니다.
 */
export async function addIconOptionToFirestore(
  iconName: string,
  label: string,
): Promise<CustomIconOptionItem> {
  const store = typeof window !== "undefined" ? ensureMemoryStore() : null;
  const trimmedLabel = label.trim();
  const existing = store?.customIconOptions.find(
    (opt) => opt.label.trim().toLowerCase() === trimmedLabel.toLowerCase(),
  );
  if (existing) {
    return existing;
  }

  const now = new Date().toISOString();
  const maxOrder = store
    ? store.customIconOptions.reduce((max, item) => Math.max(max, item.order), 0)
    : 0;

  const newOption: CustomIconOptionItem = {
    id: `icon_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    iconName,
    label: trimmedLabel,
    order: maxOrder + 1,
    createdAt: now,
  };

  await setDoc(doc(getAnonymousIconOptionsCollection(), newOption.id), {
    ...newOption,
    serverCreatedAt: serverTimestamp(),
  });

  if (store) {
    store.customIconOptions = [...store.customIconOptions, newOption];
    emitMyLinkChange();
  }

  return newOption;
}

/**
 * 링크 카드 아이콘 선택 옵션을 Firestore에서 삭제(기본 아이콘은 preferences에 기록)합니다.
 */
export async function deleteIconOptionFromFirestore(
  optionId: string,
  isDefault: boolean,
): Promise<void> {
  if (isDefault) {
    await setDoc(
      getAnonymousPreferencesDoc(),
      { deletedDefaultIcons: arrayUnion(optionId) },
      { merge: true },
    );
  } else {
    await deleteDoc(doc(getAnonymousIconOptionsCollection(), optionId));
  }

  if (typeof window !== "undefined") {
    const store = ensureMemoryStore();
    if (isDefault) {
      if (!store.preferences.deletedDefaultIcons.includes(optionId)) {
        store.preferences = {
          ...store.preferences,
          deletedDefaultIcons: [...store.preferences.deletedDefaultIcons, optionId],
        };
      }
    } else {
      store.customIconOptions = store.customIconOptions.filter(
        (opt) => opt.id !== optionId,
      );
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

  const rawIconType = typeof data.iconType === "string" ? data.iconType.trim() : "";
  const rawIconName = typeof data.iconName === "string" ? data.iconName.trim() : "";

  const iconType = rawIconType || (rawIconName ? "lucide" : "compass");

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
    iconType,
    ...(rawIconName ? { iconName: rawIconName } : {}),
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
 * Subscribe to Firestore `users/anonymous/links` and replace local links with remote data.
 */
export function subscribeFirestoreLinks(
  userId: string = DEFAULT_USER_ID,
  options?: SubscribeFirestoreLinksOptions,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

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

  const linksQuery = query(getAnonymousLinksCollection(), orderBy("createdAt", "desc"));

  return onSnapshot(
    linksQuery,
    (snapshot) => {
      const store = ensureMemoryStore();
      const remoteLinks: StoredLinkItem[] = [];

      snapshot.forEach((docSnap) => {
        const parsed = normalizeFirestoreLink(
          docSnap.id,
          docSnap.data() as Record<string, unknown>,
          userId,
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
 * Firestore 사용자 정의 카테고리(`users/anonymous/categories`)를 실시간 구독합니다.
 */
export function subscribeFirestoreCategories(): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const categoriesQuery = query(
    getAnonymousCategoriesCollection(),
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
 * Firestore 사용자 추가 아이콘 옵션(`users/anonymous/iconOptions`)을 실시간 구독합니다.
 */
export function subscribeFirestoreIconOptions(): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const iconsQuery = query(
    getAnonymousIconOptionsCollection(),
    orderBy("order", "asc"),
  );

  return onSnapshot(
    iconsQuery,
    (snapshot) => {
      const store = ensureMemoryStore();
      const remoteIcons: CustomIconOptionItem[] = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Record<string, unknown>;
        const iconName =
          typeof data.iconName === "string" ? data.iconName.trim() : "";
        if (!iconName) return;
        const label =
          typeof data.label === "string" && data.label.trim()
            ? data.label.trim()
            : iconName;

        remoteIcons.push({
          id: docSnap.id,
          iconName,
          label,
          order: typeof data.order === "number" ? data.order : 999,
          createdAt: toIsoDateString(
            data.createdAt ?? data.serverCreatedAt,
            new Date(0).toISOString(),
          ),
        });
      });

      store.customIconOptions = remoteIcons;
      emitMyLinkChange();
    },
    (error) => {
      console.error("[MyLink] Firestore icon options subscription error:", error);
    },
  );
}

/**
 * Firestore 기본 항목 삭제 상태(`users/anonymous/meta/preferences`)를 실시간 구독합니다.
 */
export function subscribeFirestorePreferences(): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  return onSnapshot(
    getAnonymousPreferencesDoc(),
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
          deletedDefaultIcons: Array.isArray(data.deletedDefaultIcons)
            ? data.deletedDefaultIcons.filter(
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
 * 링크, 카테고리, 아이콘 옵션, 설정(preferences)을 모두 한 번에 구독하고 해제 함수를 반환합니다.
 */
export function subscribeFirestoreWorkspace(
  userId: string = DEFAULT_USER_ID,
  options?: SubscribeFirestoreLinksOptions,
): () => void {
  const unsubLinks = subscribeFirestoreLinks(userId, options);
  const unsubCategories = subscribeFirestoreCategories();
  const unsubIcons = subscribeFirestoreIconOptions();
  const unsubPrefs = subscribeFirestorePreferences();

  return () => {
    unsubLinks();
    unsubCategories();
    unsubIcons();
    unsubPrefs();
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
    customIconOptions: store.customIconOptions,
    preferences: store.preferences,
    isLoadingLinks: store.isLoadingLinks,
    linksError: store.linksError,
  };
}
