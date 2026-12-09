"use client";

import { AnimatePresence, animate, motion } from "framer-motion";
import {
  geoCentroid,
  geoContains,
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoOrthographic,
  geoPath,
  type GeoProjection,
} from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { useEffect, useMemo, useRef, useState } from "react";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import regionData from "@/data/regions.json";
import styles from "./page.module.css";
import places, { AIRPORTS, HOME, ORIGINS, type Place } from "@/data/places";
import trips, { monthOfTrip, type Trip } from "@/data/trips";
import Image from "next/image";
import Postcards, { PHOTO_SIZES, preloadPhotos } from "./Postcards";
import { myfont } from "../../fonts";

type Point = [number, number];

const topology = world as unknown as Topology<{
  countries: GeometryCollection;
}>;
const countries = (
  feature(topology, topology.objects.countries) as FeatureCollection<Geometry>
).features as Feature<Geometry>[];
const visited = new Set(places.map((p) => p.code));

type RegionProps = { id: string; country: string };
const regionTopology = regionData as unknown as Topology<{
  regions: GeometryCollection<RegionProps>;
}>;
const regions = (
  feature(regionTopology, regionTopology.objects.regions) as FeatureCollection<
    Geometry,
    RegionProps
  >
).features;
const split = new Set(regions.map((r) => r.properties.country));
const regionOf = new Map(
  places.map((p) => {
    const at: Point = [p.lng, p.lat];
    if (!split.has(p.code)) return [p.id, null];
    const inside = regions.find(
      (r) => r.properties.country === p.code && geoContains(r, at),
    );
    const nearest = regions
      .filter((r) => r.properties.country === p.code)
      .sort(
        (a, b) =>
          geoDistance(geoCentroid(a), at) - geoDistance(geoCentroid(b), at),
      )[0];
    return [p.id, (inside ?? nearest)?.properties.id ?? null];
  }),
);
const visitedRegions = new Set(regionOf.values());
const home: Point = [HOME.lng, HOME.lat];
const graticule = geoGraticule10();
const km = (to: Point) => Math.round(geoDistance(home, to) * 6371);
const kmFrom = (from: string, p: { lng: number; lat: number }) => {
  const o = ORIGINS[from] ?? HOME;
  return Math.round(geoDistance([o.lng, o.lat], [p.lng, p.lat]) * 6371);
};

const COLORS = {
  ocean: "#efe6d2",
  oceanEdge: "#d8cbaf",
  land: "#9fb08e",
  visited: "#f0b23e",
  border: "rgba(239, 230, 210, 0.8)",
  route: "rgba(212, 96, 58, 0.35)",
  flight: "#d4603a",
  ink: "#2a2620",
};

const PLANE =
  typeof Path2D === "undefined"
    ? null
    : new Path2D(
        "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z",
      );


const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const yearOf = (date: string) => Number(date.slice(0, 4)) || null;
const monthOf = (date: string) => Number(date.slice(5, 7)) || null;
const years = Array.from(
  new Set(
    trips
      .map((t) => yearOf(monthOfTrip(t)))
      .filter((y): y is number => y !== null),
  ),
).sort((a, b) => b - a);

const EASE = [0.65, 0, 0.35, 1] as const;
const zoomFor = (to: Point) =>
  Math.max(1, Math.min(5.5, 1.15 / geoDistance(home, to)));
const chronological = [...trips].sort((a, b) => a.start.localeCompare(b.start));

const totals = (() => {
  const visits = chronological.map((t) => ({
    t,
    p: places.find((p) => p.id === t.placeId)!,
  }));
  const km = visits.reduce((sum, { t, p }) => sum + 2 * kmFrom(t.from ?? p.from, p), 0);
  return {
    trips: visits.length,
    km,
    laps: km / 40075,
    countries: new Set(visits.map(({ p }) => p.country)).size,
    cities: new Set(visits.flatMap(({ t, p }) => t.cities ?? [p.city])).size,
    since: chronological[0]?.start.slice(0, 4) ?? "",
  };
})();

type Lapse = {
  index: number;
  trip: Trip | null;
  place: Place | null;
  done: boolean;
};

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

export default function Atlas() {
  const wrap = useRef<HTMLDivElement | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState(0);
  const [side, setSide] = useState(400);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [year, setYear] = useState<number>(years[0] ?? 2026);
  const [month, setMonth] = useState<number | null>(null);
  const [arrivedId, setArrivedId] = useState<string | null>(null);
  const center = useRef<Point>([135, 28]);
  const flight = useRef<{
    id: string;
    from: Point;
    to: Point;
    progress: number;
  } | null>(null);
  const reveal = useRef<Set<string> | null>(null);
  const lapseRun = useRef<(() => void) | null>(null);
  const lapseMoving = useRef(false);
  const [lapse, setLapse] = useState<Lapse | null>(null);
  const dragging = useRef(false);
  const zoom = useRef(1);
  const projector = useRef<GeoProjection | null>(null);
  const jump = useRef(false);
  const down = useRef<{ x: number; y: number } | null>(null);
  const trip = trips.find((t) => t.id === selectedId) ?? null;
  const selected = places.find((p) => p.id === trip?.placeId) ?? null;
  const selectedRef = useRef<string | null>(null);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    selectedRef.current = selected?.id ?? null;
  }, [selected]);

  const tickets = useMemo(
    () =>
      trips
        .map((t, order) => {
          const p = places.find((x) => x.id === t.placeId)!;
          return {
            ...p,
            ...t,
            order,
            month: monthOfTrip(t),
            from: t.from ?? p.from,
            airport: t.airport ?? p.airport,
            km: kmFrom(t.from ?? p.from, p),
          };
        })
        .filter(
          (t) =>
            month === null ||
            (yearOf(t.month) === year && monthOf(t.month) === month),
        )
        .sort((a, b) => b.start.localeCompare(a.start)),
    [year, month],
  );
  const counts = useMemo(
    () =>
      MONTHS.map(
        (m) =>
          trips.filter(
            (t) =>
              yearOf(monthOfTrip(t)) === year && monthOf(monthOfTrip(t)) === m,
          ).length,
      ),
    [year],
  );

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      const tall = Math.max(320, window.innerHeight - 120);
      const side = Math.round(Math.max(340, Math.min(420, width * 0.28)));
      const beside = width > 900 ? width - 2 * (side + 32) : width;
      setSide(side);
      setSize(Math.round(Math.max(280, Math.min(beside, 780, tall))));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !size) return;
    const ratio = window.devicePixelRatio || 1;
    el.width = size * ratio;
    el.height = size * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const radius = size / 2 - 14;
    const projection = geoOrthographic()
      .scale(radius)
      .translate([size / 2, size / 2])
      .clipAngle(90);
    const path = geoPath(projection, ctx);
    projector.current = projection;
    let frame = 0;

    const visible = (p: Point) =>
      geoDistance(p, center.current) < Math.PI / 2 - 0.05;

    const draw = () => {
      if (
        !dragging.current &&
        !flight.current &&
        !selectedRef.current &&
        !lapseMoving.current
      ) {
        center.current = [center.current[0] + 0.06, center.current[1]];
      }
      projection
        .scale(radius * zoom.current)
        .rotate([-center.current[0], -center.current[1]]);
      ctx.clearRect(0, 0, size, size);

      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 18;
      const sea = ctx.createRadialGradient(
        size * 0.38,
        size * 0.32,
        radius * 0.1,
        size / 2,
        size / 2,
        radius,
      );
      sea.addColorStop(0, COLORS.ocean);
      sea.addColorStop(1, COLORS.oceanEdge);
      ctx.beginPath();
      path({ type: "Sphere" });
      ctx.fillStyle = sea;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      path(graticule);
      ctx.strokeStyle = "rgba(42, 38, 32, 0.07)";
      ctx.lineWidth = 1;
      ctx.stroke();

      const shown = reveal.current
        ? new Set(
            places.filter((p) => reveal.current!.has(p.id)).map((p) => p.code),
          )
        : visited;
      const shownRegions = reveal.current
        ? new Set([...reveal.current].map((id) => regionOf.get(id)))
        : visitedRegions;
      for (const c of countries) {
        if (split.has(String(c.id))) continue;
        ctx.beginPath();
        path(c);
        ctx.fillStyle = shown.has(String(c.id))
          ? COLORS.visited
          : COLORS.land;
        ctx.fill();
        ctx.strokeStyle = COLORS.border;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
      for (const r of regions) {
        ctx.beginPath();
        path(r);
        ctx.fillStyle = shownRegions.has(r.properties.id)
          ? COLORS.visited
          : COLORS.land;
        ctx.fill();
        ctx.strokeStyle = COLORS.border;
        ctx.lineWidth = 0.4;
        ctx.stroke();
      }

      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = COLORS.route;
      ctx.lineWidth = 1.4;
      for (const p of places) {
        if (flight.current?.id === p.id) continue;
        if (reveal.current && !reveal.current.has(p.id)) continue;
        ctx.beginPath();
        path({ type: "LineString", coordinates: [home, [p.lng, p.lat]] });
        ctx.stroke();
      }
      ctx.setLineDash([]);

      if (flight.current) {
        const interp = geoInterpolate(flight.current.from, flight.current.to);
        const steps = Math.max(2, Math.round(flight.current.progress * 60));
        const coords = Array.from({ length: steps + 1 }, (_, i) =>
          interp((i / steps) * flight.current!.progress),
        );
        ctx.beginPath();
        path({ type: "LineString", coordinates: coords });
        ctx.strokeStyle = COLORS.flight;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.stroke();

        const now = interp(flight.current.progress);
        const ahead = interp(Math.min(1, flight.current.progress + 0.01));
        const a = projection(now);
        const b = projection(ahead);
        if (PLANE && a && b && flight.current.progress < 1 && visible(now)) {
          const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
          ctx.save();
          ctx.translate(a[0], a[1]);
          ctx.rotate(angle);
          ctx.rotate(Math.PI / 2);
          ctx.scale(1.5, 1.5);
          ctx.translate(-11.5, -12);
          ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
          ctx.translate(2, 3);
          ctx.fill(PLANE);
          ctx.translate(-2, -3);
          ctx.fillStyle = COLORS.ink;
          ctx.strokeStyle = COLORS.ocean;
          ctx.lineWidth = 1;
          ctx.lineJoin = "round";
          ctx.stroke(PLANE);
          ctx.fill(PLANE);
          ctx.restore();
        }
      }

      const dot = (p: Point, fill: string, r: number) => {
        if (!visible(p)) return;
        const xy = projection(p);
        if (!xy) return;
        ctx.beginPath();
        ctx.arc(xy[0], xy[1], r, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.strokeStyle = COLORS.ocean;
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
      };
      for (const p of places)
        if (!reveal.current || reveal.current.has(p.id))
          dot(
          [p.lng, p.lat],
          COLORS.flight,
          p.id === selectedRef.current ? 6 : 4,
        );
      dot(home, COLORS.ink, 5);

      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [size]);

  useEffect(() => {
    const controls: { stop: () => void }[] = [];
    if (!selected) {
      flight.current = null;
      const from = zoom.current;
      controls.push(
        animate(0, 1, {
          duration: 0.9,
          ease: [0.65, 0, 0.35, 1],
          onUpdate: (t) => {
            zoom.current = from + (1 - from) * t;
          },
        }),
      );
      return () => controls.forEach((c) => c.stop());
    }
    const to: Point = [selected.lng, selected.lat];
    const route = geoInterpolate(home, to);
    const start = center.current;
    const mid = route(0.5);
    const pan = geoInterpolate(start, mid);
    const fromZoom = zoom.current;
    const toZoom = zoomFor(to);
    let cancelled = false;

    if (jump.current) {
      jump.current = false;
      flight.current = null;
      const glide = geoInterpolate(start, to);
      const target = Math.max(fromZoom, 3.2);
      const move = animate(0, 1, {
        duration: 0.9,
        ease: [0.65, 0, 0.35, 1],
        onUpdate: (t) => {
          center.current = glide(t) as Point;
          zoom.current = fromZoom + (target - fromZoom) * t;
        },
      });
      controls.push(move);
      move.then(() => {
        if (!cancelled) setArrivedId(selected.id);
      });
      return () => {
        cancelled = true;
        controls.forEach((c) => c.stop());
      };
    }

    flight.current = { id: selected.id, from: home, to, progress: 0 };

    const run = async () => {
      const turn = animate(0, 1, {
        duration: 1.1,
        ease: [0.65, 0, 0.35, 1],
        onUpdate: (t) => {
          center.current = pan(t) as Point;
          zoom.current = fromZoom + (toZoom - fromZoom) * t;
        },
      });
      controls.push(turn);
      await turn;
      if (cancelled) return;
      const follow = geoInterpolate(mid, to);
      const fly = animate(0, 1, {
        duration: Math.min(3, 1.4 + km(to) / 6000),
        ease: "linear",
        onUpdate: (t) => {
          const e = easeInOut(t);
          if (flight.current) flight.current.progress = e;
          center.current = follow(e) as Point;
        },
      });
      controls.push(fly);
      await fly;
      if (!cancelled) setArrivedId(selected.id);
    };
    run();

    return () => {
      cancelled = true;
      controls.forEach((c) => c.stop());
    };
  }, [selected, selectedId]);

  const resetZoom = () => {
    const from = zoom.current;
    animate(0, 1, {
      duration: 0.9,
      ease: EASE,
      onUpdate: (t) => {
        zoom.current = from + (1 - from) * t;
      },
    });
  };

  const stopLapse = () => {
    if (!lapseRun.current) return false;
    lapseRun.current();
    lapseRun.current = null;
    lapseMoving.current = false;
    flight.current = null;
    reveal.current = null;
    setLapse(null);
    return true;
  };

  useEffect(() => () => lapseRun.current?.(), []);

  const startLapse = async () => {
    stopLapse();
    let cancelled = false;
    const controls: { stop: () => void }[] = [];
    lapseRun.current = () => {
      cancelled = true;
      controls.forEach((c) => c.stop());
    };
    lapseMoving.current = true;
    const play = (
      duration: number,
      ease: typeof EASE | "linear",
      onUpdate: (t: number) => void,
    ) => {
      const c = animate(0, 1, { duration, ease, onUpdate });
      controls.push(c);
      return c;
    };
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const hadSelection = selectedRef.current !== null;
    setSelectedId(null);
    setArrivedId(null);
    reveal.current = new Set();
    setLapse({ index: -1, trip: null, place: null, done: false });
    if (hadSelection) await wait(950);

    for (let i = 0; i < chronological.length; i++) {
      if (cancelled) return;
      const trip = chronological[i];
      const place = places.find((p) => p.id === trip.placeId)!;
      const to: Point = [place.lng, place.lat];
      const mid = geoInterpolate(home, to)(0.5) as Point;
      const pan = geoInterpolate(center.current, mid);
      const fromZoom = zoom.current;
      const toZoom = zoomFor(to);
      setLapse({ index: i, trip, place, done: false });
      await play(0.8, EASE, (t) => {
        center.current = pan(t) as Point;
        zoom.current = fromZoom + (toZoom - fromZoom) * t;
      });
      if (cancelled) return;
      const duration = Math.min(2.2, 0.9 + km(to) / 7000);
      const out = geoInterpolate(mid, to);
      flight.current = { id: place.id, from: home, to, progress: 0 };
      await play(duration, "linear", (t) => {
        const e = easeInOut(t);
        if (flight.current) flight.current.progress = e;
        center.current = out(e) as Point;
      });
      if (cancelled) return;
      reveal.current?.add(place.id);
      await wait(650);
      if (cancelled) return;
      const back = geoInterpolate(to, mid);
      flight.current = { id: place.id, from: to, to: home, progress: 0 };
      await play(duration, "linear", (t) => {
        const e = easeInOut(t);
        if (flight.current) flight.current.progress = e;
        center.current = back(e) as Point;
      });
      if (cancelled) return;
      flight.current = null;
    }

    resetZoom();
    lapseMoving.current = false;
    reveal.current = null;
    setLapse({ index: chronological.length, trip: null, place: null, done: true });
  };

  const pick = (id: string) => {
    stopLapse();
    setArrivedId(null);
    setSelectedId((cur) => (cur === id ? null : id));
  };

  const visit = (id: string) => {
    const pickTrip =
      trips
        .filter((t) => t.placeId === id)
        .sort((a, b) => b.start.localeCompare(a.start))[0] ?? null;
    if (!pickTrip) return;
    if (pickTrip.id === selectedId && arrivedId === id) return;
    stopLapse();
    jump.current = true;
    setArrivedId(null);
    setSelectedId(pickTrip.id);
  };

  const placeAt = (x: number, y: number) => {
    const projection = projector.current;
    const geo = projection?.invert?.([x, y]);
    if (!geo || geoDistance(geo, center.current) > Math.PI / 2) return null;
    const ranked = places
      .map((p) => ({ p, d: geoDistance(geo, [p.lng, p.lat]) }))
      .sort((a, b) => a.d - b.d);
    if (ranked[0] && ranked[0].d < 0.05 / zoom.current) return ranked[0].p;
    const region = regions.find(
      (r) => visitedRegions.has(r.properties.id) && geoContains(r, geo),
    );
    if (region)
      return (
        ranked.find(({ p }) => regionOf.get(p.id) === region.properties.id)
          ?.p ?? null
      );
    const country = countries.find(
      (c) =>
        !split.has(String(c.id)) &&
        visited.has(String(c.id)) &&
        geoContains(c, geo),
    );
    if (!country) return null;
    return ranked.find(({ p }) => p.code === String(country.id))?.p ?? null;
  };

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom.current = Math.max(
        0.9,
        Math.min(8, zoom.current * Math.exp(-e.deltaY * 0.0015)),
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [size]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (flight.current && flight.current.progress < 1) return;
    if (lapseMoving.current) return;
    dragging.current = true;
    last.current = { x: e.clientX, y: e.clientY };
    down.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging.current || !size || !last.current) return;
    const k = 180 / (Math.PI * (size / 2 - 14) * zoom.current);
    const dx = e.clientX - last.current.x;
    const dy = e.clientY - last.current.y;
    last.current = { x: e.clientX, y: e.clientY };
    const [lng, lat] = center.current;
    center.current = [lng - dx * k, Math.max(-70, Math.min(70, lat + dy * k))];
  };
  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragging.current = false;
    last.current = null;
    const start = down.current;
    down.current = null;
    if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5)
      return;
    const rect = e.currentTarget.getBoundingClientRect();
    const hit = placeAt(e.clientX - rect.left, e.clientY - rect.top);
    if (hit) visit(hit.id);
  };

  useEffect(() => {
    if (trip) preloadPhotos(trip.photos);
  }, [trip]);

  const arrived = selected && arrivedId === selected.id ? selected : null;

  return (
    <div
      className={styles.atlas}
      ref={wrap}
      style={
        {
          "--globe": `${size}px`,
          "--side": `${side}px`,
        } as React.CSSProperties
      }
    >
      <div className={styles.globeWrap}>
        <canvas
          ref={canvas}
          className={styles.globe}
          style={{ width: size || undefined, height: size || undefined }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-label="다녀온 곳이 표시된 지구본"
          role="img"
        />
        <button
          type="button"
          className={styles.lapseButton}
          onClick={() => {
            if (stopLapse()) resetZoom();
            else startLapse();
          }}
          aria-pressed={!!lapse}
        >
          {lapse ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="6" y="6" width="12" height="12" rx="2" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" />
            </svg>
          )}
          {lapse ? (lapse.done ? "닫기" : "멈추기") : "타임랩스"}
        </button>
        <AnimatePresence>
          {arrived && (
            <motion.div
              key={arrived.id}
              className={styles.postcard}
              initial={{ opacity: 0, y: 24, rotate: -8, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, rotate: -3, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 240, damping: 20 }}
            >
              <div className={styles.polaroid}>
                {trip?.photos[0] ? (
                  <div className={styles.photo}>
                    <Image
                      src={trip.photos[0].src}
                      alt={trip.photos[0].caption}
                      fill
                      sizes={PHOTO_SIZES}
                    />
                  </div>
                ) : (
                  <div className={`${styles.photo} ${styles.photoEmpty}`}>
                    <span className={myfont.className}>
                      사진은 고르는 중이에요
                    </span>
                  </div>
                )}
                <p className={`${styles.caption} ${myfont.className}`}>
                  {arrived.city}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className={styles.journal}>
        <AnimatePresence mode="wait">
          {lapse ? (
            <motion.div
              key="lapse"
              className={styles.lapseHud}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={lapse.done ? "done" : (lapse.trip?.id ?? "ready")}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                >
                  {lapse.done ? (
                    <>
                      <p className={`${styles.lapseCity} ${myfont.className}`}>
                        {totals.trips}번 떠났다가 돌아왔어요
                      </p>
                      <dl className={styles.totals}>
                        <div className={styles.totalWide}>
                          <dt>총 이동 거리</dt>
                          <dd>
                            {totals.km.toLocaleString("ko-KR")}
                            <small>km</small>
                          </dd>
                          <p>지구 {totals.laps.toFixed(1)}바퀴만큼 날았어요</p>
                        </div>
                        <div>
                          <dt>가본 나라</dt>
                          <dd>
                            {totals.countries}
                            <small>개국</small>
                          </dd>
                        </div>
                        <div>
                          <dt>가본 도시</dt>
                          <dd>
                            {totals.cities}
                            <small>곳</small>
                          </dd>
                        </div>
                        <div>
                          <dt>여행</dt>
                          <dd>
                            {totals.trips}
                            <small>번</small>
                          </dd>
                        </div>
                        <div>
                          <dt>첫 여행</dt>
                          <dd>
                            {totals.since}
                            <small>년</small>
                          </dd>
                        </div>
                      </dl>
                    </>
                  ) : lapse.trip && lapse.place ? (
                    <>
                      <p className={styles.lapseDate}>
                        {lapse.trip.start.slice(0, 7)}
                      </p>
                      <p className={`${styles.lapseCity} ${myfont.className}`}>
                        {(lapse.trip.cities ?? [lapse.place.city]).join(", ")}
                        {lapse.trip.with[0] && (
                          <span> · {lapse.trip.with[0]}</span>
                        )}
                      </p>
                    </>
                  ) : (
                    <p className={`${styles.lapseCity} ${myfont.className}`}>
                      처음부터 다시 떠나볼게요
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
              {!lapse.done && (
                <p className={styles.lapseCount}>
                  {Math.max(0, lapse.index + 1)} / {chronological.length}
                </p>
              )}
            </motion.div>
          ) : arrived && trip ? (
            <motion.div
              key={trip.id}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <Postcards
                trip={trip}
                city={arrived.city}
                country={arrived.country}
                from={ORIGINS[trip.from ?? arrived.from]?.city ?? HOME.city}
                route={[trip.from ?? arrived.from, trip.airport ?? arrived.airport]}
                km={kmFrom(trip.from ?? arrived.from, arrived)}
              />
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              className={`${styles.journalHint} ${myfont.className}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {selected ? "날아가는 중이에요…" : "← 왼쪽에서 티켓을 골라보세요"}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className={styles.side}>
        <div className={styles.calendar}>
          <div className={styles.yearRow}>
            <button
              type="button"
              className={styles.yearArrow}
              onClick={() => setYear((y) => y - 1)}
              aria-label="이전 해"
            >
              ‹
            </button>
            <span className={styles.year}>{year}</span>
            <button
              type="button"
              className={styles.yearArrow}
              onClick={() => setYear((y) => y + 1)}
              aria-label="다음 해"
            >
              ›
            </button>
            <button
              type="button"
              className={`${styles.all} ${month === null ? styles.monthActive : ""}`}
              onClick={() => setMonth(null)}
            >
              전체
            </button>
          </div>
          <div className={styles.months}>
            {MONTHS.map((m, k) => (
              <button
                key={m}
                type="button"
                className={`${styles.month} ${month === m ? styles.monthActive : ""} ${counts[k] ? styles.monthHas : ""}`}
                onClick={() => setMonth((cur) => (cur === m ? null : m))}
                aria-pressed={month === m}
              >
                {m}월
              </button>
            ))}
          </div>
        </div>
        <ol className={styles.tickets}>
          {tickets.length === 0 && (
            <li className={`${styles.empty} ${myfont.className}`}>
              이 달엔 여행을 안 갔어요.
            </li>
          )}
          {tickets.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                className={`${styles.ticket} ${t.id === selectedId ? styles.ticketActive : ""}`}
                onClick={() => pick(t.id)}
                aria-pressed={t.id === selectedId}
                aria-label={`${t.city} 항공권`}
              >
                <span className={styles.main}>
                  <span className={styles.head}>
                    <span>JUYEAR AIR</span>
                    <span>BOARDING PASS</span>
                  </span>
                  <span className={styles.legs}>
                    <span className={styles.leg}>
                      <span className={styles.code}>{t.from}</span>
                      <span className={styles.place}>
                        {AIRPORTS[t.from] ?? t.from}
                      </span>
                    </span>
                    <span className={styles.path} aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                      </svg>
                    </span>
                    <span className={`${styles.leg} ${styles.legTo}`}>
                      <span className={styles.code}>{t.airport}</span>
                      <span className={styles.place}>
                        {AIRPORTS[t.airport] ?? t.city}
                      </span>
                    </span>
                  </span>
                  <span className={styles.fields}>
                    <span>
                      <em>FLIGHT</em>JY {String(101 + t.order * 7)}
                    </span>
                    <span>
                      <em>SEAT</em>
                      {12 + t.order}
                      {"ACDF"[t.order % 4]}
                    </span>
                    <span>
                      <em>DATE</em>
                      {t.start || "—"}
                    </span>
                    <span>
                      <em>DISTANCE</em>
                      {t.km.toLocaleString("ko-KR")}km
                    </span>
                  </span>
                </span>
                <span className={styles.stub}>
                  <span className={styles.stubLabel}>{t.country}</span>
                  <span className={styles.stubCode}>{t.airport}</span>
                  <span className={styles.barcode} aria-hidden="true" />
                </span>
                {arrivedId === t.placeId && t.id === selectedId && (
                  <motion.span
                    className={`${styles.stamp} ${myfont.className}`}
                    initial={{ scale: 1.8, opacity: 0, rotate: -24 }}
                    animate={{ scale: 1, opacity: 1, rotate: -14 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                  >
                    도착
                  </motion.span>
                )}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
