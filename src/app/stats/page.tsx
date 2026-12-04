import type { Metadata } from "next";
import { StatsDashboard } from "@/components/StatsDashboard";

export const metadata: Metadata = {
  title: "클릭 통계 | My Link",
  description: "내 링크의 총 클릭수, 일별 클릭 추이, 링크별 및 카테고리별 통계를 확인하세요.",
};

export default function StatsPage() {
  return <StatsDashboard />;
}
