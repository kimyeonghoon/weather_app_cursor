/**
 * 날씨 앱 사용자 설정 컨텍스트
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// 사용자 설정 타입
export interface WeatherSettings {
  temperatureUnit: 'celsius' | 'fahrenheit';
  language: 'ko' | 'en';
  theme: 'light' | 'dark' | 'system';
  showAlerts: boolean;
  showCharts: boolean;
  autoRefresh: boolean;
  refreshInterval: number; // 분 단위
}

// 기본 설정
const defaultSettings: WeatherSettings = {
  temperatureUnit: 'celsius',
  language: 'ko',
  theme: 'system',
  showAlerts: true,
  showCharts: true,
  autoRefresh: true,
  refreshInterval: 30
};

// 설정 컨텍스트 타입
interface WeatherSettingsContextType {
  settings: WeatherSettings;
  updateSettings: (newSettings: Partial<WeatherSettings>) => void;
  resetSettings: () => void;
}

// 컨텍스트 생성
const WeatherSettingsContext = createContext<WeatherSettingsContextType | undefined>(undefined);

// 설정 저장 키
const SETTINGS_STORAGE_KEY = 'weather_app_settings';

// 설정 저장 함수
const saveSettings = (settings: WeatherSettings): void => {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('설정 저장 오류:', error);
  }
};

// 설정 로드 함수
const loadSettings = (): WeatherSettings => {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // 기본값과 병합하여 누락된 설정이 있으면 기본값 사용
      return { ...defaultSettings, ...parsed };
    }
  } catch (error) {
    console.error('설정 로드 오류:', error);
  }
  return defaultSettings;
};

// 설정 제공자 컴포넌트
export const WeatherSettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<WeatherSettings>(loadSettings);

  // 설정 업데이트 함수
  const updateSettings = (newSettings: Partial<WeatherSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    saveSettings(updatedSettings);
  };

  // 설정 초기화 함수
  const resetSettings = () => {
    setSettings(defaultSettings);
    saveSettings(defaultSettings);
  };

  // 설정이 변경될 때마다 저장
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // 시스템 테마 변경 감지
  useEffect(() => {
    if (settings.theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      const handleChange = (e: MediaQueryListEvent) => {
        // 시스템 테마 변경 시 자동으로 적용
        document.documentElement.classList.toggle('dark', e.matches);
      };

      mediaQuery.addEventListener('change', handleChange);
      
      // 초기 테마 적용
      document.documentElement.classList.toggle('dark', mediaQuery.matches);

      return () => mediaQuery.removeEventListener('change', handleChange);
    } else {
      // 수동 테마 적용
      document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    }
  }, [settings.theme]);

  const value: WeatherSettingsContextType = {
    settings,
    updateSettings,
    resetSettings
  };

  return (
    <WeatherSettingsContext.Provider value={value}>
      {children}
    </WeatherSettingsContext.Provider>
  );
};

// 설정 사용 훅
export const useWeatherSettings = (): WeatherSettingsContextType => {
  const context = useContext(WeatherSettingsContext);
  if (context === undefined) {
    throw new Error('useWeatherSettings must be used within a WeatherSettingsProvider');
  }
  return context;
};
