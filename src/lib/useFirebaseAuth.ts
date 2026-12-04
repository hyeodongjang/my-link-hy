"use client";

import { useCallback, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";

export interface UseFirebaseAuthResult {
  user: User | null;
  isAuthLoading: boolean;
  isSigningIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

function mapAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
      return "로그인 창이 닫혔어요. 다시 시도해 주세요.";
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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        setUser(nextUser);
        setIsAuthLoading(false);
      },
      (error) => {
        console.error("[MyLink] Firebase Auth state error:", error);
        setAuthError("인증 상태를 확인하지 못했어요.");
        setIsAuthLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    if (isSigningIn) return null;
    setIsSigningIn(true);
    setAuthError(null);

    try {
      const credential = await signInWithPopup(auth, googleProvider);
      return credential.user;
    } catch (error) {
      console.error("[MyLink] Google sign-in error:", error);
      setAuthError(mapAuthErrorMessage(error));
      return null;
    } finally {
      setIsSigningIn(false);
    }
  }, [isSigningIn]);

  const signOutUser = useCallback(async (): Promise<void> => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch (error) {
      console.error("[MyLink] Sign-out error:", error);
      setAuthError("로그아웃 중 오류가 발생했어요. 잠시 후 다시 시도해 주세요.");
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  return {
    user,
    isAuthLoading,
    isSigningIn,
    authError,
    signInWithGoogle,
    signOutUser,
    clearAuthError,
  };
}
