import { ImageResponse } from "next/og";
import { connection } from "next/server";
import {
  fetchPublicProfileByDisplayName,
  normalizeDisplayName,
} from "@/lib/mylinkStorage";
import {
  OG_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  fetchLinkLogoDataUrl,
  fetchSafeAvatarDataUrl,
  loadOgFonts,
} from "@/lib/og/ogTheme";
import {
  getTopClickedLinks,
  renderProfileOgImage,
} from "@/lib/og/ogTemplates";

export const alt = "MyLink 공개 프로필";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_CONTENT_TYPE;

interface ProfileOgImageProps {
  params: Promise<{ displayName: string }>;
}

export default async function Image({ params }: ProfileOgImageProps) {
  await connection();
  const { displayName: rawDisplayName } = await params;
  const normalizedName = normalizeDisplayName(rawDisplayName) || "mylink";

  const [fonts, bundle] = await Promise.all([
    loadOgFonts(),
    fetchPublicProfileByDisplayName(normalizedName).catch(() => null),
  ]);

  if (!bundle) {
    return new ImageResponse(
      renderProfileOgImage({
        displayName: normalizedName,
        nickname: normalizedName,
        bio: "MyLink 공개 프로필 페이지에서 다양한 링크와 소셜 채널을 확인해 보세요.",
        avatarDataUrl: null,
        avatarInitials: normalizedName.slice(0, 2).toUpperCase(),
        themePreset: "light",
        accentColor: "blue",
        activeLinks: [],
        socialCount: 0,
        isFallback: true,
      }),
      {
        ...size,
        fonts,
      },
    );
  }

  const { profile, links, socialLinks } = bundle;
  const activeLinks = links.filter((link) => link.isActive !== false);
  const activeSocialCount = socialLinks.filter(
    (social) => social.isActive && social.url.trim().length > 0,
  ).length;
  const topLinks = getTopClickedLinks(activeLinks, 2);
  const [avatarDataUrl, logoEntries] = await Promise.all([
    fetchSafeAvatarDataUrl(profile.avatarUrl),
    Promise.all(
      topLinks.map(async (link) => [
        link.id,
        await fetchLinkLogoDataUrl(link.href, link.emailAddress),
      ] as const),
    ),
  ]);
  const linkLogos = Object.fromEntries(logoEntries);

  return new ImageResponse(
    renderProfileOgImage({
      displayName: profile.displayName || normalizedName,
      nickname: profile.nickname || profile.displayName || normalizedName,
      bio: profile.bio,
      avatarDataUrl,
      avatarInitials: profile.avatarInitials,
      themePreset: profile.themePreset,
      accentColor: profile.accentColor,
      activeLinks,
      linkLogos,
      socialCount: activeSocialCount,
    }),
    {
      ...size,
      fonts,
    },
  );
}
