import type { Metadata } from "next";
import styles from "./page.module.css";
import Shelf from "./Shelf";
import { myfont, serif } from "../../fonts";

export const metadata: Metadata = {
  title: "Shelf",
  description: "JUYEAR가 읽은 책과, 읽으면서 했던 생각을 적어둔 곳이에요.",
  alternates: { canonical: "/afk/shelf" },
};

export default function Page() {
  return (
    <div className={styles.page}>
      <div className={styles.titleSection}>
        <p className={`${styles.kicker} ${myfont.className}`}>틈틈이 읽어요</p>
        <h1 className={`${styles.title} ${serif.className}`}>읽은 책들</h1>
        <p className={styles.des}>읽으면서 했던 생각들을 짧게 적어뒀어요.</p>
      </div>
      <Shelf />
    </div>
  );
}
