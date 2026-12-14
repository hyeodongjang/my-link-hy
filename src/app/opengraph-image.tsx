import { ImageResponse } from "next/og";
import {
  OG_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  loadOgFonts,
} from "@/lib/og/ogTheme";
import { renderStandardOgImage } from "@/lib/og/ogTemplates";

export const alt = "MyLink | 내 모든 링크를 하나의 공간에";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  const fonts = await loadOgFonts();

  return new ImageResponse(
    renderStandardOgImage({
      title: "내 모든 링크를\n하나의 공간에",
      description:
        "흩어진 소셜 채널과 포트폴리오를 한 페이지에 깔끔하게 모아 공유해 보세요.",
      ctaLabel: "지금 시작하기",
      variant: "home",
    }),
    {
      ...size,
      fonts,
    },
  );
}
