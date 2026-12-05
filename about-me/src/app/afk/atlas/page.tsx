import type { Metadata } from "next";
import styles from "./page.module.css";
import Atlas from "./Atlas";
import { myfont, serif } from "../../fonts";

export const metadata: Metadata = {
  title: "Atlas",
  description: "JUYEAR가 지금까지 다녀온 곳들을 지구본 위에 모아둔 곳이에요.",
  alternates: { canonical: "/afk/atlas" },
};

export default function Page() {
  return (
    <div className={styles.page}>
      <div className={styles.titleSection}>
        <p className={`${styles.kicker} ${myfont.className}`}>어디든 좋아요</p>
        <h1 className={`${styles.title} ${serif.className}`}>다녀온 곳들</h1>
        <p className={styles.des}>제 여행 추억을 기록해봤어요.</p>
      </div>
      <Atlas />
    </div>
  );
}
