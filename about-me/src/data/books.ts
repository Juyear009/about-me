import type { StaticImageData } from "next/image";
import senecaCover from "@/assets/shelf/seneca-today.jpg";

export type Book = {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  translator?: string;
  publisher: string;
  published: string;
  pages: number;
  isbn: string;
  cover: StaticImageData;
  spine: string;
  spineText: string;
  readFrom: string;
  readTo: string;
  quotes: string[];
  thoughts: string[];
  questions: string[];
};

const books: Book[] = [
  {
    id: "seneca-today",
    title: "세네카, 오늘을 빼앗기고 있는 당신에게",
    subtitle: "LIFE IS NOT SHORT",
    author: "루키우스 안나이우스 세네카",
    translator: "하와이 대저택",
    publisher: "논픽션",
    published: "2026.07.01",
    pages: 236,
    isbn: "9791199489561",
    cover: senecaCover,
    spine: "#151313",
    spineText: "#e4332b",
    readFrom: "2026.12.01",
    readTo: "2026.12.02",
    quotes: ["인생은 짧은 것이 아니라, 우리가 그 많은 시간을 낭비하고 있을 뿐이다."],
    thoughts: [],
    questions: [],
  },
];

export default books;
