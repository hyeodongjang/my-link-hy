export type BrandLogoKey =
  | "naver-blog"
  | "naver"
  | "youtube"
  | "kakao"
  | "google"
  | "github"
  | "instagram"
  | "x"
  | "linkedin"
  | "notion"
  | "velog"
  | "tistory";

/**
 * URL 문자열에서 정규화된 소문자 hostname을 추출합니다.
 * http/https 스킴이 아니거나 유효하지 않은 URL이면 null을 반환합니다.
 */
export function extractHostname(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.hostname ? parsed.hostname.toLowerCase() : null;
  } catch {
    return null;
  }
}

/**
 * 미리보기 문구 등에 표시할 깔끔한 도메인 문자열을 반환합니다.
 */
export function getDisplayDomain(hostname: string): string {
  return hostname.startsWith("www.") ? hostname.slice(4) : hostname;
}

function matchesDomain(hostname: string, domain: string): boolean {
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

/**
 * 서브도메인을 구분해 주요 서비스 브랜드 로고 키를 반환합니다.
 */
export function resolveBrandLogoKey(hostname: string): BrandLogoKey | null {
  const host = hostname.toLowerCase();

  // 서브도메인 우선 매칭 (blog.naver.com vs naver.com)
  if (matchesDomain(host, "blog.naver.com")) return "naver-blog";
  if (matchesDomain(host, "naver.com")) return "naver";

  if (matchesDomain(host, "youtube.com") || host === "youtu.be") {
    return "youtube";
  }
  if (matchesDomain(host, "kakao.com")) return "kakao";
  if (matchesDomain(host, "google.com") || matchesDomain(host, "google.co.kr")) {
    return "google";
  }
  if (matchesDomain(host, "github.com")) return "github";
  if (matchesDomain(host, "instagram.com")) return "instagram";
  if (matchesDomain(host, "x.com") || matchesDomain(host, "twitter.com")) {
    return "x";
  }
  if (matchesDomain(host, "linkedin.com")) return "linkedin";
  if (matchesDomain(host, "notion.so") || matchesDomain(host, "notion.site")) {
    return "notion";
  }
  if (matchesDomain(host, "velog.io")) return "velog";
  if (matchesDomain(host, "tistory.com")) return "tistory";

  return null;
}

/**
 * Google Favicon API(128px) URL을 생성합니다.
 */
export function getGoogleFaviconUrl(hostname: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=128`;
}

/**
 * DuckDuckGo Favicon API URL을 생성합니다.
 */
export function getDuckDuckGoFaviconUrl(hostname: string): string {
  return `https://icons.duckduckgo.com/ip3/${encodeURIComponent(hostname)}.ico`;
}
