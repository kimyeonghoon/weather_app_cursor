/**
 * 날씨 관련 타입 정의
 */

// 위치 정보 타입
export interface Location {
  id: string;
  name: string;
  lat: number;
  lon: number;
  country?: string;
  state?: string;
}

// 즐겨찾기 위치 타입
export interface FavoriteLocation extends Location {
  timestamp: number; // 추가된 시간
}

// 현재 날씨 정보 타입
export interface CurrentWeather {
  temp: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  weather: {
    id: number;
    main: string;
    description: string;
    icon: string;
  }[];
  sunrise: number;
  sunset: number;
  dt: number; // 데이터 시간
}

// 시간별 예보 아이템 타입
export interface HourlyForecast {
  dt: number;
  temp: number;
  feels_like: number;
  humidity: number;
  weather: {
    id: number;
    main: string;
    description: string;
    icon: string;
  }[];
  pop: number; // 강수 확률
  wind_speed: number;
}

// 일별 예보 아이템 타입
export interface DailyForecast {
  dt: number;
  temp: {
    day: number;
    min: number;
    max: number;
    night: number;
    eve: number;
    morn: number;
  };
  weather: {
    id: number;
    main: string;
    description: string;
    icon: string;
  }[];
  pop: number; // 강수 확률
}

// 전체 날씨 데이터 타입
export interface WeatherData {
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  location: Location;
  lastUpdated: number; // 마지막 업데이트 시간
}

// API 응답 에러 타입
export interface WeatherApiError {
  cod: string;
  message: string;
}

// 날씨 알림 타입
export interface WeatherAlert {
  id: string;
  type: 'warning' | 'info' | 'danger';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  conditions: string[];
  icon: string;
}

// 상세 기상 정보 타입
export interface DetailedWeatherInfo {
  pressure: number; // 기압 (hPa)
  visibility: number; // 가시거리 (km)
  wind_direction: number; // 풍향 (도)
  wind_gust?: number; // 돌풍 (m/s)
  clouds: number; // 구름량 (%)
  rain_1h?: number; // 1시간 강수량 (mm)
  snow_1h?: number; // 1시간 적설량 (mm)
  dew_point: number; // 이슬점 (℃)
  uvi?: number; // 자외선 지수
}

// 대기질 정보 타입
export interface AirQualityInfo {
  aqi: number; // 대기질 지수
  co: number; // 일산화탄소 (μg/m³)
  no2: number; // 이산화질소 (μg/m³)
  o3: number; // 오존 (μg/m³)
  pm2_5: number; // 미세먼지 (μg/m³)
  pm10: number; // 초미세먼지 (μg/m³)
  so2: number; // 이산화황 (μg/m³)
  nh3: number; // 암모니아 (μg/m³)
}

// 확장된 현재 날씨 정보 타입
export interface ExtendedCurrentWeather extends CurrentWeather {
  detailed: DetailedWeatherInfo;
  airQuality?: AirQualityInfo;
}

// 확장된 날씨 데이터 타입
export interface ExtendedWeatherData extends WeatherData {
  current: ExtendedCurrentWeather;
  alerts: WeatherAlert[];
}
