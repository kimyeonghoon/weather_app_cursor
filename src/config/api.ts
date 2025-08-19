/**
 * OpenWeatherMap API 설정
 * 실제 API 키는 .env.local 파일에 저장해야 합니다.
 */

export const WEATHER_API = {
  // API 키 (실제 사용 시 .env.local 파일에 NEXT_PUBLIC_OPENWEATHER_API_KEY 설정 필요)
  KEY: process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY || '',
  
  // 디버그용 API 키 로그
  DEBUG: true,
  
  // API 기본 URL
  BASE_URL: process.env.NEXT_PUBLIC_OPENWEATHER_API_URL || 'https://api.openweathermap.org/data/2.5',
  
  // One Call API URL (2.5 버전 - 무료)
  ONECALL_URL: process.env.NEXT_PUBLIC_OPENWEATHER_ONECALL_API_URL || 'https://api.openweathermap.org/data/2.5/onecall',
  
  // 기본 파라미터
  DEFAULT_PARAMS: {
    units: 'metric', // 섭씨 온도 사용
    lang: 'kr',      // 한국어 응답
  }
};

// API 키가 설정되었는지 확인하는 함수
export const isApiKeyConfigured = (): boolean => {
  return !!WEATHER_API.KEY && WEATHER_API.KEY !== 'your_api_key_here';
};
