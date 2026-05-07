# FLOWISE — 금융소득으로 월 500만원 만들기

금융소득(배당·이자·부업·온라인·임대)을 추적하며 재정 자유를 달성하는 PWA 앱입니다.

## 🚀 5분 만에 배포하기

### 방법 1: Vercel (추천 — 가장 쉬움)

```bash
# 1. 이 폴더를 GitHub에 올리기
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/flowise.git
git push -u origin main

# 2. vercel.com 접속 → GitHub 로그인 → Import Project → 이 저장소 선택 → Deploy
# 끝! HTTPS URL이 자동 생성됩니다.
```

### 방법 2: 로컬에서 먼저 테스트

```bash
# 1. 의존성 설치
npm install

# 2. 개발 서버 실행
npm run dev
# → http://localhost:5173 에서 확인

# 3. 빌드
npm run build

# 4. 빌드 결과 미리보기
npm run preview
```

## 📱 모바일 홈화면에 설치하기

배포 후 URL을 모바일 브라우저로 열면:

**iPhone**: Safari → 공유 버튼(□↑) → "홈 화면에 추가"
**Android**: Chrome → 메뉴(⋮) → "홈 화면에 추가" 또는 자동 설치 배너

## 📂 프로젝트 구조

```
flowise-pwa/
├── index.html          # 진입점 (PWA 메타태그 포함)
├── package.json        # 의존성
├── vite.config.js      # Vite + PWA 플러그인 설정
├── public/
│   ├── icon-192.png    # PWA 아이콘 (192x192)
│   ├── icon-512.png    # PWA 아이콘 (512x512)
│   └── apple-touch-icon.png  # iOS 아이콘
└── src/
    ├── main.jsx        # React 엔트리포인트
    ├── App.jsx         # 메인 앱 컴포넌트
    └── storage.js      # localStorage 래퍼
```

## ✨ 주요 기능

- **5개 탭**: 홈, 수입원, 로드맵, 월간점검, 기록
- **6가지 금융소득 채널** 추적 (배당·이자·부업·온라인·임대·기타)
- **4단계 로드맵** (시드머니 → 다각화 → 가속 → 자유 달성)
- **성장 시뮬레이션** (연 7% 수익률, 4% 배당률 기준)
- **월간 점검 체크리스트** (자동 리셋)
- **오프라인 지원** (Service Worker)
- **데이터 로컬 저장** (브라우저 localStorage)

## 🔧 커스터마이징

`src/App.jsx`에서 초기값을 수정할 수 있습니다:

- `goal`: 목표 금융소득 (기본 5,000,000원)
- `financialIncome`: 현재 금융소득
- `salary`: 월급 (저축 가능 금액 계산용)
- `expenses`: 월 지출
- `accounts`: 투자 계좌 목록
- `phases`: 로드맵 단계 & 미션

## 🎯 아이콘 교체

`public/` 폴더의 PNG 파일을 교체하면 됩니다:
- `icon-192.png` — 192×192px
- `icon-512.png` — 512×512px  
- `apple-touch-icon.png` — 180×180px

## 📋 테스터 공유 체크리스트

1. Vercel 배포 완료
2. 본인 폰에서 홈화면 설치 테스트
3. 데이터 입력 → 앱 종료 → 재접속 시 유지 확인
4. 테스터 20~50명에게 URL 공유
5. 3개월간 월 1회 기록 독려
6. 피드백 수집 (어떤 기능에 돈을 내겠는지)
