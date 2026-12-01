"use client";

import { useState } from "react";
import { EmailModalTrigger } from "./EmailModalTrigger";
import styles from "./Toss.module.css";

export interface TossLinkItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  badge?: string;
  category: "dev" | "contact" | "project";
  iconType: "github" | "mail" | "compass" | "layers";
  external?: boolean;
  emailAddress?: string;
}

const STACK_SEGMENTS = [
  {
    id: "frontend",
    label: "Frontend",
    title: "사용자 경험을 가장 먼저 생각해요",
    description:
      "시맨틱 마크업과 웹 접근성을 바탕으로 누구나 편하게 쓸 수 있는 인터페이스를 만들어요.",
    metric: "UI / UX",
  },
  {
    id: "react",
    label: "React",
    title: "예측 가능한 컴포넌트 구조를 설계해요",
    description:
      "재사용 가능한 UI 블록과 깔끔한 상태 관리로 유지보수하기 좋은 코드를 작성해요.",
    metric: "React 19",
  },
  {
    id: "nextjs",
    label: "Next.js",
    title: "빠르고 안정적인 웹 서비스를 구현해요",
    description:
      "App Router와 서버 컴포넌트를 활용해 빠른 초기 로딩과 매끄러운 화면 전환을 제공해요.",
    metric: "Next.js 16",
  },
  {
    id: "typescript",
    label: "TypeScript",
    title: "타입으로 안전한 협업을 만들어요",
    description:
      "컴파일 단계에서 오류를 먼저 잡아내고, 명확한 데이터 구조로 팀의 생산성을 높여요.",
    metric: "Strict",
  },
] as const;

function RowIcon({ type }: { type: TossLinkItem["iconType"] }) {
  switch (type) {
    case "github":
      return (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
        </svg>
      );
    case "mail":
      return (
        <svg
          width="22"
          height="22"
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
      );
    case "compass":
      return (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" />
        </svg>
      );
    case "layers":
      return (
        <svg
          width="22"
          height="22"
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
          <path d="m3 16.5 9 4.5 9-4.5" />
        </svg>
      );
  }
}

interface TossDirectoryAndStackProps {
  links: TossLinkItem[];
  email: string;
}

export function TossDirectoryAndStack({
  links,
  email,
}: TossDirectoryAndStackProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSegment, setSelectedSegment] = useState<string>("frontend");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const q = searchQuery.trim().toLowerCase();
  const filteredLinks = links.filter(
    (item) =>
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q),
  );

  const activeSegment =
    STACK_SEGMENTS.find((s) => s.id === selectedSegment) ?? STACK_SEGMENTS[0];

  const handleCopyEmailToast = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setToastMessage("이메일 주소를 복사했어요");
      window.setTimeout(() => setToastMessage(null), 2400);
    } catch {
      setToastMessage("이메일 주소를 확인해 주세요");
      window.setTimeout(() => setToastMessage(null), 2400);
    }
  };

  return (
    <>
      {/* ListRow Directory Card */}
      <section
        id="links"
        aria-labelledby="links-section-title"
        className={styles.surfaceCard}
      >
        <div className={styles.listHeader}>
          <h2 id="links-section-title" className={styles.listHeaderTitle}>
            바로가기
          </h2>
          <button
            type="button"
            onClick={handleCopyEmailToast}
            className={styles.textButton}
          >
            이메일 복사
          </button>
        </div>

        <search className={styles.searchFieldWrap}>
          <label htmlFor="toss-link-search" className="sr-only">
            링크 검색
          </label>
          <div className={styles.searchField}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              className={styles.searchIcon}
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              id="toss-link-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="찾고 싶은 링크를 입력해 보세요"
              className={styles.searchInput}
            />
          </div>
        </search>

        <ul className={styles.listRowGroup}>
          {filteredLinks.length > 0 ? (
            filteredLinks.map((item) => {
              const rowInner = (
                <>
                  <span className={styles.rowAvatar} aria-hidden="true">
                    <RowIcon type={item.iconType} />
                  </span>
                  <span className={styles.rowTextStack}>
                    <span className={styles.rowTitle}>{item.title}</span>
                    <span className={styles.rowSubtitle}>{item.subtitle}</span>
                  </span>
                  <span className={styles.rowRight}>
                    {item.badge && (
                      <span className={styles.brandBadge}>{item.badge}</span>
                    )}
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={styles.rowChevron}
                      aria-hidden="true"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </span>
                </>
              );

              return (
                <li key={item.id}>
                  {item.emailAddress ? (
                    <EmailModalTrigger
                      email={item.emailAddress}
                      className={styles.listRow}
                    >
                      {rowInner}
                    </EmailModalTrigger>
                  ) : (
                    <a
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noopener noreferrer" : undefined}
                      className={styles.listRow}
                    >
                      {rowInner}
                    </a>
                  )}
                </li>
              );
            })
          ) : (
            <li className={styles.emptyList}>
              검색어와 일치하는 링크를 찾지 못했어요.
            </li>
          )}
        </ul>
      </section>

      {/* Segmented Control + Stack Details Card */}
      <section
        id="stack"
        aria-labelledby="stack-section-title"
        className={styles.surfaceCard}
      >
        <div className={styles.listHeader}>
          <h2 id="stack-section-title" className={styles.listHeaderTitle}>
            주로 사용하는 기술
          </h2>
          <span className={styles.headerCaption}>{activeSegment.metric}</span>
        </div>

        <div
          className={styles.segmentedControl}
          role="group"
          aria-label="기술 스택 선택"
        >
          {STACK_SEGMENTS.map((seg) => {
            const isActive = seg.id === selectedSegment;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => setSelectedSegment(seg.id)}
                className={`${styles.segmentBtn} ${isActive ? styles.segmentBtnActive : ""}`}
                aria-pressed={isActive}
              >
                {seg.label}
              </button>
            );
          })}
        </div>

        <div className={styles.segmentDetailCard} aria-live="polite">
          <h3 className={styles.segmentDetailTitle}>{activeSegment.title}</h3>
          <p className={styles.segmentDetailBody}>
            {activeSegment.description}
          </p>
        </div>
      </section>

      {/* TDS Toast */}
      {toastMessage && (
        <div className={styles.toastContainer} role="status" aria-live="polite">
          <div className={styles.tdsToast}>
            <span className={styles.toastCheckCircle} aria-hidden="true">
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </>
  );
}
