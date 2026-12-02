import { Suspense } from "react";
import { LinkProfilePage } from "@/components/LinkProfilePage";
import { normalizeHandle } from "@/lib/mylinkStorage";

interface ProfileHandlePageProps {
  params: Promise<{ handle: string }>;
}

async function ProfileHandleContent({ params }: ProfileHandlePageProps) {
  const { handle } = await params;
  const username = normalizeHandle(handle);

  return <LinkProfilePage username={username} />;
}

export default function ProfileHandlePage({ params }: ProfileHandlePageProps) {
  return (
    <Suspense fallback={<LinkProfilePage />}>
      <ProfileHandleContent params={params} />
    </Suspense>
  );
}
