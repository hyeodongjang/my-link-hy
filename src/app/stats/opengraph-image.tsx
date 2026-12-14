import { ImageResponse } from "next/og";
import {
  OG_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  loadOgFonts,
} from "@/lib/og/ogTheme";
import { renderStandardOgImage } from "@/lib/og/ogTemplates";

export const alt = "클릭 통계 | MyLink";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  const fonts = await loadOgFonts();

  return new ImageResponse(
    renderStandardOgImage({
      title: "한눈에 확인하는\n링크 클릭 통계",
      description:
        "총 조회수와 일별 클릭 추이, 인기 링크 순위와 카테고리 반응을 살펴보세요.",
      ctaLabel: "통계 살펴보기",
      variant: "stats",
    }),
    {
      ...size,
      fonts,
    },
  );
}
