"use client";

import { AIRPORTS } from "@/data/places";
import Image, { getImageProps } from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Postcard } from "@/data/trips";
import styles from "./page.module.css";
import type { Trip } from "@/data/trips";
import { myfont, serif } from "../../fonts";

const DEPTH = 5;
export const PHOTO_SIZES = "340px";

const LARGE_SIZES = "min(1100px, 100vw)";

const optimized = (src: string, sizes: string) =>
  getImageProps({ src, alt: "", fill: true, sizes }).props;

export const preloadPhotos = (photos: Postcard[], sizes = PHOTO_SIZES) =>
  photos.map(({ src }) => {
    const props = optimized(src, sizes);
    const img = new window.Image();
    img.sizes = props.sizes ?? sizes;
    if (props.srcSet) img.srcset = props.srcSet;
    img.src = props.src;
    return img;
  });
const TILT = [-3, 2.5, -1.5, 3.5, -4, 1.5];

const stay = (n: number) => (n > 0 ? `${n}박 ${n + 1}일` : "당일치기");

const nights = (start: string, end: string) => {
  const a = Date.parse(start.replaceAll(".", "-"));
  const b = Date.parse(end.replaceAll(".", "-"));
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return stay(Math.round((b - a) / 86400000));
};

function Lightbox({
  cards,
  start,
  onClose,
}: {
  cards: Postcard[];
  start: number;
  onClose: (index: number) => void;
}) {
  const [index, setIndex] = useState(start);
  const [ready, setReady] = useState<Record<string, [number, number]>>({});
  const kept = useRef<HTMLImageElement[]>([]);

  useEffect(() => {
    const order = cards.map((_, k) => cards[(start + k) % cards.length]);
    const imgs = preloadPhotos(order, LARGE_SIZES);
    kept.current = imgs;
    let alive = true;
    imgs.reduce(
      (chain, img, k) =>
        chain.then(() =>
          img
            .decode()
            .catch(() => {})
            .then(() => {
              if (!alive || !img.naturalWidth) return;
              const src = order[k].src;
              setReady((m) => ({
                ...m,
                [src]: [img.naturalWidth, img.naturalHeight],
              }));
            }),
        ),
      Promise.resolve(),
    );
    return () => {
      alive = false;
      kept.current = [];
    };
  }, [cards, start]);
  const total = cards.length;
  const card = cards[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(index);
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % total);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + total) % total);
    };
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [index, total, onClose]);

  return createPortal(
    <motion.div
      className={styles.lightbox}
      onClick={() => onClose(index)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      role="dialog"
      aria-modal="true"
      aria-label="사진 크게 보기"
    >
      <button
        type="button"
        className={styles.lightboxClose}
        onClick={() => onClose(index)}
        aria-label="닫기"
      >
        ✕
      </button>
      <AnimatePresence mode="wait">
        <motion.figure
          key={index}
          className={styles.lightboxFigure}
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <img
            className={styles.lightboxPhoto}
            {...(({ src, srcSet, sizes }) => ({ src, srcSet, sizes }))(
              optimized(card.src, LARGE_SIZES),
            )}
            width={ready[card.src]?.[0]}
            height={ready[card.src]?.[1]}
            decoding="async"
            alt={card.caption}
          />
          <figcaption
            className={`${styles.lightboxCaption} ${myfont.className}`}
          >
            {card.caption}
          </figcaption>
        </motion.figure>
      </AnimatePresence>
      {total > 1 && (
        <div
          className={styles.lightboxNav}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setIndex((i) => (i - 1 + total) % total)}
            aria-label="이전 사진"
          >
            ‹
          </button>
          <span>
            {index + 1} / {total}
          </span>
          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % total)}
            aria-label="다음 사진"
          >
            ›
          </button>
        </div>
      )}
    </motion.div>,
    document.body,
  );
}

export default function Postcards({
  trip,
  city,
  country,
  from,
  route,
  km,
}: {
  trip: Trip;
  city: string;
  country: string;
  from: string;
  route: [string, string];
  km: number;
}) {
  const cards = trip.photos.length
    ? trip.photos
    : [{ src: "", caption: "사진은 고르는 중이에요" }];
  const total = cards.length;
  const [top, setTop] = useState(0);
  const [leaving, setLeaving] = useState<{
    index: number;
    dir: number;
    id: number;
  } | null>(null);
  const [entering, setEntering] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const hasPhotos = trip.photos.length > 0;

  const next = (dir = 1) => {
    if (total < 2) return;
    setEntering(false);
    setLeaving({ index: top, dir, id: Date.now() });
    setTop((t) => (t + 1) % total);
  };
  const prev = () => {
    if (total < 2) return;
    setLeaving(null);
    setEntering(true);
    setTop((t) => (t - 1 + total) % total);
  };

  const depth = Math.min(DEPTH, total);
  const stack = Array.from(
    { length: depth },
    (_, k) => (top + k) % total,
  ).reverse();
  const period = trip.start
    ? `${trip.start}${trip.end ? ` ~ ${trip.end}` : ""}`
    : "";
  const length =
    (trip.start && trip.end ? nights(trip.start, trip.end) : null) ??
    (trip.nights !== undefined ? stay(trip.nights) : null);

  const face = (index: number) => {
    const card = cards[index];
    return (
      <>
        {card.src ? (
          <div className={styles.cardPhoto}>
            <Image
              src={card.src}
              alt={card.caption}
              fill
              sizes={PHOTO_SIZES}
              draggable={false}
            />
          </div>
        ) : (
          <div className={`${styles.cardPhoto} ${styles.cardEmpty}`} />
        )}
        <p className={`${styles.cardCaption} ${myfont.className}`}>
          {card.caption}
        </p>
      </>
    );
  };

  return (
    <div className={styles.journalInner}>
      <div className={styles.deck}>
        {stack.map((index) => {
          const k = (index - top + total) % total;
          const isTop = k === 0;
          return (
            <motion.div
              key={isTop ? `top-${index}` : `card-${index}`}
              className={styles.card}
              style={{ zIndex: depth - k }}
              initial={
                isTop && entering
                  ? { x: -320, rotate: -16, opacity: 0 }
                  : {
                      x: k * 7,
                      y: k * -7,
                      rotate: TILT[index % TILT.length],
                      scale: 1 - k * 0.035,
                    }
              }
              animate={{
                x: k * 7,
                y: k * -7,
                rotate: isTop
                  ? TILT[index % TILT.length] * 0.4
                  : TILT[index % TILT.length],
                scale: 1 - k * 0.035,
                opacity: 1,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              drag={isTop && total > 1 ? "x" : false}
              dragSnapToOrigin
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 80)
                  next(info.offset.x > 0 ? 1 : -1);
              }}
            >
              {face(index)}
              {isTop && hasPhotos && (
                <button
                  type="button"
                  className={styles.expand}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setViewing(index)}
                  aria-label="사진 크게 보기"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
                  </svg>
                </button>
              )}
            </motion.div>
          );
        })}
        <AnimatePresence>
          {leaving && (
            <motion.div
              key={leaving.id}
              className={styles.card}
              style={{ zIndex: depth + 1 }}
              initial={{
                x: 0,
                rotate: TILT[leaving.index % TILT.length] * 0.4,
                opacity: 1,
              }}
              animate={{
                x: leaving.dir * 360,
                y: -30,
                rotate: leaving.dir * 18,
                opacity: 0,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
              onAnimationComplete={() => setLeaving(null)}
            >
              {face(leaving.index)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {viewing !== null && (
          <Lightbox
            cards={trip.photos}
            start={viewing}
            onClose={(index) => {
              setViewing(null);
              setLeaving(null);
              setEntering(false);
              setTop(index);
            }}
          />
        )}
      </AnimatePresence>

      <div className={styles.deckNav}>
        <button
          type="button"
          onClick={prev}
          disabled={total < 2}
          aria-label="이전 엽서"
        >
          ‹
        </button>
        <span>
          {top + 1} / {total}
        </span>
        <button
          type="button"
          onClick={() => next(1)}
          disabled={total < 2}
          aria-label="다음 엽서"
        >
          ›
        </button>
      </div>

      <div className={styles.facts}>
        <p className={`${styles.factCity} ${serif.className}`}>{country}</p>
        <p className={styles.factCountry}>{(trip.cities ?? [city]).join(", ")}</p>
        <dl>
          <div>
            <dt>다녀온 날</dt>
            <dd>
              {period || "—"}
              {length && <span>{length}</span>}
            </dd>
          </div>
          <div>
            <dt>공항</dt>
            <dd>
              {route.map((code) => `${AIRPORTS[code] ?? code} ${code}`).join(" → ")}
            </dd>
          </div>
          <div>
            <dt>함께</dt>
            <dd>{trip.with.length ? trip.with.join(", ") : "—"}</dd>
          </div>
          <div>
            <dt>거리</dt>
            <dd>
              {from}에서 {km.toLocaleString("ko-KR")}km
            </dd>
          </div>
        </dl>
        {trip.note ? (
          <p className={styles.factNote}>{trip.note}</p>
        ) : (
          <p className={`${styles.factPending} ${myfont.className}`}>
            기억나는 건 천천히 적어둘게요.
          </p>
        )}
      </div>
    </div>
  );
}
