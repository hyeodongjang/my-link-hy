import type { Metadata } from "next";
import { StatsDashboard } from "@/components/StatsDashboard";
import { SITE_NAME } from "@/lib/seo";

const STATS_TITLE = "클릭 통계";
const STATS_FULL_TITLE = `${STATS_TITLE} | ${SITE_NAME}`;
const STATS_DESCRIPTION =
  "내 링크의 총 클릭수, 일별 클릭 추이, 링크별 및 카테고리별 통계를 한눈에 확인하세요.";

export const metadata: Metadata = {
  title: STATS_TITLE,
  description: STATS_DESCRIPTION,
  alternates: {
    canonical: "/stats",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE_NAME,
    url: "/stats",
    title: STATS_FULL_TITLE,
    description: STATS_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: STATS_FULL_TITLE,
    description: STATS_DESCRIPTION,
  },
};

export default function StatsPage() {
  return <StatsDashboard />;
}
