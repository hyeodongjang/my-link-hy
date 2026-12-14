export const SITE_NAME = "MyLink";
export const DEFAULT_TITLE = "MyLink | 내 모든 링크를 하나의 공간에";
export const DEFAULT_DESCRIPTION =
  "흩어진 소셜 채널과 포트폴리오를 한 페이지에 깔끔하게 모아 공유할 수 있는 링크 허브, MyLink입니다.";

const FALLBACK_SITE_URL = "http://localhost:3000";

function normalizeOrigin(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * 배포 환경 변수에서 사이트 기본 URL을 해석해 반환합니다.
 * metadataBase, sitemap, robots 등에서 일관된 절대 URL 생성에 사용합니다.
 */
export function getSiteUrl(): string {
  const envUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL;

  if (!envUrl) {
    return FALLBACK_SITE_URL;
  }

  try {
    return new URL(normalizeOrigin(envUrl)).origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export function getMetadataBase(): URL {
  return new URL(getSiteUrl());
}
