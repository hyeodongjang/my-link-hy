import { z } from "zod";
import { isSafeAvatarUrl, isValidHttpUrl } from "@/lib/mylinkStorage";
import {
  PROFILE_BIO_MAX_LENGTH,
  PROFILE_NICKNAME_MAX_LENGTH,
} from "@/lib/profileConstants";

export { PROFILE_BIO_MAX_LENGTH, PROFILE_NICKNAME_MAX_LENGTH };

export const SOCIAL_URL_ERROR_MESSAGE =
  "http:// 또는 https://로 시작하는 주소를 입력해 주세요.";

/**
 * Validate a social link URL. Empty strings (or whitespace-only) are allowed
 * to hide the social icon on the public profile page.
 */
export function validateSocialLinkUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  return isValidHttpUrl(trimmed) ? null : SOCIAL_URL_ERROR_MESSAGE;
}

export const profileFormSchema = z
  .object({
    nickname: z.string(),
    bio: z.string(),
    avatarUrl: z.string(),
  })
  .superRefine((values, ctx) => {
    const trimmedNickname = values.nickname.trim();
    if (!trimmedNickname) {
      ctx.addIssue({
        code: "custom",
        path: ["nickname"],
        message: "닉네임을 입력해 주세요.",
      });
    } else if (trimmedNickname.length > PROFILE_NICKNAME_MAX_LENGTH) {
      ctx.addIssue({
        code: "custom",
        path: ["nickname"],
        message: `닉네임은 ${PROFILE_NICKNAME_MAX_LENGTH}자 이하로 입력해 주세요.`,
      });
    }

    if (values.bio.length > PROFILE_BIO_MAX_LENGTH) {
      ctx.addIssue({
        code: "custom",
        path: ["bio"],
        message: `한 줄 소개는 ${PROFILE_BIO_MAX_LENGTH}자 이하로 입력해 주세요.`,
      });
    }

    const trimmedAvatarUrl = values.avatarUrl.trim();
    if (trimmedAvatarUrl && !isSafeAvatarUrl(trimmedAvatarUrl)) {
      ctx.addIssue({
        code: "custom",
        path: ["avatarUrl"],
        message: "http://, https:// 주소 또는 이미지 파일을 사용해 주세요.",
      });
    }
  });

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
