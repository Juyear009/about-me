"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import styles from "./page.module.css";
import books, { type Book } from "@/data/books";
import { myfont, serif } from "../../fonts";

function Book3D({ book, className }: { book: Book; className?: string }) {
  return (
    <span
      className={`${styles.book} ${className ?? ""}`}
      style={
        {
          "--spine": book.spine,
          "--spine-text": book.spineText,
        } as CSSProperties
      }
    >
      <span className={styles.front}>
        <Image
          src={book.cover}
          alt={`${book.title} 표지`}
          placeholder="blur"
          sizes="320px"
        />
      </span>
      <span className={styles.spine}>
        <span>{book.subtitle ?? book.title}</span>
      </span>
      <span className={styles.pages} />
      <span className={styles.back} />
    </span>
  );
}

const OPEN = { type: "spring", stiffness: 42, damping: 14, mass: 1 } as const;
const SLIDE = { type: "spring", stiffness: 70, damping: 18 } as const;

function Lines({ items, empty }: { items: string[]; empty: string }) {
  if (!items.length)
    return <p className={`${styles.pending} ${myfont.className}`}>{empty}</p>;
  return (
    <>
      {items.map((text) => (
        <p key={text} className={styles.text}>
          {text}
        </p>
      ))}
    </>
  );
}

function LeftPage({ book }: { book: Book }) {
  return (
    <div className={styles.pageInner}>
      <p className={`${styles.noteKicker} ${myfont.className}`}>독서 노트</p>
      <h2 className={`${styles.noteTitle} ${serif.className}`}>{book.title}</h2>
      {book.subtitle && <p className={styles.noteSub}>{book.subtitle}</p>}
      <dl className={styles.meta}>
        <div>
          <dt>지은이</dt>
          <dd>{book.author}</dd>
        </div>
        {book.translator && (
          <div>
            <dt>편역</dt>
            <dd>{book.translator}</dd>
          </div>
        )}
        <div>
          <dt>출판</dt>
          <dd>
            {book.publisher} · {book.published} · {book.pages}쪽
          </dd>
        </div>
        <div>
          <dt>읽은 날</dt>
          <dd>
            {book.readFrom} ~ {book.readTo}
          </dd>
        </div>
      </dl>
      <section className={styles.block}>
        <p className={styles.label}>기억에 남은 문장</p>
        {book.quotes.map((q) => (
          <p key={q} className={`${styles.quote} ${serif.className}`}>
            “{q}”
          </p>
        ))}
      </section>
    </div>
  );
}

function RightPage({ book }: { book: Book }) {
  return (
    <div className={styles.pageInner}>
      <section>
        <p className={styles.label}>느낀 점</p>
        <Lines items={book.thoughts} empty="아직 정리하는 중이에요." />
      </section>
      <section className={styles.block}>
        <p className={styles.label}>남은 질문</p>
        <Lines items={book.questions} empty="이것도 아직이요." />
      </section>
    </div>
  );
}

const query = "(max-width: 768px)";
const subscribe = (notify: () => void) => {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", notify);
  return () => mq.removeEventListener("change", notify);
};

function OpenBook({ book, onClose }: { book: Book; onClose: () => void }) {
  const narrow = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <motion.div
      className={styles.overlay}
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.3, delay: narrow ? 0 : 0.55 },
      }}
      transition={{ duration: 0.35 }}
    >
      <button
        type="button"
        className={styles.close}
        onClick={onClose}
        aria-label="닫기"
      >
        ✕
      </button>
      {narrow ? (
        <motion.article
          className={styles.sheet}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={book.title}
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={SLIDE}
        >
          <LeftPage book={book} />
          <RightPage book={book} />
        </motion.article>
      ) : (
        <div className={styles.desk} onClick={(e) => e.stopPropagation()}>
          <motion.div
            className={styles.spread}
            role="dialog"
            aria-modal="true"
            aria-label={book.title}
            initial={{ x: "-25%", y: 40, opacity: 0 }}
            animate={{ x: "0%", y: 0, opacity: 1 }}
            exit={{
              x: "-25%",
              y: 30,
              opacity: 0,
              transition: { ...SLIDE, delay: 0.3 },
            }}
            transition={{
              x: { ...OPEN, delay: 0.35 },
              y: SLIDE,
              opacity: { duration: 0.3 },
            }}
          >
            <div className={styles.pageRight}>
              <RightPage book={book} />
            </div>
            <motion.div
              className={styles.leaf}
              initial={{ rotateY: 0 }}
              animate={{ rotateY: -180 }}
              exit={{
                rotateY: 0,
                transition: { type: "spring", stiffness: 80, damping: 18 },
              }}
              transition={{ ...OPEN, delay: 0.35 }}
            >
              <div className={styles.leafFront}>
                <Image
                  src={book.cover}
                  alt=""
                  placeholder="blur"
                  sizes="540px"
                />
                <motion.span
                  className={styles.leafShade}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.55, 0.55] }}
                  transition={{
                    duration: 0.9,
                    delay: 0.35,
                    times: [0, 0.5, 1],
                  }}
                />
              </div>
              <div className={styles.leafBack}>
                <LeftPage book={book} />
              </div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

export default function Shelf() {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = books.find((b) => b.id === openId) ?? null;
  const close = useCallback(() => setOpenId(null), []);

  return (
    <>
      <ul className={styles.row}>
        {books.map((book, i) => (
          <li key={book.id} style={{ animationDelay: `${0.15 + i * 0.08}s` }}>
            <button
              type="button"
              className={styles.item}
              onClick={() => setOpenId(book.id)}
            >
              <Book3D book={book} />
              <span className={`${styles.itemTitle} ${serif.className}`}>
                {book.title}
              </span>
              <span className={styles.itemMeta}>{book.readTo}</span>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {open && <OpenBook key={open.id} book={open} onClose={close} />}
      </AnimatePresence>
    </>
  );
}
