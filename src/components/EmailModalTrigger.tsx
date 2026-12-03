"use client";

import { useEffect, useRef, useState } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import styles from "./Toss.module.css";

interface EmailModalTriggerProps {
  email: string;
  className?: string;
  children: React.ReactNode;
}

export function EmailModalTrigger({
  email,
  className,
  children,
}: EmailModalTriggerProps) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [mailtoNotice, setMailtoNotice] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
      return true;
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = email;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
        return true;
      } catch {
        return false;
      }
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setCopied(false);
      setMailtoNotice(null);
    } else if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setOpen(nextOpen);
  };

  const handleOpenMailApp = () => {
    setMailtoNotice("기본 메일 앱을 열고 있어요.");

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(async () => {
      if (document.hasFocus()) {
        const ok = await copyToClipboard();
        setMailtoNotice(
          ok
            ? "연결된 기본 메일 앱이 없어서 주소를 대신 복사했어요. Gmail 웹으로 바로 보내실 수 있어요."
            : "연결된 기본 메일 앱이 없어요. Gmail 웹으로 작성하기나 주소 복사를 이용해 주세요.",
        );
      } else {
        setMailtoNotice(null);
      }
    }, 700);
  };

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;

  return (
    <>
      <ButtonPrimitive
        type="button"
        onClick={() => handleOpenChange(true)}
        className={className}
      >
        {children}
      </ButtonPrimitive>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className={styles.tdsDialog}>
          <DialogHeader className={styles.dialogHeader}>
            <DialogTitle className={styles.dialogTitle}>
              이메일로 문의할까요
            </DialogTitle>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={styles.iconBtn}
                  aria-label="닫기"
                />
              }
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </DialogClose>
          </DialogHeader>

          <DialogDescription className={styles.dialogBody}>
            협업 제안이나 궁금한 점이 있다면 편하게 연락해 주세요.
          </DialogDescription>

          <div className={styles.emailCopyRow}>
            <span className={styles.emailText}>{email}</span>
            <Button
              type="button"
              variant="secondary"
              onClick={copyToClipboard}
              className={styles.btnSmallSecondary}
            >
              {copied ? "복사했어요" : "복사하기"}
            </Button>
          </div>

          {mailtoNotice && (
            <p className={styles.dialogAlert} role="status" aria-live="polite">
              {mailtoNotice}
            </p>
          )}

          <div className={styles.dialogStack}>
            <a
              href={gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnLargePrimary}
            >
              Gmail 웹으로 보내기
            </a>
            <a
              href={`mailto:${email}`}
              onClick={handleOpenMailApp}
              className={styles.btnLargeSecondary}
            >
              기본 메일 앱으로 열기
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
