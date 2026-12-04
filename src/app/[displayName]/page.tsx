import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { LinkProfilePage } from "@/components/LinkProfilePage";
import {
  fetchPublicProfileByDisplayName,
  normalizeDisplayName,
} from "@/lib/mylinkStorage";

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
    return {
      title: "프로필을 찾을 수 없어요 | MyLink",
    };
  }

  return {
    title: `${bundle.profile.nickname} (@${bundle.profile.displayName}) | MyLink`,
    description: bundle.profile.bio || "MyLink 공개 프로필 페이지",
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
