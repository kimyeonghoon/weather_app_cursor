/**
 * 사용자 설정 패널 컴포넌트
 */

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useWeatherSettings } from '@/contexts/weather-settings-context';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings, resetSettings } = useWeatherSettings();
  const [localSettings, setLocalSettings] = useState(settings);

  // 설정 변경 처리
  const handleSettingChange = (key: keyof typeof settings, value: string | boolean | number) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  // 설정 저장
  const handleSave = () => {
    updateSettings(localSettings);
    onClose();
  };

  // 설정 취소
  const handleCancel = () => {
    setLocalSettings(settings);
    onClose();
  };

  // 설정 초기화
  const handleReset = () => {
    if (confirm('모든 설정을 기본값으로 초기화하시겠습니까?')) {
      resetSettings();
      setLocalSettings(settings);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b">
          <CardTitle className="flex items-center justify-between">
            <span>설정</span>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ✕
            </Button>
          </CardTitle>
          <CardDescription>
            날씨 앱의 사용자 설정을 변경할 수 있습니다.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {/* 온도 단위 설정 */}
          <div>
            <h3 className="text-lg font-medium mb-3">온도 단위</h3>
            <div className="flex gap-2">
              <Button
                variant={localSettings.temperatureUnit === 'celsius' ? 'default' : 'outline'}
                onClick={() => handleSettingChange('temperatureUnit', 'celsius')}
              >
                섭씨 (°C)
              </Button>
              <Button
                variant={localSettings.temperatureUnit === 'fahrenheit' ? 'default' : 'outline'}
                onClick={() => handleSettingChange('temperatureUnit', 'fahrenheit')}
              >
                화씨 (°F)
              </Button>
            </div>
          </div>

          <Separator />

          {/* 언어 설정 */}
          <div>
            <h3 className="text-lg font-medium mb-3">언어</h3>
            <div className="flex gap-2">
              <Button
                variant={localSettings.language === 'ko' ? 'default' : 'outline'}
                onClick={() => handleSettingChange('language', 'ko')}
              >
                한국어
              </Button>
              <Button
                variant={localSettings.language === 'en' ? 'default' : 'outline'}
                onClick={() => handleSettingChange('language', 'en')}
              >
                English
              </Button>
            </div>
          </div>

          <Separator />

          {/* 테마 설정 */}
          <div>
            <h3 className="text-lg font-medium mb-3">테마</h3>
            <div className="flex gap-2">
              <Button
                variant={localSettings.theme === 'light' ? 'default' : 'outline'}
                onClick={() => handleSettingChange('theme', 'light')}
              >
                라이트
              </Button>
              <Button
                variant={localSettings.theme === 'dark' ? 'default' : 'outline'}
                onClick={() => handleSettingChange('theme', 'dark')}
              >
                다크
              </Button>
              <Button
                variant={localSettings.theme === 'system' ? 'default' : 'outline'}
                onClick={() => handleSettingChange('theme', 'system')}
              >
                시스템
              </Button>
            </div>
          </div>

          <Separator />

          {/* 표시 설정 */}
          <div>
            <h3 className="text-lg font-medium mb-3">표시 설정</h3>
            <div className="space-y-3">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={localSettings.showAlerts}
                  onChange={(e) => handleSettingChange('showAlerts', e.target.checked)}
                  className="rounded"
                />
                <span>날씨 알림 표시</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={localSettings.showCharts}
                  onChange={(e) => handleSettingChange('showCharts', e.target.checked)}
                  className="rounded"
                />
                <span>차트 및 그래프 표시</span>
              </label>
            </div>
          </div>

          <Separator />

          {/* 자동 새로고침 설정 */}
          <div>
            <h3 className="text-lg font-medium mb-3">자동 새로고침</h3>
            <div className="space-y-3">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={localSettings.autoRefresh}
                  onChange={(e) => handleSettingChange('autoRefresh', e.target.checked)}
                  className="rounded"
                />
                <span>자동으로 날씨 데이터 새로고침</span>
              </label>
              {localSettings.autoRefresh && (
                <div className="ml-6">
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                    새로고침 간격 (분)
                  </label>
                  <select
                    value={localSettings.refreshInterval}
                    onChange={(e) => handleSettingChange('refreshInterval', parseInt(e.target.value))}
                    className="border rounded px-3 py-2 bg-white dark:bg-gray-700"
                  >
                    <option value={15}>15분</option>
                    <option value={30}>30분</option>
                    <option value={60}>1시간</option>
                    <option value={120}>2시간</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* 액션 버튼 */}
          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={handleReset}>
              기본값으로 초기화
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleCancel}>
                취소
              </Button>
              <Button onClick={handleSave}>
                저장
              </Button>
            </div>
          </div>
        </CardContent>
      </div>
    </div>
  );
};
