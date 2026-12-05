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
  photos: string[];
};

export const HOME = {
  city: "동탄",
  cityEn: "DONGTAN",
  lat: 37.2,
  lng: 127.07,
};

const places: Place[] = [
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
    photos: [],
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
    photos: [],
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
    photos: [],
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
    photos: [],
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
    photos: [],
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
    photos: [],
  },
  {
    id: "vietnam",
    from: "ICN",
    airport: "DAD",
    city: "베트남",
    cityEn: "VIETNAM",
    country: "베트남",
    countryEn: "VIETNAM",
    iso: "VNM",
    code: "704",
    lat: 16.05,
    lng: 108.2,
    photos: [],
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
    photos: [],
  },
];

export default places;
