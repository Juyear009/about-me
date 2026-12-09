import type { StaticImageData } from "next/image";
import senecaCover from "@/assets/shelf/seneca-today.jpg";
import schopenhauerCover from "@/assets/shelf/schopenhauer-life.jpg";

export type Quote = { text: string; page: number };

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
  quotes: Quote[];
  thoughts: string[];
  questions: string[];
};

const books: Book[] = [
  {
    id: "schopenhauer-life",
    title: "쇼펜하우어 인생수업",
    subtitle: "한 번뿐인 삶 이렇게 살아라",
    author: "아르투어 쇼펜하우어",
    translator: "김지민",
    publisher: "하이스트",
    published: "2024.02.20",
    pages: 224,
    isbn: "9791193282045",
    cover: schopenhauerCover,
    spine: "#3b3a38",
    spineText: "#d9b866",
    readFrom: "2026.12.09",
    readTo: "",
    quotes: [],
    thoughts: [],
    questions: [],
  },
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
    readTo: "2026.12.06",
    quotes: [
      { text: "우리에게 주어진 시간이 짧은 것이 아니다. 다만 우리가 너무 많이 낭비할 뿐이다.", page: 17 },
      { text: "우리는 재산을 소유한다고 생각하지만, 실은 재산이 우리를 소유하고 있다. 지키느라 불안하고, 불리느라 바쁘고, 잃을까 봐 잠을 못 잔다. 주인은 재산인데, 노예는 우리다.", page: 87 },
      { text: "역경에 한번도 시험받지 않은 사람보다 불행한 사람은 없다. 자기 자신을 증명할 기회가 없었기 때문이다.", page: 200 },
      { text: "소크라테스가 마지막 순간에 평온할 수 있었던 것은 그가 특별한 용기를 가져서가 아니다. 그가 이미 매일을 마지막처럼 살았기 때문이다.", page: 227 },
    ],
    thoughts: [
      "이 책은 5부로 이루어져 있으며 부의 소유, 운명, 죽음 등을 다루지만 결국 시간에 대해서 이야기하고 있다. 이 책에서 말하는 제대로 시간을 사는 방법은 자기 자신과 마주하는 것이라고 한다. 하지만 대부분의 사람들은 시간이 남으면 외부로 사용한다. 부를 위해서, 명예를 위해서.",
      "그래서 이 책이 던지는 중요한 질문이 한 가지 있다.",
      "“당신의 직위, 이름, 평판, 역할을 빼면 무엇이 남는가?”",
      "우리는 보통 우리의 직위, 이름, 평판, 역할을 위해서 산다. 하지만 이 책에서 이 모든 것은 운명이며, 소유하는 것이 아니라 잠깐 빌리는 것이라고 한다. 우리는 잠깐 빌린 것을 소유라고 착각하며, 평생을 이를 위해 살아간다. 결국 운명이 이를 가져갈 때가 되면 그때서야 사람들은 허무함을 느끼는 것이다.",
      "나는 나의 직위, 이름, 평판, 역할을 빼면 무엇이 남지? 라는 질문에 답할 수 없었다. 나도 시간을 살고 있는 것이 아니구나 라는 생각이 들었다. 시간이 남으면 뭔가 해야 한다는 생각이 들었다. 진짜 나 자신을 마주하려는 생각은 해보지 못했다.",
      "오늘이 마지막일 수도 있다. 마지막 날에도 시간을 이렇게 쓸 것인가?",
      "이 책에서 하고 싶은 말은 부와 명예를 멀리하라는 것이 아니다. 부와 명예 위에 삶을 올리는 것이 아니라, 삶 위에 부와 명예를 올리라는 것이다. 나중에 운명이 부와 명예를 가져가도 삶은 남아 있을 수 있도록.",
      "평소에도 생각을 많이 하는 편이지만, 이 책을 통해 앞으로는 내면을 알아보기 위해 많은 생각을 해볼까 한다. 내가 지금 가지고 있는 꿈과 목표가 진짜 내가 원하는 것인지, 그것을 이루고 난 후에 하루아침에 잃어도 난 흔들리지 않을 수 있는지, 내가 목표의 노예는 아닐지.",
      "이 책을 통해 시간이라는 것을 어떻게 바라봐야 하는지, 삶을 어떻게 살아가야 하는지 생각해볼 수 있었다. 아직 이 내용을 다 이해하고 삶의 방향을 정하기에는 이르지만, 도움이 되는 책이었던 것은 분명하다.",
      "최근 AI 시대 개발자의 미래에 대해서 고민하면서 정말 많은 생각을 했고, 회의감도 느꼈다. 뭔가 다 의미가 없는 것처럼 느껴졌다. 그래서 무언가 깨달음이 필요했고 철학 책을 읽어보고 싶다는 생각이 들었다.",
      "이 책은 내 고민과 생각에 적합한 책이었던 것 같다. 지금 당장 개발자의 미래에 대한 고민을 해결할 수 있는 것은 아니지만, 고민에 대한 접근 관점을 넓힐 수 있었다. 어쩌면 지금 이 고민조차 시간을 제대로 살지 못하는 것일 수 있다. 하지만 앞으로는 시간을 좀 더 잘 살아보려고 한다.",
    ],
    questions: [
      "나는 시간을 살고 있는가, 흘려보내고 있는가",
      "내가 원하는 미래와 목표는 진짜 내가 원하는 것인가",
      "내가 원하는 목표는 행복의 도구인가, 행복 그 자체인가",
    ],
  },
];

export default books;
