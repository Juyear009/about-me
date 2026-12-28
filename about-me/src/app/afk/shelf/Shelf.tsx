"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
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

type Block = {
  kind: "head" | "quote" | "text" | "pull" | "question" | "empty";
  text?: string;
  page?: number;
  label?: string;
};

function blocksOf(book: Book): Block[] {
  const out: Block[] = [{ kind: "head" }];
  const section = (label: string, items: Block[], empty: string) => {
    if (!items.length) out.push({ kind: "empty", text: empty, label });
    items.forEach((b, i) => out.push(i ? b : { ...b, label }));
  };
  section(
    "기억에 남는 문장",
    book.quotes.map((q) => ({ kind: "quote", text: q.text, page: q.page })),
    "아직 고르는 중이에요.",
  );
  section(
    "느낀 점",
    book.thoughts.map((t) => ({ kind: t.startsWith("“") ? "pull" : "text", text: t })),
    "아직 정리하는 중이에요.",
  );
  section(
    "남은 질문",
    book.questions.map((q) => ({ kind: "question", text: q })),
    book.readTo ? "질문보다 답을 얻은 책이에요." : "이것도 아직이요.",
  );
  return out;
}

function Head({ book }: { book: Book }) {
  return (
    <div>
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
            {book.readFrom ? `${book.readFrom} ~ ${book.readTo || "읽는 중"}` : "읽는 중"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function BlockView({ block, book }: { block: Block; book: Book }) {
  if (block.kind === "head") return <Head book={book} />;
  return (
    <div className={block.label ? styles.section : styles.flow}>
      {block.label && <p className={styles.label}>{block.label}</p>}
      {block.kind === "quote" && (
        <blockquote className={styles.quoteWrap}>
          <p className={`${styles.quote} ${serif.className}`}>“{block.text}”</p>
          <cite className={styles.quotePage}>p.{block.page}</cite>
        </blockquote>
      )}
      {block.kind === "text" && (
        <p className={`${styles.text} ${block.text?.startsWith("* ") ? styles.marked : ""}`}>
          {block.text?.startsWith("* ") && (
            <svg className={styles.mark} viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 2.5v15M3.5 6.25l13 7.5M3.5 13.75l13-7.5" />
            </svg>
          )}
          {block.text?.replace(/^\* /, "").split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}
        </p>
      )}
      {block.kind === "pull" && <p className={`${styles.pull} ${serif.className}`}>{block.text}</p>}
      {block.kind === "question" && <p className={`${styles.question} ${serif.className}`}>{block.text}</p>}
      {block.kind === "empty" && <p className={`${styles.pending} ${myfont.className}`}>{block.text}</p>}
    </div>
  );
}

function Page({ book, blocks, pages, index }: { book: Book; blocks: Block[]; pages: number[][]; index: number }) {
  const items = pages[index];
  return (
    <div className={styles.pageInner}>
      {items?.map((i) => <BlockView key={i} block={blocks[i]} book={book} />)}
      {items && <span className={`${styles.folio} ${index % 2 ? styles.folioRight : ""}`}>{index + 1}</span>}
    </div>
  );
}

function paginate(measure: HTMLDivElement) {
  const inner = measure.firstElementChild as HTMLElement;
  const cs = getComputedStyle(inner);
  const avail = measure.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const result: number[][] = [];
  let cur: number[] = [];
  let used = 0;
  Array.from(inner.children).forEach((el, i) => {
    const node = el as HTMLElement;
    const h = node.offsetHeight;
    const lead = parseFloat(getComputedStyle(node).paddingTop);
    const section = i > 1 && node.classList.contains(styles.section);
    if (cur.length && section) {
      result.push(cur);
      cur = [];
      used = 0;
    }
    if (cur.length && used + h > avail) {
      result.push(cur);
      cur = [];
      used = 0;
    }
    cur.push(i);
    used += cur.length === 1 ? h - lead : h;
  });
  if (cur.length) result.push(cur);
  return result;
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
  const blocks = useMemo(() => blocksOf(book), [book]);
  const measureRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<number[][]>(() => [blocks.map((_, i) => i)]);
  const [spread, setSpread] = useState(0);
  const [turn, setTurn] = useState<0 | 1 | -1>(0);
  const last = Math.ceil(pages.length / 2) - 1;
  const at = Math.min(spread, last);

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    const run = () => setPages(paginate(el));
    run();
    document.fonts.ready.then(run);
    const ro = new ResizeObserver(run);
    ro.observe(el);
    return () => ro.disconnect();
  }, [blocks, narrow]);

  const flip = useCallback(
    (dir: 1 | -1) => {
      if (turn) return;
      if (dir === 1 ? at >= last : at <= 0) return;
      setTurn(dir);
    },
    [turn, at, last],
  );

  useEffect(() => {
    if (narrow) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") flip(1);
      if (e.key === "ArrowLeft") flip(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flip, narrow]);

  const left = turn === -1 ? 2 * at - 2 : 2 * at;
  const right = turn === 1 ? 2 * at + 3 : 2 * at + 1;
  const page = (index: number) => <Page book={book} blocks={blocks} pages={pages} index={index} />;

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
          <div className={styles.pageInner}>
            {blocks.map((b, i) => (
              <BlockView key={i} block={b} book={book} />
            ))}
          </div>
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
            <div className={styles.measure} ref={measureRef} aria-hidden>
              <div className={styles.pageInner}>
                {blocks.map((b, i) => (
                  <BlockView key={i} block={b} book={book} />
                ))}
              </div>
            </div>
            <div className={styles.pageRight}>{page(right)}</div>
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
              <div className={styles.leafBack}>{page(left)}</div>
            </motion.div>
            {turn !== 0 && (
              <motion.div
                key={`${at}-${turn}`}
                className={styles.leaf}
                style={{ z: 1 }}
                initial={{ rotateY: turn === 1 ? 0 : -180 }}
                animate={{ rotateY: turn === 1 ? -180 : 0 }}
                transition={{ type: "spring", stiffness: 60, damping: 16 }}
                onAnimationComplete={() => {
                  setSpread(at + turn);
                  setTurn(0);
                }}
              >
                <div className={`${styles.turnFront} ${styles.pageSkin}`}>
                  {page(turn === 1 ? 2 * at + 1 : 2 * at - 1)}
                </div>
                <div className={styles.leafBack}>{page(turn === 1 ? 2 * at + 2 : 2 * at)}</div>
              </motion.div>
            )}
          </motion.div>
          {last > 0 && (
            <motion.nav
              className={styles.pager}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.9 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <button type="button" onClick={() => flip(-1)} disabled={at <= 0} aria-label="이전 장">
                ←
              </button>
              <span>
                {at + 1} / {last + 1}
              </span>
              <button type="button" onClick={() => flip(1)} disabled={at >= last} aria-label="다음 장">
                →
              </button>
            </motion.nav>
          )}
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
              <span className={styles.itemMeta}>{book.readTo || "읽는 중"}</span>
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
