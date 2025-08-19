"use client";

import { useState } from "react";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { KOREA_CITIES, searchCitiesByName } from "@/data/korea-cities";
import { isApiKeyConfigured } from "@/config/api";
import { formatTemperature, formatHumidity, formatWindSpeed, formatDate } from "@/lib/weather-utils";

export default function TestPage() {
  const { theme, setTheme } = useTheme();
  const [searchResults, setSearchResults] = useState(KOREA_CITIES.slice(0, 5));
  const [apiStatus, setApiStatus] = useState<"unchecked" | "configured" | "not_configured">("unchecked");

  // API 키 설정 확인
  const checkApiKey = () => {
    const configured = isApiKeyConfigured();
    setApiStatus(configured ? "configured" : "not_configured");
  };

  // 도시 검색 처리
  const handleSearch = (value: string) => {
    if (value.trim() === "") {
      setSearchResults(KOREA_CITIES.slice(0, 5));
    } else {
      const results = searchCitiesByName(value);
      setSearchResults(results.slice(0, 10));
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-5xl">
      <h1 className="text-3xl font-bold mb-8 text-center">날씨 앱 구현 테스트</h1>

      {/* 테마 설정 테스트 */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>테마 설정 테스트</CardTitle>
          <CardDescription>테마 변경 기능이 정상적으로 작동하는지 확인합니다.</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-4">
          <Button 
            variant={theme === "light" ? "default" : "outline"} 
            onClick={() => setTheme("light")}
          >
            라이트 모드
          </Button>
          <Button 
            variant={theme === "dark" ? "default" : "outline"} 
            onClick={() => setTheme("dark")}
          >
            다크 모드
          </Button>
          <Button 
            variant={theme === "system" ? "default" : "outline"} 
            onClick={() => setTheme("system")}
          >
            시스템 설정
          </Button>
        </CardContent>
        <CardFooter>
          <p>현재 테마: <Badge>{theme}</Badge></p>
        </CardFooter>
      </Card>

      {/* UI 컴포넌트 테스트 */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>UI 컴포넌트 테스트</CardTitle>
          <CardDescription>설치된 shadcn/ui 컴포넌트들이 정상적으로 작동하는지 확인합니다.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-medium mb-2">버튼 컴포넌트</h3>
            <div className="flex flex-wrap gap-2">
              <Button>기본 버튼</Button>
              <Button variant="secondary">보조 버튼</Button>
              <Button variant="destructive">삭제 버튼</Button>
              <Button variant="outline">아웃라인 버튼</Button>
              <Button variant="ghost">고스트 버튼</Button>
              <Button variant="link">링크 버튼</Button>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-medium mb-2">배지 컴포넌트</h3>
            <div className="flex flex-wrap gap-2">
              <Badge>기본 배지</Badge>
              <Badge variant="secondary">보조 배지</Badge>
              <Badge variant="destructive">경고 배지</Badge>
              <Badge variant="outline">아웃라인 배지</Badge>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-medium mb-2">스켈레톤 컴포넌트</h3>
            <div className="flex items-center space-x-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-medium mb-2">스크롤 영역 컴포넌트</h3>
            <ScrollArea className="h-[100px] w-full rounded-md border p-4">
              <div className="space-y-2">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="text-sm">
                    스크롤 테스트 항목 {i + 1}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </CardContent>
      </Card>

      {/* 도시 검색 테스트 */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>도시 검색 테스트</CardTitle>
          <CardDescription>한국 주요 도시 데이터와 검색 기능이 정상적으로 작동하는지 확인합니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <Command className="rounded-lg border shadow-md">
            <CommandInput placeholder="도시 이름 검색..." onValueChange={handleSearch} />
            <CommandList>
              <CommandEmpty>검색 결과가 없습니다.</CommandEmpty>
              <CommandGroup heading="검색 결과">
                {searchResults.map((city) => (
                  <CommandItem key={city.id} value={city.name} className="cursor-pointer">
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
        </CardContent>
      </Card>

      {/* 유틸리티 함수 테스트 */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>유틸리티 함수 테스트</CardTitle>
          <CardDescription>날씨 관련 유틸리티 함수들이 정상적으로 작동하는지 확인합니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-medium">온도 포맷:</p>
              <p>{formatTemperature(23.45)}</p>
            </div>
            <div>
              <p className="font-medium">습도 포맷:</p>
              <p>{formatHumidity(65)}</p>
            </div>
            <div>
              <p className="font-medium">풍속 포맷:</p>
              <p>{formatWindSpeed(5.32)}</p>
            </div>
            <div>
              <p className="font-medium">날짜 포맷:</p>
              <p>{formatDate(Math.floor(Date.now() / 1000))}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API 설정 테스트 */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>API 설정 테스트</CardTitle>
          <CardDescription>OpenWeatherMap API 키가 정상적으로 설정되었는지 확인합니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-4">
            <Button onClick={checkApiKey}>API 키 확인</Button>
            {apiStatus !== "unchecked" && (
              <div className="text-center">
                <p>API 키 상태:</p>
                {apiStatus === "configured" ? (
                  <Badge className="mt-2 bg-green-500">설정됨</Badge>
                ) : (
                  <Badge variant="destructive" className="mt-2">
                    설정되지 않음 (.env.local 파일에 유효한 API 키를 설정해주세요)
                  </Badge>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="text-center mt-8">
        <p className="text-muted-foreground">
          모든 테스트가 정상적으로 작동하면 1단계 구현이 완료된 것입니다.
        </p>
      </div>
    </div>
  );
}
