import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.badge}>
          <span>👨‍💻</span>
          <span>개발자 프로필</span>
        </div>

        <div className={styles.intro}>
          <h1>
            안녕하세요, <br />
            아이디어를 코드로 실현하는 개발자입니다.
          </h1>
          <p>
            사용자 중심의 경험을 고민하며 일상의 문제를 기술로 해결하는 것을 좋아합니다.
            새로운 기술을 적극적으로 탐구하고, 배운 내용을 기록하며 함께 성장하는 개발 문화를 지향합니다.
          </p>
          <div className={styles.tags}>
            <span className={styles.tag}>#Frontend</span>
            <span className={styles.tag}>#React</span>
            <span className={styles.tag}>#Next.js</span>
            <span className={styles.tag}>#TypeScript</span>
          </div>
        </div>

        <div className={styles.ctas}>
          <a
            className={styles.primary}
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub 둘러보기
          </a>
          <a
            className={styles.secondary}
            href="mailto:hyeodongjang@gmail.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            이메일 문의
          </a>
        </div>
      </main>
    </div>
  );
}
