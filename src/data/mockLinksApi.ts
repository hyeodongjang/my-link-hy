import type { TossLinkItem } from "@/components/TossProfileInteractive";
import rawLinks from "./links.json";

export type LinkCategory = TossLinkItem["category"];

export interface MockLinkItem extends TossLinkItem {
  order: number;
  isActive: boolean;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface LinksApiMeta {
  total: number;
  filtered: number;
  categories: Record<LinkCategory, number>;
  timestamp: string;
}

export interface LinksApiResponse {
  success: boolean;
  data: MockLinkItem[];
  meta: LinksApiMeta;
}

export const MOCK_LINKS: MockLinkItem[] = rawLinks as MockLinkItem[];

export interface GetMockLinksOptions {
  category?: string | null;
  q?: string | null;
  includeInactive?: boolean;
}

/**
 * Build a backend-style Mock API response for the link directory.
 */
export function getMockLinksResponse(
  options: GetMockLinksOptions = {},
): LinksApiResponse {
  const { category, q, includeInactive = false } = options;
  const query = q?.trim().toLowerCase() ?? "";

  const baseItems = includeInactive
    ? MOCK_LINKS
    : MOCK_LINKS.filter((item) => item.isActive);

  const sortedItems = [...baseItems].sort((a, b) => a.order - b.order);

  const filteredItems = sortedItems.filter((item) => {
    const matchesCategory = !category || item.category === category;
    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.subtitle.toLowerCase().includes(query) ||
      (item.badge?.toLowerCase().includes(query) ?? false);

    return matchesCategory && matchesQuery;
  });

  const categories: Record<LinkCategory, number> = {
    dev: 0,
    project: 0,
    contact: 0,
  };

  for (const item of sortedItems) {
    categories[item.category] += 1;
  }

  return {
    success: true,
    data: filteredItems,
    meta: {
      total: sortedItems.length,
      filtered: filteredItems.length,
      categories,
      timestamp: new Date().toISOString(),
    },
  };
}
