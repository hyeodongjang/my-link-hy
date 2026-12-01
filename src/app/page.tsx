import { EmailModalTrigger } from "@/components/EmailModalTrigger";
import {
  TossDirectoryAndStack,
  type TossLinkItem,
} from "@/components/TossProfileInteractive";
import styles from "./page.module.css";

const DEVELOPER_EMAIL = "hyeodongjang@gmail.com";

const TOSS_LINKS: TossLinkItem[] = [
  {
    id: "github",
    title: "GitHub 보러가기",
    subtitle: "진행 중인 프로젝트와 코드를 모아뒀어요",
    href: "https://github.com",
    badge: "코드 저장소",
    category: "dev",
    iconType: "github",
    external: true,
  },
  {
    id: "email",
    title: "이메일로 문의하기",
    subtitle: "협업이나 궁금한 점이 있다면 편하게 연락해 주세요",
    href: `mailto:${DEVELOPER_EMAIL}`,
    badge: "바로 연락",
    category: "contact",
    iconType: "mail",
    emailAddress: DEVELOPER_EMAIL,
  },
  {
    id: "philosophy",
    title: "일하는 방식 살펴보기",
    subtitle: "사용자 중심으로 문제를 풀고 기록하며 성장해요",
    href: "#philosophy",
    category: "project",
    iconType: "compass",
  },
  {
    id: "stack",
    title: "기술 스택 확인하기",
    subtitle: "React와 Next.js, TypeScript를 주로 다뤄요",
    href: "#stack",
    category: "dev",
    iconType: "layers",
  },
];

const STACK_CHIPS = ["#Frontend", "#React", "#Next.js", "#TypeScript"];

export default function Home() {
  return (
    <div className={styles.shell}>
      {/* TopAppBar (56pt) */}
      <header className={styles.topAppBar}>
        <div className={styles.topAppBarInner}>
          <a href="#profile" className={styles.appTitle}>
            My Link
          </a>
          <EmailModalTrigger
            email={DEVELOPER_EMAIL}
            className={styles.topActionBtn}
          >
            문의하기
          </EmailModalTrigger>
        </div>
      </header>

      <main className={styles.main}>
        {/* Hero Profile Card */}
        <section
          id="profile"
          aria-labelledby="hero-heading"
          className={styles.heroCard}
        >
          <div className={styles.heroBadgeRow}>
            <span className={styles.brandChip}>개발자 프로필</span>
            <span className={styles.subCaption}>한양대 바이브 코딩</span>
          </div>

          <h1 id="hero-heading" className={styles.heroHeading}>
            안녕하세요,
            <br />
            아이디어를 코드로 실현하는 개발자예요
          </h1>

          <p className={styles.heroBody}>
            사용자 중심의 경험을 고민하며 일상의 문제를 기술로 해결하는 것을
            좋아해요. 새로운 기술을 탐구하고, 배운 내용을 기록하며 함께 성장하는
            개발 문화를 지향해요.
          </p>

          <ul className={styles.chipRow} aria-label="주요 기술 태그">
            {STACK_CHIPS.map((chip) => (
              <li key={chip} className={styles.chip}>
                {chip}
              </li>
            ))}
          </ul>

          <div className={styles.ctaStack}>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnXlPrimary}
            >
              GitHub 보러가기
            </a>
            <EmailModalTrigger
              email={DEVELOPER_EMAIL}
              className={styles.btnXlSecondary}
            >
              이메일로 문의하기
            </EmailModalTrigger>
          </div>
        </section>

        {/* Directory & Tech Stack Interactive Sections */}
        <TossDirectoryAndStack links={TOSS_LINKS} email={DEVELOPER_EMAIL} />

        {/* Philosophy Summary Card */}
        <section
          id="philosophy"
          aria-labelledby="philosophy-heading"
          className={styles.philosophyCard}
        >
          <h2 id="philosophy-heading" className={styles.sectionTitle}>
            이런 마음으로 만들어요
          </h2>

          <ul className={styles.philosophyList}>
            <li className={styles.philosophyItem}>
              <span className={styles.stepNum}>1</span>
              <div>
                <p className={styles.stepTitle}>사용자의 시간을 아껴줘요</p>
                <p className={styles.stepDesc}>
                  복잡한 과정은 덜어내고 한눈에 이해할 수 있는 화면을 고민해요.
                </p>
              </div>
            </li>
            <li className={styles.philosophyItem}>
              <span className={styles.stepNum}>2</span>
              <div>
                <p className={styles.stepTitle}>배운 내용은 꼭 기록해요</p>
                <p className={styles.stepDesc}>
                  새롭게 익힌 기술과 문제 해결 과정을 정리해 팀과 함께 나눠요.
                </p>
              </div>
            </li>
          </ul>
        </section>

        {/* BottomInfo Pill */}
        <div className={styles.bottomInfoWrap}>
          <span className={styles.bottomInfoPill}>
            편한 시간에 언제든 이메일로 연락해 주세요
          </span>
        </div>

        <footer className={styles.footer}>
          <p className={styles.footerText}>
            © 2026 My Link · 한양대학교 아이디어를 현실로 - 바이브 코딩
          </p>
        </footer>
      </main>

      {/* Floating TabBar (max-width 420px, radius-3xl 24px, 1px grey-200) */}
      <nav aria-label="하단 탭 바" className={styles.floatingTabBarWrap}>
        <div className={styles.floatingTabBar}>
          <a href="#profile" className={styles.tabItemActive}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
            </svg>
            <span>프로필</span>
          </a>

          <a href="#links" className={styles.tabItem}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
            <span>링크</span>
          </a>

          <a href="#stack" className={styles.tabItem}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
              <path d="m3 12 9 4.5 9-4.5" />
            </svg>
            <span>스택</span>
          </a>

          <EmailModalTrigger
            email={DEVELOPER_EMAIL}
            className={styles.tabItem}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
            <span>문의</span>
          </EmailModalTrigger>
        </div>
      </nav>
    </div>
  );
}
