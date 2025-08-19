/**
 * 즐겨찾기 위치 관리 서비스
 */

import { FavoriteLocation, Location } from "@/types/weather";

// 로컬 스토리지 키
const FAVORITES_STORAGE_KEY = "weather_favorites";

// 최대 즐겨찾기 개수
const MAX_FAVORITES = 5;

// 즐겨찾기 목록 가져오기
export const getFavorites = (): FavoriteLocation[] => {
  try {
    const favorites = localStorage.getItem(FAVORITES_STORAGE_KEY);
    return favorites ? JSON.parse(favorites) : [];
  } catch (error) {
    console.error("즐겨찾기 가져오기 오류:", error);
    return [];
  }
};

// 즐겨찾기 추가
export const addFavorite = (location: Location): { success: boolean; message?: string } => {
  try {
    const favorites = getFavorites();
    
    // 이미 존재하는지 확인
    if (favorites.some(fav => fav.id === location.id)) {
      return { success: false, message: "이미 즐겨찾기에 추가된 위치입니다." };
    }
    
    // 최대 개수 확인
    if (favorites.length >= MAX_FAVORITES) {
      return { success: false, message: `즐겨찾기는 최대 ${MAX_FAVORITES}개까지 추가할 수 있습니다.` };
    }
    
    // 즐겨찾기에 추가
    const newFavorite: FavoriteLocation = {
      ...location,
      timestamp: Date.now()
    };
    
    favorites.push(newFavorite);
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    
    return { success: true };
  } catch (error) {
    console.error("즐겨찾기 추가 오류:", error);
    return { success: false, message: "즐겨찾기 추가 중 오류가 발생했습니다." };
  }
};

// 즐겨찾기 제거
export const removeFavorite = (locationId: string): { success: boolean; message?: string } => {
  try {
    const favorites = getFavorites();
    const updatedFavorites = favorites.filter(fav => fav.id !== locationId);
    
    if (favorites.length === updatedFavorites.length) {
      return { success: false, message: "해당 위치를 즐겨찾기에서 찾을 수 없습니다." };
    }
    
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updatedFavorites));
    return { success: true };
  } catch (error) {
    console.error("즐겨찾기 제거 오류:", error);
    return { success: false, message: "즐겨찾기 제거 중 오류가 발생했습니다." };
  }
};

// 즐겨찾기 여부 확인
export const isFavorite = (locationId: string): boolean => {
  try {
    const favorites = getFavorites();
    return favorites.some(fav => fav.id === locationId);
  } catch (error) {
    console.error("즐겨찾기 확인 오류:", error);
    return false;
  }
};
