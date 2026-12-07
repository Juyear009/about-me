"use client";

import SkillIcon from "@/components/SkillIcon";
import styles from "./page.module.css";
import Image from "next/image";
import FadeIn from "@/components/FadeIn";
import CountUp from "@/components/CountUp";
import ConsoleGreeting from "@/components/ConsoleGreeting";
import IconRain from "@/components/IconRain";
import timeline from "@/data/timeline";
import SectionNav from "@/components/SectionNav";
import CursorStage from "@/components/cursorStage/CursorStage";
import { myfont } from "./fonts";
import { useRouter } from "next/navigation";
// import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

/** 글자 하나씩 감싸 개별 hover 반응을 준다. 단어 단위로 묶어 줄바꿈은 막는다 */
function SplitText({ text }: { text: string }) {
  const words = text.split(" ");

  return (
    <>
      {words.map((word, wordIndex) => (
        <Fragment key={wordIndex}>
          {wordIndex > 0 && " "}
          <span className={styles.titleWord}>
            {Array.from(word).map((char, charIndex) => (
              <span key={charIndex} className={styles.titleChar}>
                {char}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </>
  );
}

function TimelineImage({ src }: { src: string }) {
  return (
    <div
      className={`${styles.timelineImg} ${styles.hudCorners} ${styles.hudCornersInside}`}
      data-draw="grow"
    >
      <Image
        height={250}
        width={400}
        src={src}
        alt="타임라인 이미지"
        loading="eager"
      />
    </div>
  );
}

export default function Home() {
  const router = useRouter();

  // 프로필 사진이 커서 쪽으로 살짝 기울어지도록 하는 값
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [12, -12]), {
    stiffness: 180,
    damping: 18,
  });
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-12, 12]), {
    stiffness: 180,
    damping: 18,
  });

  const handleTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const resetTilt = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  // 프로필 사진을 다섯 번 연달아 누르면 한 바퀴 돈다
  const [profileClicks, setProfileClicks] = useState(0);
  const [profileSpinning, setProfileSpinning] = useState(false);

  const handleProfileClick = () => {
    if (profileSpinning) return;
    setProfileClicks((count) => {
      if (count + 1 >= 5) {
        setProfileSpinning(true);
        return 0;
      }
      return count + 1;
    });
  };

  useEffect(() => {
    if (!profileSpinning) return;
    const timer = setTimeout(() => setProfileSpinning(false), 2600);
    return () => clearTimeout(timer);
  }, [profileSpinning]);

  // OTHERS 박스를 다섯 번 누르면 적혀 있는 기술들이 쏟아진다
  const [othersClicks, setOthersClicks] = useState(0);
  const [raining, setRaining] = useState(false);

  const handleOthersClick = () => {
    if (raining) return;
    setOthersClicks((count) => {
      if (count + 1 >= 5) {
        setRaining(true);
        return 0;
      }
      return count + 1;
    });
  };

  useEffect(() => {
    if (!raining) return;
    const timer = setTimeout(() => setRaining(false), 6000);
    return () => clearTimeout(timer);
  }, [raining]);

  const codingWords = [
    "개발자",
    "프로그래머",
    "React",
    "Next",
    "JS",
    "TS",
    "Nest",
    "Python",
    "네트워크",
    "리눅스",
    "MySQL",
    "AI",
  ];
  const designWords = [
    "UI/UX",
    "디자인",
    "철학",
    "After Effect",
    "Illustrator",
    "INTJ",
    "남자",
    "20살",
    "백준 플레티넘",
    "창업",
  ];
  const backendSkills = [
    {
      name: "Python",
      default: "/skill_icons/black_python.png",
      hover: "/skill_icons/color_python.png",
      size: 90,
    },
    {
      name: "JavaScript",
      default: "/skill_icons/black_js.png",
      hover: "/skill_icons/color_js.png",
      size: 90,
    },
    {
      name: "TypeScript",
      default: "/skill_icons/black_ts.png",
      hover: "/skill_icons/color_ts.png",
      size: 90,
    },
    {
      name: "C",
      default: "/skill_icons/black_c.png",
      hover: "/skill_icons/color_c.png",
      size: 90,
    },
    {
      name: "Nest",
      default: "/skill_icons/black_nest.png",
      hover: "/skill_icons/color_nest.png",
      size: 90,
    },
    {
      name: "MySQL",
      default: "/skill_icons/black_mysql.png",
      hover: "/skill_icons/color_mysql.png",
      size: 100,
    },
  ];
  const frontendSkills = [
    {
      name: "Html",
      default: "/skill_icons/black_html.png",
      hover: "/skill_icons/color_html.png",
      size: 90,
    },
    {
      name: "Css",
      default: "/skill_icons/black_css2.png",
      hover: "/skill_icons/color_css.png",
      size: 90,
    },
    {
      name: "React",
      default: "/skill_icons/black_react.png",
      hover: "/skill_icons/color_react.png",
      size: 85,
    },
    {
      name: "Next",
      default: "/skill_icons/black_next.png",
      hover: "/skill_icons/color_next.png",
      size: 90,
    },
  ];
  const studySkills = [
    {
      name: "Java",
      default: "/skill_icons/black_java.png",
      hover: "/skill_icons/color_java.png",
      size: 90,
    },
    {
      name: "Git",
      default: "/skill_icons/black_git.png",
      hover: "/skill_icons/color_git.png",
      size: 90,
    },
    {
      name: "Linux",
      default: "/skill_icons/black_linux.png",
      hover: "/skill_icons/color_linux.png",
      size: 90,
    },
    {
      name: "AI",
      default: "/skill_icons/black_ai.png",
      hover: "/skill_icons/color_ai.png",
      size: 80,
    },
  ];

  return (
    <div className={styles.page}>
      <ConsoleGreeting />
      <SectionNav />
      {raining && <IconRain />}
      <CursorStage />
      <div className={styles.HeroSection} id="hero" data-scene="hero">
        <p className={styles.hudLabel} aria-hidden="true">
          <span>[01]</span>
          <span>HERO</span>
          <span>JUYEAR.DEV</span>
        </p>
        <div className={styles.titleSection}>
          <p className={styles.mainTitle1} data-draw="title1">
            <SplitText text="대학생 개발자" />
          </p>
          <p className={styles.mainTitle1} data-draw="title2">
            <SplitText text="JUYEAR" />
          </p>
          {/* <Link href="/afk" className={styles.afkLink} data-draw="afk">
            <span className={styles.afkBadge}>AFK</span>
            <span className={styles.afkText}>키보드 밖의 JUYEAR</span>
            <span className={styles.afkArrow}>→</span>
          </Link> */}
        </div>
        <div
          className={`${styles.profileTilt} ${styles.hudCorners}`}
          data-draw="profile"
          onMouseMove={handleTilt}
          onMouseLeave={resetTilt}
          onClick={handleProfileClick}
        >
          <motion.div style={{ rotateX, rotateY }}>
            <div className={profileSpinning ? styles.profileSpin : undefined}>
              <Image
                className={styles.profileImg}
                height={450}
                width={450}
                src={"/profile.png"}
                alt="프로필 사진"
              />
            </div>
          </motion.div>
          {profileSpinning && (
            <span className={styles.profileBubble}>그만 누르세요 😵‍💫</span>
          )}
        </div>
        <div className={styles.scrollHint} aria-hidden="true" data-draw="hint">
          <span className={styles.scrollHintText}>SCROLL</span>
          <span className={styles.scrollLine} />
        </div>
      </div>
      <div className={styles.keywordSection} data-scene="keywords" data-draw="box">
        <div className={styles.trackLeft}>
          {codingWords.map((w, i) => (
            <span key={`a-${i}`}>{w}</span>
          ))}
          {codingWords.map((w, i) => (
            <span key={`b-${i}`}>{w}</span>
          ))}
        </div>
        <div className={styles.trackRight}>
          {designWords.map((w, i) => (
            <span key={`a-${i}`}>{w}</span>
          ))}
          {designWords.map((w, i) => (
            <span key={`b-${i}`}>{w}</span>
          ))}
        </div>
      </div>
      <div className={styles.profileSummary} id="profile" data-scene="profile">
        <p className={styles.hudLabel} aria-hidden="true">
          <span>[02]</span>
          <span>PROFILE</span>
          <span>37.20N 127.07E</span>
        </p>
        <FadeIn>
          <div className={styles.profileSummaryHeading}>
            <p className={`${styles.profileSummaryTitle} glitch-hover`} data-draw="type">
              FULLSTACK <br />
              DEVELOPER
              <br />
              AI RESEARCHER
            </p>
            <div>
              <p className={styles.profileSummaryDes} data-draw="type">
                저는 다가오는 기술에 빠르게 적응하며,
                <br />
                단순히 기술을 활용하는 개발자가 아닌 <br />
                문제를 해결하는 개발자로 성장하고자 합니다.
              </p>
              <div className={styles.profileInfo}>
                <div data-draw="box" data-group="info">
                  <p className={styles.profileInfoTitle}>GENDER</p>
                  <p className={styles.profileInfoDes}>남자</p>
                </div>
                <div data-draw="dup" data-group="info">
                  <p className={styles.profileInfoTitle}>EDUCATION</p>
                  <p className={styles.profileInfoDes}>대학교 재학</p>
                </div>
                <div data-draw="dup" data-group="info">
                  <p className={styles.profileInfoTitle}>YEAR</p>
                  <p className={styles.profileInfoDes}>20살</p>
                </div>
              </div>
            </div>
          </div>
        </FadeIn>
        <FadeIn>
          <div className={styles.profileSummaryBoxes}>
            <div className={styles.profileSummaryBox1} data-draw="box" data-group="sbox">
              <p className={styles.boxTitle}>DONGTAN</p>
              <p className={styles.boxDes}>LOCATION</p>
            </div>
            <div className={styles.profileSummaryBox2} data-draw="dup" data-group="sbox">
              <p className={styles.boxTitle}>
                <CountUp to={7} suffix="+" />
              </p>
              <p className={styles.boxDes}>YEARS OF EXPERIENCE</p>
            </div>
            <div className={styles.profileSummaryBox1} data-draw="dup" data-group="sbox">
              <p className={styles.boxTitle}>2005.07.28</p>
              <p className={styles.boxDes}>DATE OF BIRTH</p>
            </div>
          </div>
        </FadeIn>
      </div>
      <div className={styles.skillSection} id="skills" data-scene="skills">
        <p className={styles.hudLabel} aria-hidden="true">
          <span>[03]</span>
          <span>SKILLS</span>
          <span>STACK.LIST</span>
        </p>
        <FadeIn>
          <div className={styles.skillSectionHeading}>
            <Image
              src={"/red_button.svg"}
              width={50}
              height={50}
              alt="빨간 아이콘"
              data-draw="pop"
            />
            <p className={`${styles.skillSectionTitle} glitch-hover`} data-draw="type">SKILLS</p>
            <p className={styles.skillSectionDes} data-draw="type">
              현재 기술 스택과 배우고 있는 기술을 정리해봤어요.
            </p>
          </div>
        </FadeIn>
        <div className={styles.skillBoxes}>
          <FadeIn>
            <div className={styles.skillBox} data-draw="box" data-group="skill">
              <span className={styles.label}>BACKEND</span>
              {backendSkills.map((skill) => (
                <SkillIcon key={skill.name} skill={skill} />
              ))}
            </div>
          </FadeIn>
          <FadeIn>
            <div className={styles.skillBox} data-draw="dup" data-group="skill">
              <span className={styles.label}>FRONTEND</span>
              {frontendSkills.map((skill) => (
                <SkillIcon key={skill.name} skill={skill} />
              ))}
            </div>
          </FadeIn>
          <FadeIn>
            <div className={styles.skillBox} data-draw="dup" data-group="skill">
              <span className={styles.label}>STUDY</span>
              {studySkills.map((skill) => (
                <SkillIcon key={skill.name} skill={skill} />
              ))}
            </div>
          </FadeIn>
          <FadeIn>
            <div
              className={`${styles.skillBox} ${styles.textBox}`}
              data-draw="grow"
              onClick={handleOthersClick}
            >
              <span className={styles.label}>OTHERS</span>
              <p>RAG · FASTAPI · EXPRESS · ARCHITECTURE · AWS · SENTRY · GRAFANA</p>
              <p>VERCEL · SUPABASE · POSTMAN · SWAGGER · NETWORK · K6 · SDD</p>
              <p>NOTION · GITHUB · PRISMA · FIREBASE · SLACK · JIRA · MARKETING</p>
            </div>
          </FadeIn>
        </div>
      </div>
      <div className={styles.timelineSection} id="timeline">
        <p className={styles.hudLabel} aria-hidden="true">
          <span>[04]</span>
          <span>TIMELINE</span>
          <span>2018 — 2026</span>
        </p>
        <FadeIn>
          <div className={styles.timelineSectionHeading} data-scene="timeline-0">
            <Image
              src={"/red_button.svg"}
              width={50}
              height={50}
              alt="빨간 아이콘"
              data-draw="pop"
            />
            <p className={`${styles.skillSectionTitle} glitch-hover`} data-draw="type">TIMELINE</p>
            <p className={styles.skillSectionDes} data-draw="type">
              주요 활동을 타임라인 형식으로 정리해봤어요.
            </p>
          </div>
        </FadeIn>
        <div className={styles.timelineBody}>
          {timeline.map((block, index) => (
            <FadeIn key={block.image}>
              <div
                className={styles.timelineDivide}
                data-scene={`timeline-${Math.floor(index / 2)}`}
              >
                {block.imageFirst && <TimelineImage src={block.image} />}
                <ul className={styles.timelineItems} data-draw="box">
                  {block.entries.map((entry) => (
                    <li
                      key={`${entry.date}-${entry.text}`}
                      className={styles.timelineItem}
                      data-draw="type"
                    >
                      <span className={styles.timelineDate}>{entry.date}</span>
                      <p className={styles.timelineText}>{entry.text}</p>
                    </li>
                  ))}
                </ul>
                {!block.imageFirst && <TimelineImage src={block.image} />}
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
      <div className={styles.mottoSection} id="motto">
        <p className={styles.hudLabel} aria-hidden="true">
          <span>[05]</span>
          <span>MOTTO</span>
          <span>MOTTO.TXT</span>
        </p>
        <FadeIn>
          <div className={styles.mottoSectionHeading} data-scene="motto">
            <Image
              src={"/red_button.svg"}
              width={50}
              height={50}
              alt="빨간 아이콘"
              data-draw="pop"
            />
            <p className={`${styles.skillSectionTitle} glitch-hover`} data-draw="type">MOTTO</p>
            <p className={styles.skillSectionDes} data-draw="type">제 인생 모토를 적어봤어요.</p>
            <p className={`${styles.motto} ${myfont.className}`} data-draw="type">
              <span className={styles.redQuot}>&quot;</span> 항상 위를 보는
              사람은 절대 바닥에 있지 않는다.{" "}
              <span className={styles.redQuot}>&quot;</span>
            </p>
          </div>
        </FadeIn>
      </div>
      <div className={styles.footerSection} data-scene="motto">
        <p className={`${styles.hudLabel} ${styles.hudLabelFooter}`} aria-hidden="true">
          <span>[06]</span>
          <span>CONTACT</span>
          <span>MAIL.OPEN</span>
        </p>
        <div className={styles.footerDivide}>
          <Image
            className={styles.footerImage}
            data-draw="pop"
            src={"/profile.png"}
            height={60}
            width={60}
            alt="링크드인 로고"
          />
          <p className={`${styles.footerTitle} glitch-hover`} data-draw="type">
            Contact Me.
          </p>
        </div>
        <div className={styles.footerDivide}>
          <div data-draw="type">
            <p className={styles.footerTitle}>© Made by JUYEAR</p>
            <a
              href="https://webflow.com/templates/html/moxa-portfolio-website-template?ps_partner_key=c3RldmViZW5qYW1pbnM2NjY1&ps_xid=mYzBdIG1FLNANI&gsxid=mYzBdIG1FLNANI&gspk=c3RldmViZW5qYW1pbnM2NjY1"
              className={styles.footerDes}
              target="_blank"
            >
              여기서 디자인을 참고했어요.
            </a>
          </div>
          <div className={styles.snsLinks}>
            <Image
              className={styles.snsLogo}
              data-draw="pop"
              data-group="sns"
              onClick={() =>
                router.push(
                  "https://www.linkedin.com/in/junhyeon-park-549046347/",
                )
              }
              src={"/sns_logos/linkedin_logo.png"}
              height={50}
              width={50}
              alt="링크드인 로고"
            />
            <Image
              className={styles.snsLogo}
              data-draw="dup"
              data-group="sns"
              onClick={() =>
                router.push("https://www.instagram.com/juyear_coding/?__pwa=1")
              }
              src={"/sns_logos/instagram_logo.png"}
              height={50}
              width={50}
              alt="인스타그램 로고"
            />
            <Image
              className={styles.snsLogo}
              data-draw="dup"
              data-group="sns"
              onClick={() => router.push("mailto:githubbruny@gmail.com")}
              src={"/sns_logos/gmail_logo.png"}
              height={50}
              width={50}
              alt="지메일 로고"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
