"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { WEATHER_API } from "@/config/api";
import { formatTemperature, formatHumidity, formatWindSpeed, formatDate, formatTime, getWeatherIconUrl } from "@/lib/weather-utils";
import { WeatherData } from "@/types/weather";
import { getCityById } from "@/data/korea-cities";

export default function PohangWeatherPage() {
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [locationInfo, setLocationInfo] = useState<any>(null);

  useEffect(() => {
    const fetchPohangWeather = async () => {
      try {
        // API 키 확인
        if (!WEATHER_API.KEY || WEATHER_API.KEY === 'your_api_key_here') {
          setError("API 키가 설정되지 않았습니다. .env.local 파일에 NEXT_PUBLIC_OPENWEATHER_API_KEY를 설정해주세요.");
          setLoading(false);
          return;
        }

        // 포항 위치 정보 가져오기
        const pohang = getCityById("pohang");
        
        if (!pohang) {
          setError("포항 위치 정보를 찾을 수 없습니다.");
          setLoading(false);
          return;
        }
        
        // 위치 정보 상태 저장
        setLocationInfo(pohang);

        // Current Weather API 사용 (One Call API 대신)
        const response = await fetch(
          `${WEATHER_API.BASE_URL}/weather?lat=${pohang.lat}&lon=${pohang.lon}&appid=${WEATHER_API.KEY}&units=${WEATHER_API.DEFAULT_PARAMS.units}&lang=${WEATHER_API.DEFAULT_PARAMS.lang}`
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(`날씨 데이터를 가져오는데 실패했습니다: ${errorData.message}`);
        }

        const data = await response.json();
        console.log("날씨 데이터:", data);

        // 현재 날씨 데이터만 저장
        setWeatherData(data);
      } catch (err) {
        console.error("날씨 데이터 가져오기 오류:", err);
        setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchPohangWeather();
  }, []);

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-center">포항 날씨</h1>
        <p className="text-center text-muted-foreground mt-2">OpenWeatherMap API 테스트</p>
      </header>

      <Link href="/" className="inline-block mb-6">
        <Button variant="outline" size="sm">← 홈으로 돌아가기</Button>
      </Link>

      {loading ? (
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-[200px] mb-2" />
            <Skeleton className="h-4 w-[300px]" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div>
                <Skeleton className="h-10 w-[100px] mb-2" />
                <Skeleton className="h-4 w-[150px]" />
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          </CardContent>
        </Card>
      ) : error ? (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">오류 발생</CardTitle>
            <CardDescription>날씨 데이터를 불러오는 중 문제가 발생했습니다.</CardDescription>
          </CardHeader>
          <CardContent>
            <p>{error}</p>
          </CardContent>
          <CardFooter>
            <Button onClick={() => window.location.reload()}>다시 시도</Button>
          </CardFooter>
        </Card>
      ) : weatherData ? (
        <Card className="mb-6 weather-card-day">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center justify-between">
              <span>{weatherData.name}</span>
              <Badge variant="outline" className="ml-2 bg-white/20 text-white">
                {new Date().toLocaleDateString('ko-KR')}
              </Badge>
            </CardTitle>
            <CardDescription className="text-white/80">
              {locationInfo?.state && `${locationInfo.state}, `}
              {locationInfo?.country}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center">
                {weatherData.weather && weatherData.weather[0] && (
                  <>
                    <img 
                      src={getWeatherIconUrl(weatherData.weather[0].icon)} 
                      alt={weatherData.weather[0].description}
                      className="w-20 h-20 weather-icon"
                    />
                    <span className="ml-2 text-lg capitalize">
                      {weatherData.weather[0].description}
                    </span>
                  </>
                )}
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold">
                  {formatTemperature(weatherData.main?.temp)}
                </div>
                <div className="text-sm">
                  체감온도: {formatTemperature(weatherData.main?.feels_like)}
                </div>
              </div>
            </div>

            <Separator className="bg-white/20 my-4" />

            <div className="grid grid-cols-2 gap-4 text-white">
              <div>
                <p className="text-sm text-white/70">습도</p>
                <p className="text-xl">{formatHumidity(weatherData.main?.humidity)}</p>
              </div>
              <div>
                <p className="text-sm text-white/70">풍속</p>
                <p className="text-xl">{formatWindSpeed(weatherData.wind?.speed)}</p>
              </div>
              <div>
                <p className="text-sm text-white/70">일출</p>
                <p className="text-xl">{formatTime(weatherData.sys?.sunrise)}</p>
              </div>
              <div>
                <p className="text-sm text-white/70">일몰</p>
                <p className="text-xl">{formatTime(weatherData.sys?.sunset)}</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="text-xs text-white/50">
            마지막 업데이트: {new Date().toLocaleString()}
          </CardFooter>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>데이터 없음</CardTitle>
          </CardHeader>
          <CardContent>
            <p>날씨 데이터를 불러올 수 없습니다.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}