/**
 * 날씨 데이터 시각화 차트 컴포넌트
 */

import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { formatTime, formatDay, formatTemperature, formatHumidity, formatWindSpeed } from '@/lib/weather-utils';
import { HourlyForecast, DailyForecast } from '@/types/weather';

// 온도 변화 차트
export const TemperatureChart: React.FC<{ hourlyData: HourlyForecast[] }> = ({ hourlyData }) => {
  const data = hourlyData.map(hour => ({
    time: formatTime(hour.dt),
    temperature: hour.temp,
    feelsLike: hour.feels_like
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis />
        <Tooltip 
          formatter={(value: number) => [`${value.toFixed(1)}°C`, '온도']}
          labelFormatter={(label) => `시간: ${label}`}
        />
        <Line 
          type="monotone" 
          dataKey="temperature" 
          stroke="#8884d8" 
          strokeWidth={2}
          name="실제 온도"
        />
        <Line 
          type="monotone" 
          dataKey="feelsLike" 
          stroke="#82ca9d" 
          strokeWidth={2}
          name="체감 온도"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

// 습도 변화 차트
export const HumidityChart: React.FC<{ hourlyData: HourlyForecast[] }> = ({ hourlyData }) => {
  const data = hourlyData.map(hour => ({
    time: formatTime(hour.dt),
    humidity: hour.humidity
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis domain={[0, 100]} />
        <Tooltip 
          formatter={(value: number) => [`${value}%`, '습도']}
          labelFormatter={(label) => `시간: ${label}`}
        />
        <Area 
          type="monotone" 
          dataKey="humidity" 
          stroke="#8884d8" 
          fill="#8884d8" 
          fillOpacity={0.3}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

// 강수 확률 차트
export const PrecipitationChart: React.FC<{ hourlyData: HourlyForecast[] }> = ({ hourlyData }) => {
  const data = hourlyData.map(hour => ({
    time: formatTime(hour.dt),
    probability: hour.pop * 100
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis domain={[0, 100]} />
        <Tooltip 
          formatter={(value: number) => [`${value.toFixed(1)}%`, '강수 확률']}
          labelFormatter={(label) => `시간: ${label}`}
        />
        <Bar 
          dataKey="probability" 
          fill="#82ca9d" 
          fillOpacity={0.8}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

// 풍속 변화 차트
export const WindSpeedChart: React.FC<{ hourlyData: HourlyForecast[] }> = ({ hourlyData }) => {
  const data = hourlyData.map(hour => ({
    time: formatTime(hour.dt),
    windSpeed: hour.wind_speed
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis />
        <Tooltip 
          formatter={(value: number) => [`${value.toFixed(1)} m/s`, '풍속']}
          labelFormatter={(label) => `시간: ${label}`}
        />
        <Line 
          type="monotone" 
          dataKey="windSpeed" 
          stroke="#ff7300" 
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

// 일별 온도 범위 차트
export const DailyTemperatureChart: React.FC<{ dailyData: DailyForecast[] }> = ({ dailyData }) => {
  const data = dailyData.map(day => ({
    day: formatDay(day.dt),
    min: day.temp.min,
    max: day.temp.max,
    avg: (day.temp.min + day.temp.max) / 2
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="day" />
        <YAxis />
        <Tooltip 
          formatter={(value: number) => [`${value.toFixed(1)}°C`, '온도']}
          labelFormatter={(label) => `요일: ${label}`}
        />
        <Bar 
          dataKey="max" 
          fill="#ff6b6b" 
          name="최고 기온"
        />
        <Bar 
          dataKey="avg" 
          fill="#4ecdc4" 
          name="평균 기온"
        />
        <Bar 
          dataKey="min" 
          fill="#45b7d1" 
          name="최저 기온"
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

// 날씨 분포 파이 차트
export const WeatherDistributionChart: React.FC<{ dailyData: DailyForecast[] }> = ({ dailyData }) => {
  const weatherCounts = dailyData.reduce((acc, day) => {
    const weather = day.weather[0].main;
    acc[weather] = (acc[weather] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const data = Object.entries(weatherCounts).map(([weather, count]) => ({
    name: weather,
    value: count
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) => `${name} ${(percent ? (percent * 100).toFixed(0) : 0)}%`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
};

// 종합 대시보드 차트
export const WeatherDashboard: React.FC<{ 
  hourlyData: HourlyForecast[], 
  dailyData: DailyForecast[] 
}> = ({ hourlyData, dailyData }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-center">24시간 온도 변화</h3>
          <TemperatureChart hourlyData={hourlyData} />
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-center">습도 변화</h3>
          <HumidityChart hourlyData={hourlyData} />
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-center">강수 확률</h3>
          <PrecipitationChart hourlyData={hourlyData} />
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-center">풍속 변화</h3>
          <WindSpeedChart hourlyData={hourlyData} />
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-center">7일 온도 범위</h3>
          <DailyTemperatureChart dailyData={dailyData} />
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-center">날씨 분포</h3>
          <WeatherDistributionChart dailyData={dailyData} />
        </div>
      </div>
    </div>
  );
};
