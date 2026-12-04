"use client";

import { useState } from "react";
import { Globe, Link as LinkIcon, Mail } from "lucide-react";
import {
  extractHostname,
  getDuckDuckGoFaviconUrl,
  getGoogleFaviconUrl,
  resolveBrandLogoKey,
  type BrandLogoKey,
} from "@/lib/siteLogo";

interface SiteLogoProps {
  href: string;
  emailAddress?: string;
  title?: string;
  className?: string;
}

function BrandLogoSvg({
  brand,
  className,
}: {
  brand: BrandLogoKey;
  className: string;
}) {
  switch (brand) {
    case "naver-blog":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#03C75A" />
          <path
            d="M8 7.2v9.6h2.2v-1c.5.7 1.3 1.2 2.4 1.2 2 0 3.4-1.5 3.4-3.6s-1.4-3.6-3.4-3.6c-1.1 0-1.9.5-2.4 1.2V7.2H8Zm4.2 4.3c1 0 1.7.8 1.7 1.9s-.7 1.9-1.7 1.9-1.7-.8-1.7-1.9.7-1.9 1.7-1.9Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "naver":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#03C75A" />
          <path
            d="M14.2 12.6 9.6 6.5H6.5v11h3.3v-6.1l4.6 6.1h3.1v-11h-3.3v6.1Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58Z"
            fill="#FF0000"
          />
          <path d="m9.75 15.02 5.75-3.02-5.75-3.02v6.04Z" fill="#FFFFFF" />
        </svg>
      );
    case "kakao":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#FEE500" />
          <path
            d="M12 6.6c-3.5 0-6.3 2.2-6.3 4.9 0 1.7 1.1 3.2 2.8 4.1l-.7 2.6c-.1.2.2.4.4.3l3-2c.3 0 .5.1.8.1 3.5 0 6.3-2.2 6.3-4.9S15.5 6.6 12 6.6Z"
            fill="#3C1E1E"
          />
        </svg>
      );
    case "google":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.3Z"
            fill="#4285F4"
          />
          <path
            d="M12 22c2.7 0 5-.9 6.7-2.5l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.9v2.6C4.6 19.7 8 22 12 22Z"
            fill="#34A853"
          />
          <path
            d="M6.2 13.7c-.2-.6-.3-1.1-.3-1.7s.1-1.2.3-1.7V7.7H2.9C2.3 9 2 10.4 2 12s.3 3 .9 4.3l3.3-2.6Z"
            fill="#FBBC05"
          />
          <path
            d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8 2 4.6 4.3 2.9 7.7l3.3 2.6C7 7.8 9.3 6 12 6Z"
            fill="#EA4335"
          />
        </svg>
      );
    case "github":
      return (
        <svg
          viewBox="0 0 24 24"
          className={`${className} text-[var(--grey-900)]`}
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
          />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F58529" />
              <stop offset="50%" stopColor="#DD2A7B" />
              <stop offset="100%" stopColor="#515BD4" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#ig-grad)" />
          <rect
            x="6"
            y="6"
            width="12"
            height="12"
            rx="3.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.7"
          />
          <circle
            cx="12"
            cy="12"
            r="2.8"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.7"
          />
          <circle cx="15.8" cy="8.2" r="0.9" fill="#FFFFFF" />
        </svg>
      );
    case "x":
      return (
        <svg
          viewBox="0 0 24 24"
          className={`${className} text-[var(--grey-900)]`}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4.5" fill="#0A66C2" />
          <path
            d="M7.5 10.2v7.3H5.2v-7.3h2.3ZM6.35 6.5a1.35 1.35 0 1 1 0 2.7 1.35 1.35 0 0 1 0-2.7ZM18.8 13.1v4.4h-2.3v-4.1c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.4-.1.7v4.1h-2.3s0-6.6 0-7.3h2.3v1c.3-.5.9-1.2 2.1-1.2 1.5 0 2.9 1 2.9 3.1Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "notion":
      return (
        <svg
          viewBox="0 0 24 24"
          className={`${className} text-[var(--grey-900)]`}
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="3.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M8.5 16.5V7.5h1.8l3.7 5.7V7.5h1.6v9h-1.8l-3.7-5.7v5.7H8.5Z"
            fill="currentColor"
          />
        </svg>
      );
    case "velog":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#20C997" />
          <path
            d="M7.6 7.5h2.5l2 6.8 2-6.8h2.3l-3.1 9h-2.6l-3.1-9Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "tistory":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="6.5" cy="7" r="2.1" fill="#FF5A4A" />
          <circle cx="12" cy="7" r="2.1" fill="#FF5A4A" />
          <circle cx="17.5" cy="7" r="2.1" fill="#FF5A4A" />
          <circle cx="12" cy="12.2" r="2.1" fill="#FF5A4A" />
          <circle cx="12" cy="17.4" r="2.1" fill="#FF5A4A" />
        </svg>
      );
  }
}

function ExternalFaviconImage({
  hostname,
  title,
  className,
}: {
  hostname: string;
  title?: string;
  className: string;
}) {
  const [stage, setStage] = useState<"google" | "duckduckgo" | "fallback">(
    "google",
  );

  if (stage === "fallback") {
    return (
      <Globe
        className={`${className} text-[var(--grey-600)]`}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    );
  }

  const src =
    stage === "google"
      ? getGoogleFaviconUrl(hostname)
      : getDuckDuckGoFaviconUrl(hostname);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={title ? `${title} 로고` : `${hostname} 로고`}
      className={`${className} rounded-[4px] object-contain`}
      referrerPolicy="no-referrer"
      decoding="async"
      onLoad={(e) => {
        if (stage !== "google") return;
        const img = e.currentTarget;
        // Google Favicon API는 파비콘이 없는 도메인에도 16x16 기본 지구본을 200 OK로 반환합니다.
        if (img.naturalWidth <= 16 && img.naturalHeight <= 16) {
          setStage("duckduckgo");
        }
      }}
      onError={() => {
        setStage((prev) => (prev === "google" ? "duckduckgo" : "fallback"));
      }}
    />
  );
}

/**
 * 링크 URL 도메인을 기반으로 공식 브랜드 SVG 또는 파비콘(Google -> DuckDuckGo -> Globe Fallback)을 표시합니다.
 */
export function SiteLogo({
  href,
  emailAddress,
  title,
  className = "size-6",
}: SiteLogoProps) {
  const trimmedHref = href.trim().toLowerCase();
  if (emailAddress || trimmedHref.startsWith("mailto:")) {
    return (
      <Mail
        className={`${className} text-[var(--mylink-accent)]`}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    );
  }

  const hostname = extractHostname(href);
  if (!hostname) {
    return (
      <LinkIcon
        className={`${className} text-[var(--grey-600)]`}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    );
  }

  const brandKey = resolveBrandLogoKey(hostname);
  if (brandKey) {
    return <BrandLogoSvg brand={brandKey} className={className} />;
  }

  return (
    <ExternalFaviconImage
      key={hostname}
      hostname={hostname}
      title={title}
      className={className}
    />
  );
}
