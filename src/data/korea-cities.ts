/**
 * 한국 주요 도시 및 구/군 데이터
 */

import { Location } from "@/types/weather";

// 주요 도시 데이터
export const KOREA_CITIES: Location[] = [
  // 특별시/광역시
  { id: "seoul", name: "서울", lat: 37.5665, lon: 126.9780, country: "KR" },
  { id: "busan", name: "부산", lat: 35.1796, lon: 129.0756, country: "KR" },
  { id: "incheon", name: "인천", lat: 37.4563, lon: 126.7052, country: "KR" },
  { id: "daegu", name: "대구", lat: 35.8714, lon: 128.6014, country: "KR" },
  { id: "daejeon", name: "대전", lat: 36.3504, lon: 127.3845, country: "KR" },
  { id: "gwangju", name: "광주", lat: 35.1595, lon: 126.8526, country: "KR" },
  { id: "ulsan", name: "울산", lat: 35.5384, lon: 129.3114, country: "KR" },
  { id: "sejong", name: "세종", lat: 36.4800, lon: 127.2890, country: "KR" },
  
  // 경기도 주요 도시
  { id: "suwon", name: "수원", lat: 37.2636, lon: 127.0286, country: "KR", state: "경기도" },
  { id: "goyang", name: "고양", lat: 37.6583, lon: 126.8320, country: "KR", state: "경기도" },
  { id: "seongnam", name: "성남", lat: 37.4449, lon: 127.1389, country: "KR", state: "경기도" },
  { id: "anyang", name: "안양", lat: 37.3943, lon: 126.9568, country: "KR", state: "경기도" },
  { id: "bucheon", name: "부천", lat: 37.5035, lon: 126.7882, country: "KR", state: "경기도" },
  { id: "ansan", name: "안산", lat: 37.3219, lon: 126.8309, country: "KR", state: "경기도" },
  { id: "yongin", name: "용인", lat: 37.2410, lon: 127.1775, country: "KR", state: "경기도" },
  
  // 강원도 주요 도시
  { id: "chuncheon", name: "춘천", lat: 37.8813, lon: 127.7300, country: "KR", state: "강원도" },
  { id: "wonju", name: "원주", lat: 37.3447, lon: 127.9209, country: "KR", state: "강원도" },
  { id: "gangneung", name: "강릉", lat: 37.7519, lon: 128.8760, country: "KR", state: "강원도" },
  { id: "sokcho", name: "속초", lat: 38.2070, lon: 128.5918, country: "KR", state: "강원도" },
  
  // 충청도 주요 도시
  { id: "cheongju", name: "청주", lat: 36.6357, lon: 127.4875, country: "KR", state: "충청북도" },
  { id: "chungju", name: "충주", lat: 36.9911, lon: 127.9259, country: "KR", state: "충청북도" },
  { id: "cheonan", name: "천안", lat: 36.8151, lon: 127.1135, country: "KR", state: "충청남도" },
  { id: "asan", name: "아산", lat: 36.7926, lon: 127.0018, country: "KR", state: "충청남도" },
  
  // 전라도 주요 도시
  { id: "jeonju", name: "전주", lat: 35.8242, lon: 127.1480, country: "KR", state: "전라북도" },
  { id: "iksan", name: "익산", lat: 35.9483, lon: 126.9576, country: "KR", state: "전라북도" },
  { id: "gunsan", name: "군산", lat: 35.9677, lon: 126.7366, country: "KR", state: "전라북도" },
  { id: "mokpo", name: "목포", lat: 34.8124, lon: 126.3922, country: "KR", state: "전라남도" },
  { id: "yeosu", name: "여수", lat: 34.7604, lon: 127.6622, country: "KR", state: "전라남도" },
  { id: "suncheon", name: "순천", lat: 34.9506, lon: 127.4875, country: "KR", state: "전라남도" },
  
  // 경상도 주요 도시
  { id: "pohang", name: "포항", lat: 36.0199, lon: 129.3434, country: "KR", state: "경상북도" },
  { id: "gumi", name: "구미", lat: 36.1196, lon: 128.3445, country: "KR", state: "경상북도" },
  { id: "gyeongju", name: "경주", lat: 35.8428, lon: 129.2117, country: "KR", state: "경상북도" },
  { id: "changwon", name: "창원", lat: 35.2322, lon: 128.6811, country: "KR", state: "경상남도" },
  { id: "jinju", name: "진주", lat: 35.1795, lon: 128.1076, country: "KR", state: "경상남도" },
  { id: "geoje", name: "거제", lat: 34.8806, lon: 128.6211, country: "KR", state: "경상남도" },
  
  // 제주도
  { id: "jeju", name: "제주", lat: 33.4996, lon: 126.5312, country: "KR", state: "제주도" },
  { id: "seogwipo", name: "서귀포", lat: 33.2534, lon: 126.5600, country: "KR", state: "제주도" }
];

// 도시 이름으로 검색하는 함수
export const searchCitiesByName = (query: string): Location[] => {
  if (!query || query.trim() === "") return [];
  
  const lowerQuery = query.toLowerCase();
  
  return KOREA_CITIES.filter(city => 
    city.name.toLowerCase().includes(lowerQuery) || 
    (city.state && city.state.toLowerCase().includes(lowerQuery))
  );
};

// ID로 도시 찾기
export const getCityById = (id: string): Location | undefined => {
  return KOREA_CITIES.find(city => city.id === id);
};

// 위도/경도로 가장 가까운 도시 찾기
export const findNearestCity = (lat: number, lon: number): Location => {
  // 간단한 유클리드 거리 계산 (실제로는 하버사인 공식이 더 정확하지만 간단히 구현)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    return Math.sqrt(Math.pow(lat1 - lat2, 2) + Math.pow(lon1 - lon2, 2));
  };
  
  let nearestCity = KOREA_CITIES[0];
  let minDistance = calculateDistance(lat, lon, nearestCity.lat, nearestCity.lon);
  
  for (let i = 1; i < KOREA_CITIES.length; i++) {
    const city = KOREA_CITIES[i];
    const distance = calculateDistance(lat, lon, city.lat, city.lon);
    
    if (distance < minDistance) {
      minDistance = distance;
      nearestCity = city;
    }
  }
  
  return nearestCity;
};
