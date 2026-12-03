import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { MOCK_LINKS, type LinkCategory, type MockLinkItem } from "@/data/mockLinksApi";
import { db } from "@/lib/firebase";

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

export interface StoredLinkItem extends MockLinkItem {
  userId: string;
}

export interface MyLinkStateSnapshot {
  profile: ProfileData;
  links: StoredLinkItem[];
  socialLinks: SocialLinkItem[];
}

export const CATEGORY_LABELS: Record<"all" | LinkCategory, string> = {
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
    typeof window !== "undefined" ? ensureMemoryStore().links : getDefaultLinks();
  const userLinks = links.filter((link) => link.userId === userId);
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

function getDefaultLinks(): StoredLinkItem[] {
  return MOCK_LINKS.map((item) => ({
    ...item,
    userId: DEFAULT_USER_ID,
  }));
}

interface InMemoryStoreState {
  profiles: Record<string, ProfileData>;
  links: StoredLinkItem[];
  socialLinks: SocialLinkItem[];
  analyticsEvents: AnalyticsEvent[];
}

function createInitialMemoryState(): InMemoryStoreState {
  return {
    profiles: { [DEFAULT_USER_ID]: { ...DEFAULT_PROFILE } },
    links: getDefaultLinks(),
    socialLinks: DEFAULT_SOCIAL_LINKS.map((item) => ({ ...item })),
    analyticsEvents: [],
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
        links: getDefaultLinks(),
        socialLinks: DEFAULT_SOCIAL_LINKS.map((item) => ({ ...item })),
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
        links: getDefaultLinks(),
        socialLinks: DEFAULT_SOCIAL_LINKS.map((item) => ({ ...item })),
      },
    };
  }

  const userLinks = store.links
    .filter((l) => l.userId === matchedProfile.userId)
    .sort((a, b) => a.order - b.order);

  const userSocials = store.socialLinks
    .filter((s) => s.userId === matchedProfile.userId && s.isActive)
    .sort((a, b) => a.position - b.position);

  return {
    found: true,
    snapshot: {
      profile: matchedProfile,
      links: userLinks,
      socialLinks: userSocials,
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
  links: MOCK_LINKS.map((item) => ({
    ...item,
    userId: DEFAULT_USER_ID,
  })),
  socialLinks: DEFAULT_SOCIAL_LINKS,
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
  if (typeof window === "undefined") return getDefaultLinks();

  const store = ensureMemoryStore();

  const updatedLinks = store.links.map((link) =>
    link.id === linkId && link.userId === profileId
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
    .sort((a, b) => a.order - b.order);
}

export interface AddLinkInput {
  title: string;
  href: string;
  subtitle?: string;
  badge?: string;
  category: LinkCategory;
  iconType: StoredLinkItem["iconType"];
  external?: boolean;
}

export const FIRESTORE_LINKS_PATH = ["users", "anonymous", "links"] as const;

function getAnonymousLinksCollection() {
  return collection(db, ...FIRESTORE_LINKS_PATH);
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
  const badge = input.badge?.trim();

  const maxOrder = existingLinks
    .filter((link) => link.userId === userId)
    .reduce((max, link) => Math.max(max, link.order), 0);

  return {
    id: `link_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId,
    title,
    subtitle,
    href,
    ...(badge ? { badge } : {}),
    category: input.category,
    iconType: input.iconType,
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
  store.links = exists
    ? store.links.map((link) => (link.id === newItem.id ? newItem : link))
    : [...store.links, newItem];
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
  const existingLinks = store ? store.links : getDefaultLinks();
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
  const existingLinks = store ? store.links : getDefaultLinks();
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

function normalizeFirestoreLink(
  id: string,
  data: Record<string, unknown>,
  fallbackUserId: string,
): StoredLinkItem | null {
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const href = typeof data.href === "string" ? data.href.trim() : "";
  if (!title || !href) return null;

  const category =
    data.category === "dev" ||
    data.category === "project" ||
    data.category === "contact"
      ? data.category
      : "dev";

  const iconType =
    data.iconType === "compass" ||
    data.iconType === "github" ||
    data.iconType === "layers" ||
    data.iconType === "mail"
      ? data.iconType
      : "compass";

  const now = new Date().toISOString();

  return {
    id,
    userId: typeof data.userId === "string" && data.userId ? data.userId : fallbackUserId,
    title,
    subtitle: typeof data.subtitle === "string" ? data.subtitle : "",
    href,
    ...(typeof data.badge === "string" && data.badge.trim()
      ? { badge: data.badge.trim() }
      : {}),
    category,
    iconType,
    external: typeof data.external === "boolean" ? data.external : true,
    order: typeof data.order === "number" ? data.order : 999,
    isActive: typeof data.isActive === "boolean" ? data.isActive : true,
    clickCount: typeof data.clickCount === "number" ? data.clickCount : 0,
    createdAt: typeof data.createdAt === "string" ? data.createdAt : now,
    updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : now,
  };
}

/**
 * Subscribe to Firestore `users/anonymous/links` and merge remote links into the in-memory store.
 */
export function subscribeFirestoreLinks(
  userId: string = DEFAULT_USER_ID,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const linksQuery = query(getAnonymousLinksCollection(), orderBy("order", "asc"));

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

      const mergedById = new Map<string, StoredLinkItem>();
      for (const item of store.links) {
        mergedById.set(item.id, item);
      }
      for (const remoteItem of remoteLinks) {
        mergedById.set(remoteItem.id, remoteItem);
      }

      store.links = Array.from(mergedById.values()).sort(
        (a, b) => a.order - b.order,
      );
      emitMyLinkChange();
    },
    (error) => {
      console.error("[MyLink] Firestore links subscription error:", error);
    },
  );
}

/**
 * Reset all MyLink in-memory store data back to initial Mock Data.
 */
export function resetMyLinkStorage(): MyLinkStateSnapshot {
  const initialState = createInitialMemoryState();
  if (typeof window !== "undefined") {
    memoryStore = initialState;
  }

  emitMyLinkChange();

  return {
    profile: initialState.profiles[DEFAULT_USER_ID],
    links: initialState.links,
    socialLinks: initialState.socialLinks,
  };
}
