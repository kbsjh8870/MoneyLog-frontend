# 머니로그 (MoneyLog) — Frontend

개인 수입/지출을 기록하고 카테고리별·월별 통계를 보는 가계부 웹 서비스의 프론트엔드입니다.
백엔드 리포는 [MoneyLog](https://github.com/kbsjh8870/MoneyLog)를 참고하세요.

## 배포 주소

http://3.37.36.180/

**테스트 계정**: `demo@moneylog.com` / `demo1234!`

## 기술 스택

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React%20Router-7-CA4245?logo=reactrouter&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-nginx-2496ED?logo=docker&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-CI%2FCD-2088FF?logo=githubactions&logoColor=white)
![AWS EC2](https://img.shields.io/badge/AWS-EC2-FF9900?logo=amazonaws&logoColor=white)

- 순수 CSS (design token 기반, 차트 라이브러리 없이 SVG로 구현)

## 화면 구성

| 경로            | 설명                                                      |
| --------------- | --------------------------------------------------------- |
| `/login`        | 로그인                                                    |
| `/signup`       | 회원가입                                                  |
| `/transactions` | 거래 목록 (필터/페이징) + 거래 등록·수정·삭제             |
| `/statistics`   | 월별 통계 (총수입/총지출/잔액, 카테고리별 지출 도넛 차트) |
| `/categories`   | 카테고리 관리 (지출/수입별 CRUD)                          |
| `/profile`      | 내 정보 (프로필 조회, 비밀번호 변경, 회원탈퇴)            |

## 프로젝트 구조

```
src/
├── api/client.js       # API_BASE, apiFetch (토큰 자동 첨부 + 공통 에러 처리)
├── components/          # Nav, PieChart 등 공용 컴포넌트
├── pages/                # 화면 단위 컴포넌트 + pages.css
├── App.jsx               # 라우트 정의
└── main.jsx              # 진입점 (BrowserRouter)
```

## 로컬 실행

```bash
npm install
npm run dev
```

기본적으로 `http://localhost:8080`(백엔드 로컬 서버)로 API를 호출합니다. 다른 주소를 쓰려면 `VITE_API_BASE` 환경변수로 덮어쓸 수 있습니다.

```bash
npm run build     # 프로덕션 빌드 (.env.production의 VITE_API_BASE 사용)
npm run lint      # ESLint
npm run preview   # 빌드 결과 미리보기
```

## 환경 변수

| 변수            | 설명                | 기본값                  |
| --------------- | ------------------- | ----------------------- |
| `VITE_API_BASE` | 백엔드 API base URL | `http://localhost:8080` |

`.env.production`에 배포용 값이 커밋되어 있습니다 (비밀값이 아닌 공개 API 주소라 `.gitignore` 예외 처리됨).

## Docker

```bash
docker build -t moneylog-frontend .
docker run --rm -p 80:80 moneylog-frontend
```

`nginx`로 빌드 결과물을 정적 서빙하며, React Router의 클라이언트 사이드 라우팅을 위해 모든 경로를 `index.html`로 폴백합니다.

## CI/CD

- `main` 브랜치에 push → **CI** (`.github/workflows/ci.yml`): lint + 빌드 검증
- CI 성공 시 → **CD** (`.github/workflows/deploy.yml`): Docker 이미지 빌드 후 GHCR push → EC2에 SSH 접속해 `docker compose pull/up`으로 재배포 (백엔드와 같은 EC2 인스턴스, 같은 `docker-compose.yml`을 공유)
