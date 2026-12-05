export type Trip = {
  id: string;
  placeId: string;
  date: string;
  photos: string[];
};

const trips: Trip[] = [
  { id: "jeju-1", placeId: "jeju", date: "", photos: [] },
  { id: "fukuoka-1", placeId: "fukuoka", date: "", photos: [] },
  { id: "osaka-1", placeId: "osaka", date: "", photos: [] },
  { id: "tokyo-1", placeId: "tokyo", date: "", photos: [] },
  { id: "sapporo-1", placeId: "sapporo", date: "", photos: [] },
  { id: "taipei-1", placeId: "taipei", date: "", photos: [] },
  { id: "vietnam-1", placeId: "vietnam", date: "", photos: [] },
  { id: "san-francisco-1", placeId: "san-francisco", date: "", photos: [] },
];

export default trips;
