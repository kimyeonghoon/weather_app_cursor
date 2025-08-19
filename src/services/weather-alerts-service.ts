/**
 * 날씨 알림 및 경고 서비스
 */

import { WeatherAlert, ExtendedCurrentWeather } from "@/types/weather";
import { getFeelsLikeDescription, getHumidityDescription, getWindSpeedDescription } from "@/lib/weather-utils";

// 날씨 알림 생성 함수
export const generateWeatherAlerts = (currentWeather: ExtendedCurrentWeather): WeatherAlert[] => {
  const alerts: WeatherAlert[] = [];
  
  // 온도 관련 알림
  if (currentWeather.temp >= 35) {
    alerts.push({
      id: 'heat_warning',
      type: 'danger',
      title: '폭염 주의보',
      description: '체온 조절에 주의하세요. 충분한 수분 섭취와 휴식이 필요합니다.',
      severity: 'high',
      conditions: [`현재 기온: ${currentWeather.temp}°C`],
      icon: '🌡️'
    });
  } else if (currentWeather.temp >= 30) {
    alerts.push({
      id: 'heat_advisory',
      type: 'warning',
      title: '폭염 주의',
      description: '더운 날씨입니다. 야외 활동 시 주의하세요.',
      severity: 'medium',
      conditions: [`현재 기온: ${currentWeather.temp}°C`],
      icon: '🌡️'
    });
  } else if (currentWeather.temp <= -15) {
    alerts.push({
      id: 'cold_warning',
      type: 'danger',
      title: '한파 주의보',
      description: '매우 추운 날씨입니다. 보온에 특별히 주의하세요.',
      severity: 'high',
      conditions: [`현재 기온: ${currentWeather.temp}°C`],
      icon: '❄️'
    });
  } else if (currentWeather.temp <= -10) {
    alerts.push({
      id: 'cold_advisory',
      type: 'warning',
      title: '한파 주의',
      description: '추운 날씨입니다. 보온에 주의하세요.',
      severity: 'medium',
      conditions: [`현재 기온: ${currentWeather.temp}°C`],
      icon: '❄️'
    });
  }
  
  // 체감 온도 관련 알림
  const feelsLikeDiff = Math.abs(currentWeather.temp - currentWeather.feels_like);
  if (feelsLikeDiff >= 5) {
    alerts.push({
      id: 'feels_like_warning',
      type: 'info',
      title: '체감 온도 주의',
      description: `실제 온도와 체감 온도가 다릅니다. ${getFeelsLikeDescription(currentWeather.feels_like)}`,
      severity: 'low',
      conditions: [
        `실제 온도: ${currentWeather.temp}°C`,
        `체감 온도: ${currentWeather.feels_like}°C`
      ],
      icon: '🌡️'
    });
  }
  
  // 습도 관련 알림
  if (currentWeather.humidity >= 90) {
    alerts.push({
      id: 'high_humidity_warning',
      type: 'warning',
      title: '높은 습도 주의',
      description: '습도가 매우 높습니다. 곰팡이 및 세균 번식에 주의하세요.',
      severity: 'medium',
      conditions: [`현재 습도: ${currentWeather.humidity}%`],
      icon: '💧'
    });
  } else if (currentWeather.humidity <= 20) {
    alerts.push({
      id: 'low_humidity_warning',
      type: 'warning',
      title: '낮은 습도 주의',
      description: '습도가 매우 낮습니다. 피부 건조증과 호흡기 질환에 주의하세요.',
      severity: 'medium',
      conditions: [`현재 습도: ${currentWeather.humidity}%`],
      icon: '🏜️'
    });
  }
  
  // 풍속 관련 알림
  if (currentWeather.wind_speed >= 15) {
    alerts.push({
      id: 'strong_wind_warning',
      type: 'warning',
      title: '강풍 주의',
      description: '바람이 강합니다. 외출 시 주의하세요.',
      severity: 'medium',
      conditions: [`현재 풍속: ${currentWeather.wind_speed} m/s`],
      icon: '💨'
    });
  } else if (currentWeather.wind_speed >= 20) {
    alerts.push({
      id: 'very_strong_wind_warning',
      type: 'danger',
      title: '매우 강한 바람 주의',
      description: '바람이 매우 강합니다. 외출을 자제하세요.',
      severity: 'high',
      conditions: [`현재 풍속: ${currentWeather.wind_speed} m/s`],
      icon: '💨'
    });
  }
  
  // 상세 기상 정보가 있는 경우 추가 알림
  if (currentWeather.detailed) {
    // 기압 관련 알림
    if (currentWeather.detailed.pressure <= 1000) {
      alerts.push({
        id: 'low_pressure_warning',
        type: 'info',
        title: '낮은 기압',
        description: '기압이 낮습니다. 날씨 변화가 있을 수 있습니다.',
        severity: 'low',
        conditions: [`현재 기압: ${currentWeather.detailed.pressure} hPa`],
        icon: '🌪️'
      });
    } else if (currentWeather.detailed.pressure >= 1030) {
      alerts.push({
        id: 'high_pressure_info',
        type: 'info',
        title: '높은 기압',
        description: '기압이 높습니다. 맑은 날씨가 지속될 수 있습니다.',
        severity: 'low',
        conditions: [`현재 기압: ${currentWeather.detailed.pressure} hPa`],
        icon: '☀️'
      });
    }
    
    // 가시거리 관련 알림
    if (currentWeather.detailed.visibility <= 5) {
      alerts.push({
        id: 'low_visibility_warning',
        type: 'warning',
        title: '낮은 가시거리',
        description: '가시거리가 낮습니다. 운전 및 보행 시 주의하세요.',
        severity: 'medium',
        conditions: [`현재 가시거리: ${(currentWeather.detailed.visibility / 1000).toFixed(1)} km`],
        icon: '🌫️'
      });
    }
    
    // 자외선 지수 관련 알림
    if (currentWeather.detailed.uvi && currentWeather.detailed.uvi >= 7) {
      alerts.push({
        id: 'high_uv_warning',
        type: 'warning',
        title: '높은 자외선 지수',
        description: '자외선이 강합니다. 자외선 차단제 사용과 그늘 이용을 권장합니다.',
        severity: 'medium',
        conditions: [`자외선 지수: ${currentWeather.detailed.uvi}`],
        icon: '☀️'
      });
    }
    
    // 강수 관련 알림
    if (currentWeather.detailed.rain_1h && currentWeather.detailed.rain_1h >= 10) {
      alerts.push({
        id: 'heavy_rain_warning',
        type: 'warning',
        title: '강한 비',
        description: '비가 많이 내립니다. 홍수 및 침수에 주의하세요.',
        severity: 'medium',
        conditions: [`1시간 강수량: ${currentWeather.detailed.rain_1h} mm`],
        icon: '🌧️'
      });
    }
    
    if (currentWeather.detailed.snow_1h && currentWeather.detailed.snow_1h >= 5) {
      alerts.push({
        id: 'heavy_snow_warning',
        type: 'warning',
        title: '강한 눈',
        description: '눈이 많이 내립니다. 교통사고 및 미끄러짐에 주의하세요.',
        severity: 'medium',
        conditions: [`1시간 적설량: ${currentWeather.detailed.snow_1h} mm`],
        icon: '❄️'
      });
    }
  }
  
  // 대기질 정보가 있는 경우 추가 알림
  if (currentWeather.airQuality) {
    if (currentWeather.airQuality.aqi >= 150) {
      alerts.push({
        id: 'poor_air_quality_warning',
        type: 'warning',
        title: '나쁜 대기질',
        description: '대기질이 나쁩니다. 외출을 자제하고 마스크 착용을 권장합니다.',
        severity: 'medium',
        conditions: [`대기질 지수: ${currentWeather.airQuality.aqi}`],
        icon: '😷'
      });
    } else if (currentWeather.airQuality.aqi >= 200) {
      alerts.push({
        id: 'very_poor_air_quality_warning',
        type: 'danger',
        title: '매우 나쁜 대기질',
        description: '대기질이 매우 나쁩니다. 외출을 금지하고 실내에 머무르세요.',
        severity: 'high',
        conditions: [`대기질 지수: ${currentWeather.airQuality.aqi}`],
        icon: '😷'
      });
    }
  }
  
  return alerts;
};

// 알림 우선순위 정렬
export const sortAlertsByPriority = (alerts: WeatherAlert[]): WeatherAlert[] => {
  const priorityOrder = { 'danger': 3, 'warning': 2, 'info': 1 };
  
  return alerts.sort((a, b) => {
    const priorityDiff = priorityOrder[b.type] - priorityOrder[a.type];
    if (priorityDiff !== 0) return priorityDiff;
    
    const severityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
    return severityOrder[b.severity] - severityOrder[a.severity];
  });
};

// 알림 그룹화 (타입별)
export const groupAlertsByType = (alerts: WeatherAlert[]): Record<string, WeatherAlert[]> => {
  return alerts.reduce((groups, alert) => {
    if (!groups[alert.type]) {
      groups[alert.type] = [];
    }
    groups[alert.type].push(alert);
    return groups;
  }, {} as Record<string, WeatherAlert[]>);
};
