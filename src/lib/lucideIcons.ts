import type dynamicIconImports from "lucide-react/dynamicIconImports";

export type LucideIconName = keyof typeof dynamicIconImports;
export type DynamicIconImporterMap = typeof dynamicIconImports;

const KEBAB_ICON_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * 검색어 입력 전 아이콘 피커에 기본으로 노출할 대표 아이콘 20개.
 */
export const FEATURED_LUCIDE_ICONS: readonly LucideIconName[] = [
  "code-2",
  "folder-kanban",
  "mail",
  "globe",
  "link",
  "star",
  "trophy",
  "book-open",
  "rocket",
  "briefcase",
  "sparkles",
  "heart",
  "palette",
  "terminal",
  "file-text",
  "video",
  "music",
  "camera",
  "graduation-cap",
  "compass",
];

const FEATURED_LUCIDE_ICON_SET = new Set<string>(FEATURED_LUCIDE_ICONS);

interface LucideIconCatalog {
  allNames: readonly LucideIconName[];
  remainingNames: readonly LucideIconName[];
  iconSet: Set<string>;
  importers: DynamicIconImporterMap;
}

let cachedCatalog: LucideIconCatalog | null = null;
let catalogPromise: Promise<LucideIconCatalog> | null = null;

/**
 * 전체 Lucide 아이콘 목록을 실제로 필요한 시점(피커 열기 / 커스텀 아이콘 렌더링)에
 * 비동기로 한 번만 로드하여 초기 페이지 번들 크기를 줄입니다.
 */
export async function loadLucideIconCatalog(): Promise<LucideIconCatalog> {
  if (cachedCatalog) {
    return cachedCatalog;
  }
  if (catalogPromise) {
    return catalogPromise;
  }

  catalogPromise = import("lucide-react/dynamicIconImports")
    .then((mod) => {
      const importers = mod.default;
      const allNames = Object.keys(importers) as LucideIconName[];
      const remainingNames = allNames.filter(
        (name) => !FEATURED_LUCIDE_ICON_SET.has(name),
      );
      const catalog: LucideIconCatalog = {
        allNames,
        remainingNames,
        iconSet: new Set<string>(allNames),
        importers,
      };
      cachedCatalog = catalog;
      return catalog;
    })
    .finally(() => {
      catalogPromise = null;
    });

  return catalogPromise;
}

export function isValidLucideIconName(name: string): name is LucideIconName {
  if (cachedCatalog) {
    return cachedCatalog.iconSet.has(name);
  }
  return KEBAB_ICON_NAME_RE.test(name);
}

/**
 * 영어 키워드로 전체 Lucide 아이콘 목록을 실시간 필터링합니다.
 * 검색어가 비어 있으면 대표 아이콘 20개를 반환합니다.
 */
export function searchLucideIcons(
  rawQuery: string,
  limit = Infinity,
  allNames?: readonly LucideIconName[],
): readonly LucideIconName[] {
  const q = rawQuery.trim().toLowerCase().replace(/\s+/g, "-");
  if (!q) {
    return FEATURED_LUCIDE_ICONS;
  }

  const sourceNames =
    allNames ?? cachedCatalog?.allNames ?? FEATURED_LUCIDE_ICONS;

  const startsWithMatches: LucideIconName[] = [];
  const includesMatches: LucideIconName[] = [];

  for (const name of sourceNames) {
    if (name === q) {
      startsWithMatches.unshift(name);
    } else if (name.startsWith(q)) {
      startsWithMatches.push(name);
    } else if (name.includes(q)) {
      includesMatches.push(name);
    }
    if (
      Number.isFinite(limit) &&
      startsWithMatches.length + includesMatches.length >= limit * 2
    ) {
      break;
    }
  }

  const combined = [...startsWithMatches, ...includesMatches];
  return Number.isFinite(limit) ? combined.slice(0, limit) : combined;
}

export function formatLucideIconLabel(name: string): string {
  return name
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}
