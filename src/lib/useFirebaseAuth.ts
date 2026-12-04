"use client";

import { useCallback, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";

export type AuthErrorVariant = "pending" | "info" | "success" | "error";

export interface UseFirebaseAuthResult {
  user: User | null;
  isAuthLoading: boolean;
  isSigningIn: boolean;
  authError: string | null;
  authErrorVariant: AuthErrorVariant;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const AUTH_CANCELLATION_CODES = new Set([
  "auth/popup-closed-by-user",
  "auth/cancelled-popup-request",
]);

const EXPECTED_AUTH_INTERACTION_CODES = new Set([
  ...AUTH_CANCELLATION_CODES,
  "auth/popup-blocked",
]);

function getAuthErrorCode(error: unknown): string {
  return typeof error === "object" && error !== null && "code" in error
    ? String((error as { code?: unknown }).code)
    : "";
}

function mapAuthErrorMessage(code: string): string {
  switch (code) {
    case "auth/popup-closed-by-user":
      return "로딩이 완료되었어요. 다시 로그인해 주세요.";
    case "auth/popup-blocked":
      return "브라우저에서 팝업이 차단되었어요. 팝업 허용 후 다시 시도해 주세요.";
    case "auth/cancelled-popup-request":
      return "이미 진행 중인 로그인 요청이 있어요.";
    case "auth/network-request-failed":
      return "네트워크 연결을 확인한 뒤 다시 시도해 주세요.";
    default:
      return "Google 로그인에 실패했어요. 잠시 후 다시 시도해 주세요.";
  }
}

export function useFirebaseAuth(): UseFirebaseAuthResult {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorVariant, setAuthErrorVariant] = useState<AuthErrorVariant>("error");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        setUser(nextUser);
        setIsAuthLoading(false);
      },
      (error) => {
        console.error("[MyLink] Firebase Auth state error:", error);
        setAuthErrorVariant("error");
        setAuthError("인증 상태를 확인하지 못했어요.");
        setIsAuthLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isSigningIn) return;

    let noticeTimer: number | null = null;
    let hasShownPendingNotice = false;

    const handleWindowFocus = () => {
      if (hasShownPendingNotice || noticeTimer !== null) return;
      // 로그인 성공 시 팝업이 닫힌 직후 빠르게 완료되므로 짧은 대기 후에도 로딩 중일 때만 안내
      noticeTimer = window.setTimeout(() => {
        noticeTimer = null;
        hasShownPendingNotice = true;
        setAuthErrorVariant("pending");
        setAuthError("로그인 창이 닫혔어요. 잠시 로딩 중이에요.");
      }, 900);
    };

    window.addEventListener("focus", handleWindowFocus);
    return () => {
      window.removeEventListener("focus", handleWindowFocus);
      if (noticeTimer !== null) {
        window.clearTimeout(noticeTimer);
      }
    };
  }, [isSigningIn]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    if (isSigningIn) return null;
    setIsSigningIn(true);
    setAuthError(null);
    setAuthErrorVariant("error");

    try {
      const credential = await signInWithPopup(auth, googleProvider);
      return credential.user;
    } catch (error) {
      const code = getAuthErrorCode(error);
      if (!EXPECTED_AUTH_INTERACTION_CODES.has(code)) {
        console.error("[MyLink] Google sign-in error:", error);
      }
      setAuthErrorVariant(
        code === "auth/popup-closed-by-user"
          ? "success"
          : AUTH_CANCELLATION_CODES.has(code)
            ? "info"
            : "error",
      );
      setAuthError(mapAuthErrorMessage(code));
      return null;
    } finally {
      setIsSigningIn(false);
    }
  }, [isSigningIn]);

  const signOutUser = useCallback(async (): Promise<void> => {
    setAuthError(null);
    setAuthErrorVariant("error");
    try {
      await signOut(auth);
    } catch (error) {
      console.error("[MyLink] Sign-out error:", error);
      setAuthErrorVariant("error");
      setAuthError("로그아웃 중 오류가 발생했어요. 잠시 후 다시 시도해 주세요.");
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
    setAuthErrorVariant("error");
  }, []);

  return {
    user,
    isAuthLoading,
    isSigningIn,
    authError,
    authErrorVariant,
    signInWithGoogle,
    signOutUser,
    clearAuthError,
  };
}
