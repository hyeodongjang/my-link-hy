import type { Metadata } from "next";
import { NotFoundView } from "@/components/NotFoundView";

export const metadata: Metadata = {
  title: "페이지를 찾을 수 없어요",
  description:
    "요청하신 프로필이나 페이지가 존재하지 않거나 주소가 변경되었어요.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return <NotFoundView />;
}
