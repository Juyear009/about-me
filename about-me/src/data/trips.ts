export type Postcard = {
  src: string;
  caption: string;
};

export type Trip = {
  id: string;
  placeId: string;
  start: string;
  end: string;
  with: string[];
  cities?: string[];
  from?: string;
  airport?: string;
  nights?: number;
  note: string;
  photos: Postcard[];
};

const trip = (id: string, placeId: string, start: string, end: string, ...people: string[]): Trip => ({
  id,
  placeId,
  start,
  end,
  with: people,
  note: "",
  photos: [],
});

const trips: Trip[] = [
  { ...trip("osaka-2027-01", "osaka", "2027.01.04", "2027.01.07", "동네 친구 5명"), airport: "UKB", cities: ["오사카", "교토", "고베"] },
  { ...trip("shanghai-2026-12", "shanghai", "2026.12.19", "2026.12.22", "가족 4명"), cities: ["상하이"] },
  { ...trip("fukuoka-2026-05", "fukuoka", "2026.05.17", "2026.05.19", "가족 5명"), cities: ["후쿠오카"] },
  { ...trip("tokyo-2026-04", "tokyo", "2026.04.10", "2026.04.12", "동네 친구 2명"), cities: ["도쿄", "시부야"] },
  { ...trip("jeju-2025-08", "jeju", "2025.08.26", "2025.08.29", "가족 5명"), cities: ["제주시", "서귀포시"] },
  { ...trip("sapporo-2025-08", "sapporo", "2025.08.19", "2025.08.23", "대학교 친구 4명"), cities: ["삿포로", "오타루"] },
  { ...trip("san-francisco-2025-02", "san-francisco", "2025.02.01", "2025.02.07", "대학교 해외 연수 동기들"), cities: ["샌프란시스코", "산호세"] },
  { ...trip("taipei-2024-07", "taipei", "2024.07.02", "2024.07.05", "가족 5명"), cities: ["타이베이"] },
  { ...trip("danang-2023-12", "danang", "2023.12.18", "2023.12.21", "가족 5명"), cities: ["다낭", "하노이", "호치민"] },
  { ...trip("osaka-2017-04", "osaka", "2017.04", "", "초등학교 친구들"), nights: 3, cities: ["오사카", "교토"] },
];

const album = (id: string, count: number): Postcard[] =>
  Array.from({ length: count }, (_, i) => ({
    src: `/afk/trips/${id}/${String(i + 1).padStart(2, "0")}.jpg`,
    caption: "",
  }));

const photos: Record<string, Postcard[]> = {
  "danang-2023-12": album("danang-2023-12", 12),
  "taipei-2024-07": album("taipei-2024-07", 12),
  "sapporo-2025-08": album("sapporo-2025-08", 17),
  "san-francisco-2025-02": album("san-francisco-2025-02", 21),
  "jeju-2025-08": album("jeju-2025-08", 12),
  "tokyo-2026-04": album("tokyo-2026-04", 19),
  "fukuoka-2026-05": album("fukuoka-2026-05", 6),
  "shanghai-2026-12": album("shanghai-2026-12", 29),
};

for (const t of trips) t.photos = photos[t.id] ?? [];

export const monthOfTrip = (trip: Trip) => trip.start.slice(0, 7);

export default trips;
