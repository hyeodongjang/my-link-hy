import { z } from "zod";
import {
  checkDuplicateLinkInStorage,
  isValidHttpUrl,
  type CategoryOptionItem,
} from "@/lib/mylinkStorage";

/**
 * Create a Zod schema for link creation or inline editing.
 * When `excludeLinkId` is provided, the link being edited is excluded from duplicate title/URL checks.
 */
export const createLinkFormSchema = (userId: string, excludeLinkId?: string) =>
  z
    .object({
      title: z.string(),
      href: z.string(),
      subtitle: z.string(),
    })
    .superRefine((values, ctx) => {
      const trimmedTitle = values.title.trim();
      const trimmedHref = values.href.trim();

      const { duplicateTitle, duplicateHref } = checkDuplicateLinkInStorage(
        userId,
        trimmedTitle,
        trimmedHref,
        excludeLinkId,
      );

      if (!trimmedTitle) {
        ctx.addIssue({
          code: "custom",
          path: ["title"],
          message: "링크 제목을 입력해 주세요.",
        });
      } else if (trimmedTitle.length > 40) {
        ctx.addIssue({
          code: "custom",
          path: ["title"],
          message: "제목은 40자 이하로 입력해 주세요.",
        });
      } else if (duplicateTitle) {
        ctx.addIssue({
          code: "custom",
          path: ["title"],
          message: "이미 등록된 링크 제목이에요.",
        });
      }

      if (!trimmedHref || !isValidHttpUrl(trimmedHref)) {
        ctx.addIssue({
          code: "custom",
          path: ["href"],
          message: "http:// 또는 https://로 시작하는 주소를 입력해 주세요.",
        });
      } else if (duplicateHref) {
        ctx.addIssue({
          code: "custom",
          path: ["href"],
          message: "이미 등록된 URL이에요.",
        });
      }
    });

export type LinkFormValues = z.infer<ReturnType<typeof createLinkFormSchema>>;

/**
 * Find an existing category matching the given name (case-insensitive, trimmed).
 */
export function findMatchingCategoryByName(
  rawName: string,
  categories: readonly CategoryOptionItem[],
): CategoryOptionItem | undefined {
  const normalized = rawName.trim().toLowerCase();
  if (!normalized) return undefined;
  return categories.find((cat) => cat.name.trim().toLowerCase() === normalized);
}
