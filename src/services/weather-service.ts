/**
 * 날씨 API 서비스
 */

import { WEATHER_API } from "@/config/api";
import { Location, WeatherData, WeatherApiError, ExtendedWeatherData, DetailedWeatherInfo, AirQualityInfo } from "@/types/weather";

// 위치 기반 날씨 데이터 가져오기
export const fetchWeatherByLocation = async (
  lat: number,
  lon: number
): Promise<ExtendedWeatherData> => {
  try {
    // API 키가 없으면 에러 발생
    if (!WEATHER_API.KEY) {
      throw new Error("API 키가 설정되지 않았습니다. .env.local 파일에 NEXT_PUBLIC_OPENWEATHER_API_KEY를 설정해주세요.");
    }
    
    // 디버그 모드일 경우 API 키 로깅
    if (WEATHER_API.DEBUG) {
      console.log("API Key:", WEATHER_API.KEY);
      console.log("API URL:", WEATHER_API.ONECALL_URL);
    }

    // 무료 버전 Current Weather API 호출로 변경
    const currentWeatherUrl = `${WEATHER_API.BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_API.KEY}&units=${WEATHER_API.DEFAULT_PARAMS.units}&lang=${WEATHER_API.DEFAULT_PARAMS.lang}`;
    
    // 디버그 모드일 경우 최종 URL 로깅 (API 키는 보안을 위해 마스킹)
    if (WEATHER_API.DEBUG) {
      console.log("Current Weather API URL:", currentWeatherUrl.replace(WEATHER_API.KEY, "API_KEY_HIDDEN"));
    }
    
    const response = await fetch(currentWeatherUrl);

    if (!response.ok) {
      const errorData = await response.json() as WeatherApiError;
      throw new Error(`날씨 데이터를 가져오는데 실패했습니다: ${errorData.message}`);
    }

    const currentData = await response.json();
    
    if (WEATHER_API.DEBUG) {
      console.log("Current Weather Data:", currentData);
    }

    // 5일/3시간 예보 API 호출 (무료)
    const forecastUrl = `${WEATHER_API.BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${WEATHER_API.KEY}&units=${WEATHER_API.DEFAULT_PARAMS.units}&lang=${WEATHER_API.DEFAULT_PARAMS.lang}`;
    
    if (WEATHER_API.DEBUG) {
      console.log("Forecast API URL:", forecastUrl.replace(WEATHER_API.KEY, "API_KEY_HIDDEN"));
    }
    
    const forecastResponse = await fetch(forecastUrl);
    
    if (!forecastResponse.ok) {
      const errorData = await forecastResponse.json() as WeatherApiError;
      throw new Error(`예보 데이터를 가져오는데 실패했습니다: ${errorData.message}`);
    }
    
    const forecastData = await forecastResponse.json();
    
    if (WEATHER_API.DEBUG) {
      console.log("Forecast Data (First Item):", forecastData.list?.[0]);
    }

    // 일별 예보 데이터 정리
    const dailyMap = new Map<string, any>();
    const dailyForecasts: any[] = [];
    
    // 5일 예보 데이터에서 일별 최저/최고 기온 추출
    forecastData.list.forEach((item: any) => {
      const date = new Date(item.dt * 1000);
      const day = date.toISOString().split('T')[0];
      
      if (!dailyMap.has(day)) {
        dailyMap.set(day, {
          dt: item.dt,
          temp: {
            day: item.main.temp,
            min: item.main.temp_min,
            max: item.main.temp_max,
            night: item.main.temp,
            eve: item.main.temp,
            morn: item.main.temp
          },
          weather: item.weather,
          pop: item.pop || 0
        });
      } else {
        const existing = dailyMap.get(day);
        existing.temp.min = Math.min(existing.temp.min, item.main.temp_min);
        existing.temp.max = Math.max(existing.temp.max, item.main.temp_max);
        
        // 낮 시간대(12시~15시) 데이터로 주간 날씨 아이콘 업데이트
        const hour = date.getHours();
        if (hour >= 12 && hour <= 15) {
          existing.weather = item.weather;
        }
      }
    });
    
    // Map을 배열로 변환
    dailyMap.forEach((value) => {
      dailyForecasts.push(value);
    });
    
    // 시간별 예보 데이터 (앞쪽 24개 항목만 사용)
    const hourlyForecasts = forecastData.list.slice(0, 8).map((item: any) => ({
      dt: item.dt,
      temp: item.main.temp,
      feels_like: item.main.feels_like,
      humidity: item.main.humidity,
      weather: item.weather,
      pop: item.pop || 0,
      wind_speed: item.wind.speed
    }));

    // 상세 기상 정보 구성
    const detailedInfo: DetailedWeatherInfo = {
      pressure: currentData.main.pressure || 1013,
      visibility: currentData.visibility || 10000,
      wind_direction: currentData.wind.deg || 0,
      wind_gust: currentData.wind.gust,
      clouds: currentData.clouds?.all || 0,
      rain_1h: currentData.rain?.['1h'],
      snow_1h: currentData.snow?.['1h'],
      dew_point: currentData.main.dew_point || 0,
      uvi: undefined // OpenWeatherMap Current Weather API에는 UVI 정보가 없음
    };

    // 응답 데이터를 ExtendedWeatherData 형식으로 변환
    return {
      current: {
        temp: currentData.main.temp,
        feels_like: currentData.main.feels_like,
        humidity: currentData.main.humidity,
        wind_speed: currentData.wind.speed,
        weather: currentData.weather,
        sunrise: currentData.sys.sunrise,
        sunset: currentData.sys.sunset,
        dt: currentData.dt,
        detailed: detailedInfo
      },
      hourly: hourlyForecasts,
      daily: dailyForecasts.slice(0, 7),
      location: {
        id: `${lat}_${lon}`,
        name: currentData.name || '알 수 없는 위치',
        lat,
        lon,
        country: currentData.sys.country
      },
      lastUpdated: Date.now(),
      alerts: [] // 알림은 별도로 생성
    };
  } catch (error) {
    console.error("날씨 데이터 가져오기 오류:", error);
    throw error;
  }
};

// 도시 이름으로 위치 검색
export const searchLocationByName = async (cityName: string): Promise<Location[]> => {
  try {
    if (!WEATHER_API.KEY) {
      throw new Error("API 키가 설정되지 않았습니다.");
    }

    const geocodingUrl = `${WEATHER_API.BASE_URL}/geo/1.0/direct?q=${encodeURIComponent(cityName)}&limit=5&appid=${WEATHER_API.KEY}`;
    
    // 디버그 모드일 경우 URL 로깅
    if (WEATHER_API.DEBUG) {
      console.log("Geocoding API URL:", geocodingUrl.replace(WEATHER_API.KEY, "API_KEY_HIDDEN"));
    }
    
    const response = await fetch(geocodingUrl);

    if (!response.ok) {
      const errorData = await response.json() as WeatherApiError;
      throw new Error(`위치 검색에 실패했습니다: ${errorData.message}`);
    }

    const data = await response.json();
    
    // 응답 데이터를 Location 형식으로 변환
    return data.map((item: any) => ({
      id: `${item.lat}_${item.lon}`,
      name: item.local_names?.ko || item.name,
      lat: item.lat,
      lon: item.lon,
      country: item.country,
      state: item.state,
    }));
  } catch (error) {
    console.error("위치 검색 오류:", error);
    throw error;
  }
};

// 날씨 데이터 캐싱 (로컬 스토리지)
export const cacheWeatherData = (data: WeatherData): void => {
  try {
    localStorage.setItem('weather_data', JSON.stringify(data));
  } catch (error) {
    console.error("날씨 데이터 캐싱 오류:", error);
  }
};

// 캐시된 날씨 데이터 가져오기
export const getCachedWeatherData = (): WeatherData | null => {
  try {
    const cachedData = localStorage.getItem('weather_data');
    if (!cachedData) return null;
    
    const data = JSON.parse(cachedData) as WeatherData;
    
    // 1시간(3600000ms)이 지난 데이터는 사용하지 않음
    if (Date.now() - data.lastUpdated > 3600000) {
      return null;
    }
    
    return data;
  } catch (error) {
    console.error("캐시된 날씨 데이터 가져오기 오류:", error);
    return null;
  }
};
