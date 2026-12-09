export type Place = {
  id: string;
  city: string;
  cityEn: string;
  country: string;
  countryEn: string;
  iso: string;
  code: string;
  from: string;
  airport: string;
  lat: number;
  lng: number;
};

export const HOME = {
  city: "인천",
  cityEn: "INCHEON",
  lat: 37.46,
  lng: 126.44,
};

export const ORIGINS: Record<string, { city: string; lat: number; lng: number }> = {
  ICN: { city: "인천", lat: 37.46, lng: 126.44 },
  GMP: { city: "김포", lat: 37.56, lng: 126.8 },
};

export const AIRPORTS: Record<string, string> = {
  ICN: "인천",
  GMP: "김포",
  CJU: "제주",
  PVG: "푸둥",
  FUK: "후쿠오카",
  KIX: "간사이",
  UKB: "고베",
  NRT: "나리타",
  CTS: "신치토세",
  TPE: "타오위안",
  DAD: "다낭",
  SFO: "샌프란시스코",
};

const places: Place[] = [
  {
    id: "shanghai",
    from: "ICN",
    airport: "PVG",
    city: "상하이",
    cityEn: "SHANGHAI",
    country: "중국",
    countryEn: "CHINA",
    iso: "CHN",
    code: "156",
    lat: 31.23,
    lng: 121.47,
  },
  {
    id: "jeju",
    from: "GMP",
    airport: "CJU",
    city: "제주도",
    cityEn: "JEJU",
    country: "대한민국",
    countryEn: "KOREA",
    iso: "KOR",
    code: "410",
    lat: 33.38,
    lng: 126.55,
  },
  {
    id: "fukuoka",
    from: "ICN",
    airport: "FUK",
    city: "후쿠오카",
    cityEn: "FUKUOKA",
    country: "일본",
    countryEn: "JAPAN",
    iso: "JPN",
    code: "392",
    lat: 33.59,
    lng: 130.4,
  },
  {
    id: "osaka",
    from: "ICN",
    airport: "KIX",
    city: "오사카",
    cityEn: "OSAKA",
    country: "일본",
    countryEn: "JAPAN",
    iso: "JPN",
    code: "392",
    lat: 34.69,
    lng: 135.5,
  },
  {
    id: "tokyo",
    from: "ICN",
    airport: "NRT",
    city: "도쿄",
    cityEn: "TOKYO",
    country: "일본",
    countryEn: "JAPAN",
    iso: "JPN",
    code: "392",
    lat: 35.68,
    lng: 139.69,
  },
  {
    id: "sapporo",
    from: "ICN",
    airport: "CTS",
    city: "삿포로",
    cityEn: "SAPPORO",
    country: "일본",
    countryEn: "JAPAN",
    iso: "JPN",
    code: "392",
    lat: 43.06,
    lng: 141.35,
  },
  {
    id: "taipei",
    from: "ICN",
    airport: "TPE",
    city: "타이베이",
    cityEn: "TAIPEI",
    country: "대만",
    countryEn: "TAIWAN",
    iso: "TWN",
    code: "158",
    lat: 25.03,
    lng: 121.56,
  },
  {
    id: "danang",
    from: "ICN",
    airport: "DAD",
    city: "다낭",
    cityEn: "DA NANG",
    country: "베트남",
    countryEn: "VIETNAM",
    iso: "VNM",
    code: "704",
    lat: 16.05,
    lng: 108.2,
  },
  {
    id: "san-francisco",
    from: "ICN",
    airport: "SFO",
    city: "샌프란시스코",
    cityEn: "SAN FRANCISCO",
    country: "미국",
    countryEn: "USA",
    iso: "USA",
    code: "840",
    lat: 37.77,
    lng: -122.42,
  },
];

export default places;
