import dynamicIconImports from "lucide-react/dynamicIconImports";

export type LucideIconName = keyof typeof dynamicIconImports;

export const ALL_LUCIDE_ICON_NAMES: readonly LucideIconName[] = Object.keys(
  dynamicIconImports,
) as LucideIconName[];

const LUCIDE_ICON_SET = new Set<string>(ALL_LUCIDE_ICON_NAMES);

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
].filter((name): name is LucideIconName => LUCIDE_ICON_SET.has(name));

const FEATURED_LUCIDE_ICON_SET = new Set<string>(FEATURED_LUCIDE_ICONS);

/**
 * 추천 아이콘 20개를 제외한 나머지 전체 Lucide 아이콘 목록.
 */
export const REMAINING_LUCIDE_ICON_NAMES: readonly LucideIconName[] =
  ALL_LUCIDE_ICON_NAMES.filter((name) => !FEATURED_LUCIDE_ICON_SET.has(name));

export function isValidLucideIconName(name: string): name is LucideIconName {
  return LUCIDE_ICON_SET.has(name);
}

/**
 * 영어 키워드로 전체 Lucide 아이콘 목록을 실시간 필터링합니다.
 * 검색어가 비어 있으면 대표 아이콘 20개를 반환합니다.
 */
export function searchLucideIcons(
  rawQuery: string,
  limit = Infinity,
): readonly LucideIconName[] {
  const q = rawQuery.trim().toLowerCase().replace(/\s+/g, "-");
  if (!q) {
    return FEATURED_LUCIDE_ICONS;
  }

  const startsWithMatches: LucideIconName[] = [];
  const includesMatches: LucideIconName[] = [];

  for (const name of ALL_LUCIDE_ICON_NAMES) {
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
