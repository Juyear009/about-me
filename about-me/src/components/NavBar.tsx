"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./NavBar.module.css";

const PAGES = [
  { href: "/project", label: "PROJECT" },
  { href: "/blog", label: "BLOG" },
  { href: "/certified", label: "CERTIFIED" },
];

const AFK_PAGES = [
  { href: "/afk/shelf", label: "SHELF" },
  { href: "/afk/atlas", label: "ATLAS" },
];

const GITHUB_URL = "https://github.com/Juyear009";
const CONTACT_URL =
  "https://mail.google.com/mail/?view=cm&fs=1&to=githubbruny@gmail.com&su=문의하기";

export default function NavBar() {
  const pathname = usePathname();

  if (pathname === "/afk" || pathname.startsWith("/afk/")) {
    return (
      <div className={`${styles.container} ${styles.afk}`}>
        <div className={styles.homeNav}>
          <Link href="/afk" prefetch>
            JUYEAR <span className={styles.afkMark}>afk</span>
          </Link>
        </div>
        <div className={styles.pageNav}>
          {AFK_PAGES.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              prefetch
              className={pathname === page.href ? styles.selectPage : ""}
            >
              {page.label}
            </Link>
          ))}
        </div>
        <div className={styles.supportNav}>
          <Link href="/" prefetch>
            <span className={styles.backArrow}>←</span> 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.homeNav}>
        {/* Link는 화면에 보이는 순간 해당 경로를 미리 받아둔다 */}
        <Link href="/" prefetch>
          ABOUT
        </Link>
      </div>
      <div className={styles.pageNav}>
        {PAGES.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            prefetch
            className={pathname === page.href ? styles.selectPage : ""}
          >
            {page.label}
          </Link>
        ))}
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          GITHUB
        </a>
      </div>
      <div className={styles.supportNav}>
        <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
          문의하기
        </a>
      </div>
    </div>
  );
}
