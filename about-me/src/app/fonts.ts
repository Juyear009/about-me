import { Gowun_Batang } from "next/font/google";
import localFont from "next/font/local";

export const myfont = localFont({
  src: "../../public/fonts/NanumPen.ttf",
  display: "swap",
});

export const serif = Gowun_Batang({
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});
