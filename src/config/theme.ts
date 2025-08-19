/**
 * 테마 관련 설정 및 유틸리티
 */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// tailwind 클래스 병합을 위한 유틸리티 함수
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 테마 타입 정의
export type Theme = "light" | "dark" | "system";

// 로컬 스토리지에 테마 저장 키
export const THEME_STORAGE_KEY = "weather-app-theme";

// 기본 테마 설정
export const DEFAULT_THEME: Theme = "system";

// 테마 변경 함수 (클라이언트 컴포넌트에서 사용)
export const setTheme = (theme: Theme) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    
    // system 테마인 경우 시스템 설정에 따라 적용
    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
      document.documentElement.classList.toggle("dark", systemTheme === "dark");
    } else {
      document.documentElement.classList.toggle("dark", theme === "dark");
    }
  } catch (error) {
    console.error("테마 설정 중 오류 발생:", error);
  }
};

// 저장된 테마 불러오기 (클라이언트 컴포넌트에서 사용)
export const getStoredTheme = (): Theme => {
  try {
    return (localStorage.getItem(THEME_STORAGE_KEY) as Theme) || DEFAULT_THEME;
  } catch (error) {
    return DEFAULT_THEME;
  }
};
