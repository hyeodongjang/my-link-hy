import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { LinkProfilePage } from "@/components/LinkProfilePage";
import {
  fetchPublicProfileByDisplayName,
  normalizeDisplayName,
} from "@/lib/mylinkStorage";
import { SITE_NAME } from "@/lib/seo";

interface ProfileDisplayNamePageProps {
  params: Promise<{ displayName: string }>;
  searchParams: Promise<{ preview?: string }>;
}

const getCachedPublicProfile = cache(async (displayName: string) => {
  try {
    const bundle = await fetchPublicProfileByDisplayName(displayName);
    return { bundle, failed: false };
  } catch (error) {
    console.error("[MyLink] Server fetchPublicProfileByDisplayName failed:", error);
    return { bundle: null, failed: true };
  }
});

export async function generateMetadata({
  params,
}: ProfileDisplayNamePageProps): Promise<Metadata> {
  await connection();
  const { displayName: rawDisplayName } = await params;
  const displayName = normalizeDisplayName(rawDisplayName);
  const { bundle } = await getCachedPublicProfile(displayName);

  if (!bundle) {
    const notFoundTitle = "프로필을 찾을 수 없어요";
    const notFoundDescription =
      "요청하신 MyLink 공개 프로필이 존재하지 않거나 주소가 변경되었어요.";

    return {
      title: notFoundTitle,
      description: notFoundDescription,
      robots: {
        index: false,
        follow: false,
      },
      openGraph: {
        type: "website",
        locale: "ko_KR",
        siteName: SITE_NAME,
        title: `${notFoundTitle} | ${SITE_NAME}`,
        description: notFoundDescription,
      },
      twitter: {
        card: "summary_large_image",
        title: `${notFoundTitle} | ${SITE_NAME}`,
        description: notFoundDescription,
      },
    };
  }

  const profileHandle = bundle.profile.displayName || displayName;
  const nickname = bundle.profile.nickname || profileHandle;
  const profileTitle = `${nickname} (@${profileHandle})`;
  const fullTitle = `${profileTitle} | ${SITE_NAME}`;
  const profileDescription =
    bundle.profile.bio?.trim() ||
    `${nickname}님의 MyLink 공개 프로필 페이지에서 다양한 링크와 소셜 채널을 확인해 보세요.`;
  const canonicalPath = `/${encodeURIComponent(profileHandle)}`;

  return {
    title: profileTitle,
    description: profileDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "profile",
      locale: "ko_KR",
      siteName: SITE_NAME,
      url: canonicalPath,
      title: fullTitle,
      description: profileDescription,
      username: profileHandle,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: profileDescription,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

async function ProfileDisplayNameContent({
  params,
  searchParams,
}: ProfileDisplayNamePageProps) {
  await connection();
  const [{ displayName: rawDisplayName }, { preview }] = await Promise.all([
    params,
    searchParams,
  ]);
  const displayName = normalizeDisplayName(rawDisplayName);

  const { bundle: publicBundle, failed: needsClientFetch } =
    await getCachedPublicProfile(displayName);

  if (!needsClientFetch && !publicBundle) {
    notFound();
  }

  return (
    <LinkProfilePage
      displayName={publicBundle?.profile.displayName ?? displayName}
      publicBundle={publicBundle}
      isPreview={preview === "1"}
      needsClientPublicFetch={needsClientFetch}
    />
  );
}

export default function ProfileDisplayNamePage({
  params,
  searchParams,
}: ProfileDisplayNamePageProps) {
  return (
    <Suspense fallback={<LinkProfilePage isPublicLoading />}>
      <ProfileDisplayNameContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
