"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { KOREA_CITIES, searchCitiesByName } from "@/data/korea-cities";
import { fetchWeatherByLocation } from "@/services/weather-service";
import { ExtendedWeatherData, Location, FavoriteLocation } from "@/types/weather";
import { formatTemperature, formatHumidity, formatWindSpeed, formatDate, formatTime, getWeatherIconUrl, formatDay, formatPressure, formatVisibility, formatWindDirection, formatClouds, formatRainfall, formatSnowfall, formatDewPoint, getUVILevel, getAQILevel } from "@/lib/weather-utils";
import { addFavorite, removeFavorite, getFavorites, isFavorite } from "@/services/favorites-service";
import { generateWeatherAlerts, sortAlertsByPriority } from "@/services/weather-alerts-service";
import { WeatherDashboard } from "@/components/weather-charts";
import { SettingsPanel } from "@/components/settings-panel";
import { useWeatherSettings } from "@/contexts/weather-settings-context";

export default function Home() {
  const { settings } = useWeatherSettings();
  const [weatherData, setWeatherData] = useState<ExtendedWeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Location[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteLocation[]>([]);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [currentLocationIsFavorite, setCurrentLocationIsFavorite] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showCharts, setShowCharts] = useState(settings.showCharts);

  // 기본 위치(서울) 날씨 가져오기
  // 즐겨찾기 로딩
  useEffect(() => {
    const loadFavorites = () => {
      const favs = getFavorites();
      setFavorites(favs);
    };
    loadFavorites();
  }, []);

  // 현재 위치가 즐겨찾기인지 확인
  useEffect(() => {
    if (weatherData?.location?.id) {
      setCurrentLocationIsFavorite(isFavorite(weatherData.location.id));
    }
  }, [weatherData]);

  // 기본 위치(서울) 날씨 가져오기
  useEffect(() => {
    const fetchDefaultWeather = async () => {
      try {
        setLoading(true);
        const seoul = KOREA_CITIES.find(city => city.id === "seoul");
        if (!seoul) {
          throw new Error("기본 위치 정보를 찾을 수 없습니다.");
        }

        const data = await fetchWeatherByLocation(seoul.lat, seoul.lon);
        // 날씨 알림 생성
        const alerts = generateWeatherAlerts(data.current);
        data.alerts = sortAlertsByPriority(alerts);
        setWeatherData(data);
        setError(null);
      } catch (err) {
        console.error("날씨 데이터 가져오기 오류:", err);
        setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchDefaultWeather();
  }, []);

  // 도시 검색 처리
  const handleSearch = (value: string) => {
    setSearchQuery(value);
    if (value.trim() === "") {
      setSearchResults([]);
    } else {
      const results = searchCitiesByName(value);
      setSearchResults(results.slice(0, 10));
    }
  };

  // 선택한 도시의 날씨 가져오기
  const handleCitySelect = async (city: Location) => {
    try {
      setLoading(true);
      setIsSearchOpen(false);
      
      const data = await fetchWeatherByLocation(city.lat, city.lon);
      // 날씨 알림 생성
      const alerts = generateWeatherAlerts(data.current);
      data.alerts = sortAlertsByPriority(alerts);
      setWeatherData(data);
      setError(null);
    } catch (err) {
      console.error("날씨 데이터 가져오기 오류:", err);
      setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };
  
  // 즐겨찾기 추가/제거 처리
  const toggleFavorite = () => {
    if (!weatherData) return;
    
    if (currentLocationIsFavorite) {
      // 즐겨찾기 제거
      const result = removeFavorite(weatherData.location.id);
      if (result.success) {
        setCurrentLocationIsFavorite(false);
        setFavorites(getFavorites());
      }
    } else {
      // 즐겨찾기 추가
      const result = addFavorite(weatherData.location);
      if (result.success) {
        setCurrentLocationIsFavorite(true);
        setFavorites(getFavorites());
      }
    }
  };
  
  // 즐겨찾기 위치 선택 처리
  const handleFavoriteSelect = async (favorite: FavoriteLocation) => {
    try {
      setLoading(true);
      setIsFavoritesOpen(false);
      
      const data = await fetchWeatherByLocation(favorite.lat, favorite.lon);
      // 날씨 알림 생성
      const alerts = generateWeatherAlerts(data.current);
      data.alerts = sortAlertsByPriority(alerts);
      setWeatherData(data);
      setError(null);
    } catch (err) {
      console.error("날씨 데이터 가져오기 오류:", err);
      setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl min-h-screen flex flex-col">
      <header className="py-6 flex flex-col items-center">
        <h1 className="text-3xl font-bold mb-2">한국 날씨 정보</h1>
        <p className="text-muted-foreground mb-4">현재 날씨와 예보를 확인하세요</p>
        
        <div className="flex w-full max-w-md gap-2 mb-4">
          {/* 도시 검색 */}
          <div className="relative flex-grow">
            <div 
              className="w-full border rounded-lg p-2 flex items-center cursor-pointer"
              onClick={() => setIsSearchOpen(true)}
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="18" 
                height="18" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="mr-2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <span>
                {weatherData?.location.name || "도시 검색..."}
              </span>
            </div>
            
            {isSearchOpen && (
              <div className="absolute w-full mt-1 z-10 bg-background border rounded-lg shadow-lg">
                <Command className="rounded-lg">
                  <CommandInput 
                    placeholder="도시 이름 입력..." 
                    value={searchQuery}
                    onValueChange={handleSearch}
                    autoFocus
                  />
                  <CommandList>
                    <CommandEmpty>검색 결과가 없습니다.</CommandEmpty>
                    <CommandGroup heading="검색 결과">
                      {searchResults.map((city) => (
                        <CommandItem 
                          key={city.id} 
                          value={city.name}
                          onSelect={() => handleCitySelect(city)}
                          className="cursor-pointer"
                        >
                          <span>{city.name}</span>
                          {city.state && (
                            <span className="text-muted-foreground ml-2 text-xs">
                              ({city.state})
                            </span>
                          )}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </div>
            )}
          </div>
          
          {/* 즐겨찾기 버튼 */}
          <div className="relative">
            <Button 
              variant="outline" 
              className="h-full aspect-square p-2" 
              onClick={() => setIsFavoritesOpen(!isFavoritesOpen)}
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="20" 
                height="20" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
              </svg>
            </Button>
            
            {isFavoritesOpen && (
              <div className="absolute right-0 mt-1 z-10 bg-background border rounded-lg shadow-lg w-64">
                <Command className="rounded-lg">
                  <CommandList>
                    <CommandGroup heading="즐겨찾기 목록">
                      {favorites.length > 0 ? (
                        favorites.map((favorite) => (
                          <CommandItem 
                            key={favorite.id} 
                            value={favorite.name}
                            onSelect={() => handleFavoriteSelect(favorite)}
                            className="cursor-pointer"
                          >
                            <span>{favorite.name}</span>
                            {favorite.state && (
                              <span className="text-muted-foreground ml-2 text-xs">
                                ({favorite.state})
                              </span>
                            )}
                          </CommandItem>
                        ))
                      ) : (
                        <div className="py-6 text-center text-muted-foreground">
                          <p>즐겨찾기가 없습니다.</p>
                          <p className="text-xs mt-1">도시를 검색하고 별표를 눌러 추가하세요.</p>
                        </div>
                      )}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </div>
            )}
          </div>
          
          {/* 설정 버튼 */}
          <Button 
            variant="outline" 
            className="h-full aspect-square p-2" 
            onClick={() => setIsSettingsOpen(true)}
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </Button>
        </div>
      </header>

      <main className="flex-grow">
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
          <div className="space-y-6">
            {/* 날씨 알림 */}
            {weatherData.alerts && weatherData.alerts.length > 0 && (
              <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
                    <span>⚠️</span>
                    날씨 알림
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {weatherData.alerts.slice(0, 3).map((alert) => (
                      <div key={alert.id} className={`p-3 rounded-lg border-l-4 ${
                        alert.type === 'danger' ? 'border-red-500 bg-red-50 dark:bg-red-950' :
                        alert.type === 'warning' ? 'border-orange-500 bg-orange-50 dark:bg-orange-950' :
                        'border-blue-500 bg-blue-50 dark:bg-blue-950'
                      }`}>
                        <div className="flex items-start gap-2">
                          <span className="text-xl">{alert.icon}</span>
                          <div className="flex-1">
                            <h4 className={`font-medium ${
                              alert.type === 'danger' ? 'text-red-800 dark:text-red-200' :
                              alert.type === 'warning' ? 'text-orange-800 dark:text-orange-200' :
                              'text-blue-800 dark:text-blue-200'
                            }`}>
                              {alert.title}
                            </h4>
                            <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                              {alert.description}
                            </p>
                            {alert.conditions.length > 0 && (
                              <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                                {alert.conditions.join(', ')}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {weatherData.alerts.length > 3 && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                        +{weatherData.alerts.length - 3}개의 추가 알림이 있습니다
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 현재 날씨 */}
            <Card className={`weather-card-${weatherData.current.weather[0]?.icon?.includes('n') ? 'night' : 'day'} fade-in`}>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-2xl text-white">
                      {weatherData.location.name}
                    </CardTitle>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-white h-8 w-8 p-0"
                      onClick={toggleFavorite}
                    >
                      {currentLocationIsFavorite ? (
                        <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          width="20" 
                          height="20" 
                          viewBox="0 0 24 24" 
                          fill="currentColor" 
                          stroke="currentColor" 
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        >
                          <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                        </svg>
                      ) : (
                        <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          width="20" 
                          height="20" 
                          viewBox="0 0 24 24" 
                          fill="none" 
                          stroke="currentColor" 
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        >
                          <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                        </svg>
                      )}
                    </Button>
                  </div>
                  <Badge variant="outline" className="bg-white/20 text-white">
                    {formatDate(weatherData.current.dt)}
                  </Badge>
                </div>
                <CardDescription className="text-white/80">
                  {weatherData.location.state && `${weatherData.location.state}, `}
                  {weatherData.location.country}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center">
                    {weatherData.current.weather && weatherData.current.weather[0] && (
                      <>
                        <img 
                          src={getWeatherIconUrl(weatherData.current.weather[0].icon)} 
                          alt={weatherData.current.weather[0].description}
                          className="w-20 h-20 weather-icon"
                        />
                        <span className="ml-2 text-lg capitalize text-white">
                          {weatherData.current.weather[0].description}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-right text-white">
                    <div className="text-4xl font-bold">
                      {formatTemperature(weatherData.current.temp)}
                    </div>
                    <div className="text-sm">
                      체감온도: {formatTemperature(weatherData.current.feels_like)}
                    </div>
                  </div>
                </div>

                <Separator className="bg-white/20 my-4" />

                <div className="grid grid-cols-2 gap-4 text-white">
                  <div>
                    <p className="text-sm text-white/70">습도</p>
                    <p className="text-xl">{formatHumidity(weatherData.current.humidity)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/70">풍속</p>
                    <p className="text-xl">{formatWindSpeed(weatherData.current.wind_speed)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/70">일출</p>
                    <p className="text-xl">{formatTime(weatherData.current.sunrise)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/70">일몰</p>
                    <p className="text-xl">{formatTime(weatherData.current.sunset)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 일별 예보 */}
            <Card>
              <CardHeader>
                <CardTitle>7일 예보</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-7 gap-2">
                  {weatherData.daily.map((day) => (
                    <div key={day.dt} className="p-2 text-center border rounded-lg">
                      <p className="font-medium">{formatDay(day.dt)}</p>
                      <img 
                        src={getWeatherIconUrl(day.weather[0].icon)} 
                        alt={day.weather[0].description}
                        className="w-12 h-12 mx-auto"
                      />
                      <p className="text-sm">{day.weather[0].description}</p>
                      <div className="flex justify-between text-xs px-1">
                        <span>{formatTemperature(day.temp.min)}</span>
                        <span>{formatTemperature(day.temp.max)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 상세 기상 정보 */}
            <Card>
              <CardHeader>
                <CardTitle>상세 기상 정보</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 border rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">기압</p>
                    <p className="text-lg font-medium">{formatPressure(weatherData.current.detailed.pressure)}</p>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">가시거리</p>
                    <p className="text-lg font-medium">{formatVisibility(weatherData.current.detailed.visibility)}</p>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">풍향</p>
                    <p className="text-lg font-medium">{formatWindDirection(weatherData.current.detailed.wind_direction)}</p>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">구름량</p>
                    <p className="text-lg font-medium">{formatClouds(weatherData.current.detailed.clouds)}</p>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">이슬점</p>
                    <p className="text-lg font-medium">{formatDewPoint(weatherData.current.detailed.dew_point)}</p>
                  </div>
                  {weatherData.current.detailed.rain_1h && (
                    <div className="text-center p-3 border rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">1시간 강수량</p>
                      <p className="text-lg font-medium">{formatRainfall(weatherData.current.detailed.rain_1h)}</p>
                    </div>
                  )}
                  {weatherData.current.detailed.snow_1h && (
                    <div className="text-center p-3 border rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">1시간 적설량</p>
                      <p className="text-lg font-medium">{formatSnowfall(weatherData.current.detailed.snow_1h)}</p>
                    </div>
                  )}
                  {weatherData.current.detailed.wind_gust && (
                    <div className="text-center p-3 border rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">돌풍</p>
                      <p className="text-lg font-medium">{formatWindSpeed(weatherData.current.detailed.wind_gust)}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* 시간별 예보 */}
            <Card>
              <CardHeader>
                <CardTitle>시간별 예보</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto pb-2">
                  <div className="flex gap-2 min-w-max">
                    {weatherData.hourly.slice(0, 24).map((hour) => (
                      <div key={hour.dt} className="p-2 text-center border rounded-lg min-w-[70px]">
                        <p className="font-medium">{formatTime(hour.dt)}</p>
                        <img 
                          src={getWeatherIconUrl(hour.weather[0].icon)} 
                          alt={hour.weather[0].description}
                          className="w-10 h-10 mx-auto"
                        />
                        <p className="text-sm">{formatTemperature(hour.temp)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 차트 대시보드 */}
            {settings.showCharts && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>날씨 데이터 시각화</span>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setShowCharts(!showCharts)}
                    >
                      {showCharts ? '숨기기' : '보이기'}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {showCharts && (
                    <WeatherDashboard 
                      hourlyData={weatherData.hourly} 
                      dailyData={weatherData.daily} 
                    />
                  )}
                </CardContent>
              </Card>
            )}
          </div>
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
      </main>

      <footer className="py-6 mt-8 border-t text-center">
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link href="/test">
            <Button variant="outline" size="sm">테스트 페이지</Button>
          </Link>
          <Link href="/pohang">
            <Button variant="outline" size="sm">포항 날씨</Button>
          </Link>
        </div>
        <p className="text-xs text-muted-foreground mt-4">
          데이터 출처: OpenWeatherMap API
        </p>
      </footer>

      {/* 설정 패널 */}
      <SettingsPanel 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </div>
  );
}
