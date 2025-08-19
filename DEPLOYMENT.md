# 날씨 앱 배포 가이드

## 📋 배포 전 체크리스트

### ✅ 필수 환경 설정
- [ ] `.env.local` 파일에 OpenWeatherMap API 키 설정
- [ ] `NEXT_PUBLIC_OPENWEATHER_API_KEY=your_api_key_here`

### ✅ 빌드 테스트
- [ ] `npm run build` 성공
- [ ] `npm run start` 로컬 테스트 성공

### ✅ 기능 테스트
- [ ] 메인 페이지 날씨 표시
- [ ] 도시 검색 기능
- [ ] 즐겨찾기 기능
- [ ] 날씨 알림 시스템
- [ ] 차트 및 그래프 표시
- [ ] 설정 패널 동작
- [ ] 반응형 디자인 확인

## 🚀 배포 방법

### 1. Vercel 배포 (권장)

#### 자동 배포
1. GitHub 저장소를 Vercel에 연결
2. 환경변수 설정:
   - `NEXT_PUBLIC_OPENWEATHER_API_KEY`: OpenWeatherMap API 키
3. 자동으로 배포됨

#### 수동 배포
```bash
# Vercel CLI 설치
npm i -g vercel

# 로그인
vercel login

# 배포
vercel --prod
```

### 2. Netlify 배포

#### 자동 배포
1. GitHub 저장소를 Netlify에 연결
2. 빌드 설정:
   - Build command: `npm run build`
   - Publish directory: `.next`
3. 환경변수 설정:
   - `NEXT_PUBLIC_OPENWEATHER_API_KEY`: OpenWeatherMap API 키

#### 수동 배포
```bash
# 빌드
npm run build

# Netlify에 배포
netlify deploy --prod --dir=.next
```

### 3. AWS Amplify 배포

1. GitHub 저장소를 Amplify에 연결
2. 빌드 설정:
   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - npm ci
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: .next
       files:
         - '**/*'
   ```
3. 환경변수 설정

### 4. Docker 배포

#### Dockerfile 생성
```dockerfile
FROM node:18-alpine AS base

# 의존성 설치
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# 빌드
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# 프로덕션
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

#### Docker 실행
```bash
# 이미지 빌드
docker build -t weather-app .

# 컨테이너 실행
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_OPENWEATHER_API_KEY=your_api_key \
  weather-app
```

## 🔧 환경변수 설정

### 필수 환경변수
```bash
# OpenWeatherMap API 키
NEXT_PUBLIC_OPENWEATHER_API_KEY=your_api_key_here

# API 기본 URL (선택사항)
NEXT_PUBLIC_OPENWEATHER_API_URL=https://api.openweathermap.org/data/2.5
```

### 선택적 환경변수
```bash
# 디버그 모드 (개발용)
NEXT_PUBLIC_DEBUG=true

# 기본 언어 설정
NEXT_PUBLIC_DEFAULT_LANG=ko

# 기본 온도 단위
NEXT_PUBLIC_DEFAULT_UNITS=metric
```

## 📱 PWA 설정 (선택사항)

### 1. PWA 매니페스트 생성
`public/manifest.json`:
```json
{
  "name": "날씨 앱",
  "short_name": "날씨",
  "description": "실시간 날씨 정보 및 예보",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#000000",
  "icons": [
    {
      "src": "/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### 2. Service Worker 등록
`src/app/layout.tsx`에 추가:
```tsx
useEffect(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
  }
}, []);
```

## 🧪 테스트

### 1. 테스트 대시보드 접근
- `/test-dashboard` 페이지에서 모든 기능 테스트
- API 연결, 도시 검색, 날씨 알림 등 테스트

### 2. 수동 테스트
- [ ] 메인 페이지 로딩
- [ ] 도시 검색 및 즐겨찾기
- [ ] 날씨 데이터 표시
- [ ] 차트 렌더링
- [ ] 설정 변경
- [ ] 반응형 디자인

### 3. 성능 테스트
- [ ] Lighthouse 점수 확인
- [ ] Core Web Vitals 측정
- [ ] 모바일 성능 테스트

## 📊 모니터링

### 1. 에러 추적
- Sentry 또는 LogRocket 설정
- 사용자 에러 로깅

### 2. 성능 모니터링
- Vercel Analytics
- Google Analytics
- Web Vitals 모니터링

### 3. API 사용량 모니터링
- OpenWeatherMap API 호출 수 추적
- 일일/월간 사용량 확인

## 🔒 보안 고려사항

### 1. API 키 보안
- [ ] API 키가 클라이언트에 노출되지 않음
- [ ] 환경변수로 안전하게 관리
- [ ] API 키 사용량 제한 설정

### 2. 데이터 보안
- [ ] 사용자 데이터 암호화
- [ ] HTTPS 강제 적용
- [ ] CORS 설정 확인

## 📈 성능 최적화

### 1. 이미지 최적화
- [ ] Next.js Image 컴포넌트 사용
- [ ] WebP 포맷 지원
- [ ] 이미지 압축 및 최적화

### 2. 번들 최적화
- [ ] 코드 스플리팅 적용
- [ ] Tree shaking 확인
- [ ] 번들 크기 모니터링

### 3. 캐싱 전략
- [ ] 정적 자산 캐싱
- [ ] API 응답 캐싱
- [ ] Service Worker 캐싱

## 🚨 문제 해결

### 일반적인 문제들

#### 1. 빌드 실패
```bash
# 의존성 재설치
rm -rf node_modules package-lock.json
npm install

# 캐시 클리어
npm run build -- --no-cache
```

#### 2. API 키 오류
- 환경변수 확인
- API 키 유효성 검증
- API 사용량 한도 확인

#### 3. 차트 렌더링 오류
- Recharts 라이브러리 버전 확인
- 데이터 형식 검증
- 브라우저 호환성 확인

## 📞 지원

### 개발자 연락처
- 이슈 리포트: GitHub Issues
- 기술 지원: 개발팀 이메일

### 문서
- API 문서: OpenWeatherMap API
- Next.js 문서: https://nextjs.org/docs
- Recharts 문서: https://recharts.org/

---

**배포 완료 후 반드시 모든 기능을 테스트하고 모니터링하세요!**
