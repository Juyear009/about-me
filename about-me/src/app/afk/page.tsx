import type { Metadata } from "next";
import Scene from "./Scene";

export const metadata: Metadata = {
  title: "AFK",
  description:
    "키보드 밖의 JUYEAR. 읽은 책이랑 다녀온 곳들을 모아두는 작은 방이에요.",
  alternates: { canonical: "/afk" },
};

export default function Page() {
  return <Scene />;
}
