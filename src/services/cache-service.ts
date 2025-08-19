/**
 * 고급 캐싱 서비스 - 성능 최적화
 */

import { WeatherData, ExtendedWeatherData } from '@/types/weather';

// 캐시 항목 타입
interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
  accessCount: number;
  lastAccessed: number;
}

// 캐시 설정 타입
interface CacheConfig {
  maxSize: number; // 최대 캐시 항목 수
  defaultTTL: number; // 기본 만료 시간 (밀리초)
  cleanupInterval: number; // 정리 주기 (밀리초)
}

// 기본 캐시 설정
const DEFAULT_CACHE_CONFIG: CacheConfig = {
  maxSize: 50,
  defaultTTL: 30 * 60 * 1000, // 30분
  cleanupInterval: 5 * 60 * 1000 // 5분
};

// 메모리 캐시 클래스
class MemoryCache<T> {
  private cache = new Map<string, CacheItem<T>>();
  private config: CacheConfig;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = { ...DEFAULT_CACHE_CONFIG, ...config };
    this.startCleanup();
  }

  // 캐시에 데이터 저장
  set(key: string, data: T, ttl?: number): void {
    const now = Date.now();
    const expiresAt = now + (ttl || this.config.defaultTTL);

    // 캐시 크기 제한 확인
    if (this.cache.size >= this.config.maxSize) {
      this.evictLeastUsed();
    }

    this.cache.set(key, {
      data,
      timestamp: now,
      expiresAt,
      accessCount: 0,
      lastAccessed: now
    });
  }

  // 캐시에서 데이터 가져오기
  get(key: string): T | null {
    const item = this.cache.get(key);
    
    if (!item) return null;

    const now = Date.now();
    
    // 만료 확인
    if (now > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    // 접근 정보 업데이트
    item.accessCount++;
    item.lastAccessed = now;

    return item.data;
  }

  // 캐시에 데이터가 있는지 확인
  has(key: string): boolean {
    const item = this.cache.get(key);
    if (!item) return false;

    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  // 캐시에서 데이터 제거
  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  // 캐시 전체 비우기
  clear(): void {
    this.cache.clear();
  }

  // 캐시 통계 정보
  getStats() {
    const now = Date.now();
    let validItems = 0;
    let expiredItems = 0;
    let totalSize = 0;

    for (const [key, item] of this.cache) {
      if (now > item.expiresAt) {
        expiredItems++;
        this.cache.delete(key);
      } else {
        validItems++;
        totalSize += JSON.stringify(item.data).length;
      }
    }

    return {
      totalItems: this.cache.size,
      validItems,
      expiredItems,
      totalSize: `${(totalSize / 1024).toFixed(2)} KB`
    };
  }

  // 가장 적게 사용된 항목 제거 (LRU 알고리즘)
  private evictLeastUsed(): void {
    let leastUsedKey: string | null = null;
    let minScore = Infinity;

    for (const [key, item] of this.cache) {
      // 점수 계산: 접근 횟수와 마지막 접근 시간을 고려
      const timeSinceLastAccess = Date.now() - item.lastAccessed;
      const score = (item.accessCount * 1000) + timeSinceLastAccess;

      if (score < minScore) {
        minScore = score;
        leastUsedKey = key;
      }
    }

    if (leastUsedKey) {
      this.cache.delete(leastUsedKey);
    }
  }

  // 만료된 항목 정리
  private cleanup(): void {
    const now = Date.now();
    
    for (const [key, item] of this.cache) {
      if (now > item.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  // 주기적 정리 시작
  private startCleanup(): void {
    setInterval(() => {
      this.cleanup();
    }, this.config.cleanupInterval);
  }
}

// 날씨 데이터 전용 캐시 인스턴스
const weatherCache = new MemoryCache<ExtendedWeatherData>({
  maxSize: 20, // 도시별 날씨 데이터는 20개까지만 캐시
  defaultTTL: 15 * 60 * 1000, // 15분
  cleanupInterval: 2 * 60 * 1000 // 2분마다 정리
});

// 위치 검색 결과 캐시 인스턴스
const locationCache = new MemoryCache<Array<any>>({
  maxSize: 100, // 검색 결과는 100개까지 캐시
  defaultTTL: 60 * 60 * 1000, // 1시간
  cleanupInterval: 10 * 60 * 1000 // 10분마다 정리
});

// 캐시 서비스 함수들
export const cacheService = {
  // 날씨 데이터 캐시
  weather: {
    set: (key: string, data: ExtendedWeatherData, ttl?: number) => {
      weatherCache.set(key, data, ttl);
    },
    get: (key: string): ExtendedWeatherData | null => {
      return weatherCache.get(key);
    },
    has: (key: string): boolean => {
      return weatherCache.has(key);
    },
    delete: (key: string): boolean => {
      return weatherCache.delete(key);
    }
  },

  // 위치 검색 결과 캐시
  location: {
    set: (key: string, data: Array<any>, ttl?: number) => {
      locationCache.set(key, data, ttl);
    },
    get: (key: string): Array<any> | null => {
      return locationCache.get(key);
    },
    has: (key: string): boolean => {
      return locationCache.has(key);
    },
    delete: (key: string): boolean => {
      return locationCache.delete(key);
    }
  },

  // 캐시 통계
  getStats: () => ({
    weather: weatherCache.getStats(),
    location: locationCache.getStats()
  }),

  // 캐시 전체 비우기
  clear: () => {
    weatherCache.clear();
    locationCache.clear();
  }
};

// 캐시 키 생성 함수
export const generateCacheKey = (type: 'weather' | 'location', ...params: any[]): string => {
  return `${type}:${params.join(':')}`;
};

// 날씨 데이터 캐시 키 생성
export const generateWeatherCacheKey = (lat: number, lon: number): string => {
  return generateCacheKey('weather', lat.toFixed(4), lon.toFixed(4));
};

// 위치 검색 캐시 키 생성
export const generateLocationCacheKey = (query: string): string => {
  return generateCacheKey('location', query.toLowerCase().trim());
};
