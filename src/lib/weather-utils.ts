/**
 * 날씨 관련 유틸리티 함수
 */

// 온도 형식 지정 (소수점 1자리)
export const formatTemperature = (temp: number): string => {
  return `${temp.toFixed(1)}°C`;
};

// 습도 형식 지정
export const formatHumidity = (humidity: number): string => {
  return `${humidity}%`;
};

// 풍속 형식 지정 (m/s)
export const formatWindSpeed = (speed: number): string => {
  return `${speed.toFixed(1)} m/s`;
};

// 날짜 형식 지정 (YYYY-MM-DD)
export const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// 시간 형식 지정 (HH:MM)
export const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp * 1000);
  return date.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
};

// 요일 형식 지정
export const formatDay = (timestamp: number): string => {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('ko-KR', { weekday: 'short' });
};

// 날씨 아이콘 URL 생성
export const getWeatherIconUrl = (iconCode: string): string => {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
};

// 강수 확률 형식 지정
export const formatPrecipitation = (pop: number): string => {
  return `${Math.round(pop * 100)}%`;
};

// 기압 형식 지정 (hPa)
export const formatPressure = (pressure: number): string => {
  return `${pressure} hPa`;
};

// 가시거리 형식 지정 (km)
export const formatVisibility = (visibility: number): string => {
  return `${(visibility / 1000).toFixed(1)} km`;
};

// 풍향 형식 지정 (도)
export const formatWindDirection = (direction: number): string => {
  const directions = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
  const index = Math.round(direction / 45) % 8;
  return `${directions[index]} (${direction}°)`;
};

// 구름량 형식 지정
export const formatClouds = (clouds: number): string => {
  return `${clouds}%`;
};

// 강수량 형식 지정 (mm)
export const formatRainfall = (rain: number): string => {
  return `${rain} mm`;
};

// 적설량 형식 지정 (mm)
export const formatSnowfall = (snow: number): string => {
  return `${snow} mm`;
};

// 이슬점 형식 지정
export const formatDewPoint = (dewPoint: number): string => {
  return `${dewPoint.toFixed(1)}°C`;
};

// 자외선 지수 형식 지정
export const formatUVI = (uvi: number): string => {
  return `${uvi.toFixed(1)}`;
};

// 자외선 지수 레벨 및 설명
export const getUVILevel = (uvi: number): { level: string; description: string; color: string } => {
  if (uvi <= 2) {
    return { level: '낮음', description: '낮은 위험', color: 'text-green-600' };
  } else if (uvi <= 5) {
    return { level: '보통', description: '보통 위험', color: 'text-yellow-600' };
  } else if (uvi <= 7) {
    return { level: '높음', description: '높은 위험', color: 'text-orange-600' };
  } else if (uvi <= 10) {
    return { level: '매우 높음', description: '매우 높은 위험', color: 'text-red-600' };
  } else {
    return { level: '극도', description: '극도의 위험', color: 'text-purple-600' };
  }
};

// 대기질 지수 레벨 및 설명
export const getAQILevel = (aqi: number): { level: string; description: string; color: string } => {
  if (aqi <= 50) {
    return { level: '좋음', description: '대기질이 양호함', color: 'text-green-600' };
  } else if (aqi <= 100) {
    return { level: '보통', description: '대기질이 보통임', color: 'text-yellow-600' };
  } else if (aqi <= 150) {
    return { level: '나쁨', description: '민감군에게 나쁨', color: 'text-orange-600' };
  } else if (aqi <= 200) {
    return { level: '매우 나쁨', description: '모든 사람에게 나쁨', color: 'text-red-600' };
  } else if (aqi <= 300) {
    return { level: '위험', description: '매우 위험함', color: 'text-purple-600' };
  } else {
    return { level: '매우 위험', description: '극도로 위험함', color: 'text-red-800' };
  }
};

// 온도에 따른 체감 온도 설명
export const getFeelsLikeDescription = (temp: number): string => {
  if (temp >= 30) return '매우 덥습니다';
  if (temp >= 25) return '덥습니다';
  if (temp >= 20) return '따뜻합니다';
  if (temp >= 15) return '시원합니다';
  if (temp >= 10) return '쌀쌀합니다';
  if (temp >= 5) return '춥습니다';
  if (temp >= 0) return '매우 춥습니다';
  return '극도로 춥습니다';
};

// 습도에 따른 설명
export const getHumidityDescription = (humidity: number): string => {
  if (humidity >= 80) return '매우 습함';
  if (humidity >= 60) return '습함';
  if (humidity >= 40) return '보통';
  if (humidity >= 20) return '건조함';
  return '매우 건조함';
};

// 풍속에 따른 설명
export const getWindSpeedDescription = (speed: number): string => {
  if (speed >= 20) return '매우 강함';
  if (speed >= 15) return '강함';
  if (speed >= 10) return '보통';
  if (speed >= 5) return '약함';
  return '매우 약함';
};
