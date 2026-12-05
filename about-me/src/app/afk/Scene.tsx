"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type KeyboardEvent } from "react";
import styles from "./page.module.css";
import { myfont, serif } from "../fonts";
import books from "@/data/books";

const seeded = (i: number, salt: number) => {
  let t = (i * 2654435761 + salt * 40503) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return Math.round((((t ^ (t >>> 14)) >>> 0) / 4294967296) * 1000) / 1000;
};

const RAIN = Array.from({ length: 48 }, (_, i) => ({
  x: 840 + seeded(i, 1) * 440,
  len: 18 + seeded(i, 2) * 16,
  dur: 0.7 + seeded(i, 3) * 0.5,
  delay: -seeded(i, 4) * 1.2,
}));

const DROPS = Array.from({ length: 11 }, (_, i) => ({
  x: 850 + seeded(i, 5) * 420,
  y: 140 + seeded(i, 6) * 200,
  r: 2 + seeded(i, 7) * 2.2,
  dur: 7 + seeded(i, 8) * 6,
  delay: -seeded(i, 9) * 10,
}));

const BUILDINGS = [
  { x: 836, w: 70, h: 120 },
  { x: 900, w: 46, h: 190 },
  { x: 950, w: 90, h: 140 },
  { x: 1046, w: 60, h: 210 },
  { x: 1110, w: 84, h: 160 },
  { x: 1198, w: 52, h: 230 },
  { x: 1246, w: 40, h: 130 },
];

const LIT = BUILDINGS.flatMap((b, bi) => {
  const cols = Math.max(1, Math.floor((b.w - 10) / 14));
  const rows = Math.max(1, Math.floor((b.h - 24) / 20));
  const left = b.x + (b.w - (cols * 14 - 8)) / 2;
  return Array.from({ length: cols * rows }, (_, k) => {
    const roll = seeded(bi * 97 + k, 10);
    return {
      x: left + (k % cols) * 14,
      y: 544 - b.h + 14 + Math.floor(k / cols) * 20,
      on: roll > 0.93,
      show: roll > 0.8,
    };
  }).filter((w) => w.show);
});

const STARS = Array.from({ length: 14 }, (_, i) => ({
  x: 846 + seeded(i, 13) * 430,
  y: 136 + seeded(i, 14) * 170,
  r: 0.8 + seeded(i, 15) * 1.2,
}));

const query = "(max-width: 768px)";
const subscribe = (notify: () => void) => {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", notify);
  return () => mq.removeEventListener("change", notify);
};

export default function Scene() {
  const router = useRouter();
  const [lampOn, setLampOn] = useState(true);
  const [raining, setRaining] = useState(true);
  const narrow = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
  const book = books[0];

  const go = (href: string) => () => router.push(href);
  const onKey = (action: () => void) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };
  const onLinkKey = (action: () => void) => (e: KeyboardEvent) => {
    if (e.key === "Enter") action();
  };

  return (
    <div
      className={`${styles.scene} ${lampOn ? "" : styles.dark} ${raining ? "" : styles.clear}`}
    >
      <div className={styles.copy}>
        <p className={`${styles.away} ${myfont.className}`}>
          지금은 자리에 없어요.
        </p>
        <h1 className={`${styles.title} ${serif.className}`}>
          키보드 밖의
          <br />
          JUYEAR
        </h1>
        <p className={styles.des}>
          볼일 있으면 책상 위에 두고 가세요.
          <br />
          아, 책이랑 엽서는 눌러봐도 돼요.
        </p>
        <nav className={styles.mobileLinks} aria-label="둘러보기">
          <Link href="/afk/shelf">읽은 책들 →</Link>
          <Link href="/afk/atlas">다녀온 곳들 →</Link>
        </nav>
      </div>

      <svg
        className={styles.art}
        viewBox={narrow ? "250 230 650 670" : "0 0 1600 900"}
        preserveAspectRatio="xMidYMax slice"
        aria-labelledby="scene-title"
      >
        <title id="scene-title">비 오는 밤, 스탠드가 켜진 책상</title>
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1c2721" />
            <stop offset="1" stopColor="#26342c" />
          </linearGradient>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0f1a21" />
            <stop offset="1" stopColor="#1d2f38" />
          </linearGradient>
          <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffd68a" stopOpacity="0.32" />
            <stop offset="1" stopColor="#ffd68a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe2a8" stopOpacity="0.5" />
            <stop offset="1" stopColor="#ffe2a8" stopOpacity="0.05" />
          </linearGradient>
          <radialGradient id="pool" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffd68a" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffd68a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="photo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9a46b" />
            <stop offset="0.55" stopColor="#f3cf8e" />
            <stop offset="0.56" stopColor="#5d7f86" />
            <stop offset="1" stopColor="#3f5f68" />
          </linearGradient>
          <linearGradient id="deskFace" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#47332a" />
            <stop offset="1" stopColor="#2a1e18" />
          </linearGradient>
          <clipPath id="glass">
            <rect x="836" y="126" width="448" height="418" />
          </clipPath>
        </defs>

        <rect width="1600" height="900" fill="url(#wall)" />
        <circle
          cx="420"
          cy="520"
          r="520"
          fill="url(#lampGlow)"
          className={styles.light}
          pointerEvents="none"
        />

        <g
          className={styles.window}
          onClick={() => setRaining((v) => !v)}
          onKeyDown={onKey(() => setRaining((v) => !v))}
          role="button"
          tabIndex={0}
          aria-label={raining ? "비 그치게 하기" : "다시 비 내리게 하기"}
        >
          <rect x="836" y="126" width="448" height="418" fill="url(#sky)" />
          <g clipPath="url(#glass)">
            {STARS.map((s, i) => (
              <circle
                key={i}
                cx={s.x}
                cy={s.y}
                r={s.r}
                className={styles.star}
              />
            ))}
            {BUILDINGS.map((b, i) => (
              <rect
                key={i}
                x={b.x}
                y={544 - b.h}
                width={b.w}
                height={b.h}
                fill="#0c151a"
              />
            ))}
            {LIT.map((w, i) => (
              <rect
                key={i}
                x={w.x}
                y={w.y}
                width="6"
                height="8"
                className={w.on ? styles.litOn : styles.litOff}
              />
            ))}
            <g className={styles.rain}>
              {RAIN.map((d, i) => (
                <line
                  key={i}
                  x1={d.x}
                  y1={60}
                  x2={d.x - 4}
                  y2={60 + d.len}
                  style={{
                    animationDuration: `${d.dur}s`,
                    animationDelay: `${d.delay}s`,
                  }}
                />
              ))}
            </g>
            <g className={styles.drops}>
              {DROPS.map((d, i) => (
                <circle
                  key={i}
                  cx={d.x}
                  cy={d.y}
                  r={d.r}
                  style={{
                    animationDuration: `${d.dur}s`,
                    animationDelay: `${d.delay}s`,
                  }}
                />
              ))}
            </g>
          </g>
          <rect
            x="820"
            y="110"
            width="480"
            height="450"
            className={styles.frame}
          />
          <rect
            x="1055"
            y="126"
            width="10"
            height="418"
            className={styles.frameSolid}
          />
          <rect
            x="836"
            y="330"
            width="448"
            height="10"
            className={styles.frameSolid}
          />
          <rect x="800" y="556" width="520" height="16" rx="3" fill="#c9bb9c" />
          <rect x="800" y="572" width="520" height="6" fill="#a89878" />
        </g>

        <path
          d="M748 96 C760 220 742 400 770 560 L812 560 C800 400 820 220 808 96 Z"
          fill="#2f3f35"
        />
        <path d="M770 120 C778 240 768 400 786 548" className={styles.fold} />
        <rect x="736" y="88" width="90" height="10" rx="5" fill="#a89878" />

        <g
          className={`${styles.hot} ${styles.postcards}`}
          onClick={go("/afk/atlas")}
          onKeyDown={onLinkKey(go("/afk/atlas"))}
          role="link"
          tabIndex={0}
          aria-label="다녀온 곳들 보러 가기"
          transform="translate(-20 70)"
        >
          <rect
            x="1336"
            y="180"
            width="150"
            height="230"
            className={styles.hit}
          />
          <g transform="rotate(4 1407 236)">
            <rect
              x="1352"
              y="200"
              width="112"
              height="74"
              rx="3"
              fill="#efe6d2"
            />
            <rect
              x="1432"
              y="208"
              width="24"
              height="28"
              rx="2"
              fill="#d4603a"
            />
            <path
              d="M1362 220h52M1362 232h44M1362 244h48"
              stroke="#b3a68b"
              strokeWidth="2"
            />
            <path d="M1372 258 l14 -6 l-6 10 z" fill="#2a2620" />
            <circle cx="1408" cy="198" r="5" fill="#d4603a" />
          </g>
          <g transform="rotate(-6 1384 334)">
            <rect
              x="1346"
              y="292"
              width="78"
              height="90"
              rx="3"
              fill="#f7f2e7"
            />
            <rect x="1353" y="299" width="64" height="60" fill="url(#photo)" />
            <circle cx="1385" cy="290" r="5" fill="#f0b23e" />
          </g>
          <text
            x="1440"
            y="240"
            className={`${styles.tag} ${myfont.className}`}
          >
            다녀온 곳들 →
          </text>
        </g>

        <rect x="0" y="650" width="1600" height="250" fill="url(#deskFace)" />
        <path
          d="M0 700 C300 694 520 712 820 704 S1300 698 1600 706"
          className={styles.grain}
        />
        <path
          d="M0 760 C260 752 600 770 900 762 S1360 756 1600 764"
          className={styles.grain}
        />
        <path
          d="M0 830 C300 824 560 838 860 830 S1320 826 1600 834"
          className={styles.grain}
        />
        <rect
          x="960"
          y="684"
          width="380"
          height="96"
          rx="6"
          className={styles.drawer}
        />
        <rect x="1118" y="724" width="64" height="12" rx="6" fill="#b39572" />
        <rect
          x="960"
          y="796"
          width="380"
          height="96"
          rx="6"
          className={styles.drawer}
        />
        <rect x="1118" y="836" width="64" height="12" rx="6" fill="#b39572" />
        <rect x="0" y="640" width="1600" height="16" fill="#6b4a36" />
        <rect x="0" y="656" width="1600" height="6" fill="#33241c" />

        <g className={styles.plant}>
          <g className={styles.leaves}>
            <path
              d="M1450 562 C1400 520 1386 460 1404 420 C1432 460 1452 510 1450 562 Z"
              fill="#46704f"
            />
            <path
              d="M1452 562 C1490 500 1530 476 1560 470 C1548 512 1500 548 1452 562 Z"
              fill="#3b6145"
            />
            <path
              d="M1448 562 C1420 520 1360 506 1330 512 C1352 548 1404 566 1448 562 Z"
              fill="#527d5a"
            />
            <path
              d="M1452 560 C1466 500 1462 430 1446 392 C1480 430 1484 500 1452 560 Z"
              fill="#5b8a63"
            />
          </g>
          <path d="M1404 560 h96 l-10 82 h-76 z" fill="#c4673f" />
          <rect
            x="1398"
            y="552"
            width="108"
            height="14"
            rx="3"
            fill="#d4774d"
          />
        </g>

        <g className={styles.laptop}>
          <rect x="900" y="622" width="300" height="18" rx="4" fill="#a59e90" />
          <rect x="904" y="618" width="292" height="6" rx="3" fill="#bdb6a7" />
          <g transform="rotate(-6 1060 612)">
            <rect x="1036" y="588" width="52" height="46" fill="#f0b23e" />
            <text
              x="1062"
              y="618"
              textAnchor="middle"
              className={`${styles.sticky} ${myfont.className}`}
            >
              AFK
            </text>
          </g>
        </g>

        <g className={styles.mug}>
          <path d="M680 560 c-8 -12 8 -18 0 -30" className={styles.steam} />
          <path
            d="M700 562 c-8 -12 8 -18 0 -30"
            className={`${styles.steam} ${styles.steamLate}`}
          />
          <rect x="664" y="590" width="54" height="52" rx="8" fill="#efe6d2" />
          <rect x="664" y="606" width="54" height="8" fill="#d4603a" />
          <path
            d="M718 600 h10 a12 12 0 0 1 0 24 h-10"
            fill="none"
            stroke="#efe6d2"
            strokeWidth="7"
          />
        </g>

        <g
          className={`${styles.hot} ${styles.book}`}
          onClick={go("/afk/shelf")}
          onKeyDown={onLinkKey(go("/afk/shelf"))}
          role="link"
          tabIndex={0}
          aria-label="읽은 책들 보러 가기"
        >
          <rect
            x="440"
            y="470"
            width="200"
            height="182"
            className={styles.hit}
          />
          <rect x="452" y="616" width="170" height="14" rx="2" fill="#b9a27a" />
          <rect x="460" y="626" width="160" height="14" rx="2" fill="#4f6e58" />
          <g transform="rotate(-5 540 616)">
            <rect x="498" y="488" width="86" height="130" fill={book.spine} />
            <image
              href={book.cover.src}
              x="498"
              y="488"
              width="86"
              height="130"
              preserveAspectRatio="xMidYMid slice"
            />
          </g>
          <text x="470" y="470" className={`${styles.tag} ${myfont.className}`}>
            읽은 책들 →
          </text>
        </g>

        <g
          className={styles.lamp}
          onClick={() => setLampOn((v) => !v)}
          onKeyDown={onKey(() => setLampOn((v) => !v))}
          role="button"
          tabIndex={0}
          aria-label={lampOn ? "스탠드 끄기" : "스탠드 켜기"}
        >
          <polygon
            points="383,566 461,525 720,646 330,646"
            fill="url(#cone)"
            className={styles.light}
            pointerEvents="none"
          />
          <ellipse
            cx="520"
            cy="646"
            rx="230"
            ry="16"
            fill="url(#pool)"
            className={styles.light}
            pointerEvents="none"
          />
          <ellipse cx="320" cy="640" rx="50" ry="9" fill="#cfc4ac" />
          <rect x="300" y="626" width="40" height="14" rx="4" fill="#d9ceb6" />
          <path
            d="M320 628 L282 556 L400 505"
            fill="none"
            stroke="#d9ceb6"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="282" cy="556" r="7" fill="#cfc4ac" />
          <g transform="translate(400 505) rotate(-28)">
            <path d="M-18 -8 L18 -8 L44 46 L-44 46 Z" fill="#e9e1cf" />
            <ellipse cx="0" cy="46" rx="44" ry="7" className={styles.bulb} />
          </g>
        </g>

        <rect
          width="1600"
          height="900"
          className={styles.dim}
          pointerEvents="none"
        />
      </svg>
    </div>
  );
}
