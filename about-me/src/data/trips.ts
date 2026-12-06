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
  note: string;
  photos: Postcard[];
};

const blank = { start: "", end: "", with: [], note: "", photos: [] };

const trips: Trip[] = [
  { id: "jeju-1", placeId: "jeju", ...blank },
  { id: "fukuoka-1", placeId: "fukuoka", ...blank },
  { id: "osaka-1", placeId: "osaka", ...blank },
  { id: "tokyo-1", placeId: "tokyo", ...blank },
  { id: "sapporo-1", placeId: "sapporo", ...blank },
  { id: "taipei-1", placeId: "taipei", ...blank },
  { id: "vietnam-1", placeId: "vietnam", ...blank },
  { id: "san-francisco-1", placeId: "san-francisco", ...blank },
];

export const monthOfTrip = (trip: Trip) => trip.start.slice(0, 7);

export default trips;
