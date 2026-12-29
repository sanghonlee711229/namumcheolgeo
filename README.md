# 나눔철거 리뉴얼 웹사이트 (국문 집중형)

상가 철거 · 원상복구 · 업종별 인테리어 · 희망리턴패키지 지원금 안내를 담은 정적 웹사이트입니다.
순수 HTML/CSS/JS로만 만들어져 GitHub Pages 등 어디에나 폴더째 올리면 그대로 동작합니다.

- **라이브 사이트**: https://nanumcheolgeo.co.kr/ (GitHub Pages 커스텀 도메인 연결 완료, 2026-12-26)
- 저장소: https://github.com/sanghonlee711229/namumcheolgeo (`main`·`gh-pages` 두 브랜치 동일 내용, Pages는 `gh-pages` 루트에서 빌드). 저장소 이름이 `namumcheolgeo`(오타)로 생성되어 그대로 사용하며, 도메인은 저장소 이름과 무관하게 `nanumcheolgeo.co.kr`로 서비스됩니다. GitHub Pages 기본 주소(`https://sanghonlee711229.github.io/namumcheolgeo/`)는 커스텀 도메인으로 리디렉트됩니다.
- `CNAME`(nanumcheolgeo.co.kr) 추가 완료. DNS는 가비아에서 A 4개(`185.199.108~111.153`) + `www` CNAME(`sanghonlee711229.github.io`)로 연결되어 있습니다.

## 폴더 구성

| 경로 | 설명 |
| --- | --- |
| `index.html` | 메인 원페이지 (히어로 · 서비스 3종 · 4단계 프로세스 · 지원금 · 게시판 미리보기 · 블로그 · FAQ 8문항 · 상담·견적) |
| `demolition.html` | 상가 철거 · 원상복구 상세 페이지 |
| `subsidy.html` | 희망리턴패키지 점포철거비 지원금(최대 600만 원) 상세 페이지 |
| `interior.html` | 업종별 인테리어 · 철거+인테리어 패키지 상세 페이지 |
| `board.html` | 관리자 시공 사례 · 공지 게시판 (카테고리 필터 · 카드/리스트 보기 · 상세 모달) |
| `data/posts.json` | 게시판 글 데이터 (시공 사례 3건 + 공지 2건 + 지원금 소식 2건) |
| `assets/styles.css` | 공통 스타일 (네이비 · 골드 브랜드, 모바일 햄버거 메뉴, 시공 전/후 비교 카드 포함) |
| `assets/app.js` | 메뉴 토글, 게시판 렌더링·필터·모달(전/후 비교 포함), 상담 폼 Formspree 전송 |
| `assets/images/case-*-before.jpg`, `case-*-after.jpg` | 실제 시공 전 / 후 사진 6장 (기존 nanumcheolgeo.co.kr 사진 회수) |
| `assets/images/*.svg` | 공지·지원금 게시글용 플레이스홀더 이미지 |
| `assets/og-image.png` | OpenGraph · Twitter 대표 이미지 (1200×630, 확정 로고 반영) |
| `assets/logo.svg`, `assets/logo-mark.svg`, `assets/logo-mark-light.svg`, `assets/favicon.svg` | 확정 로고(심플 B · ㄱ·ㄴ 공간 프레임, 2026-12-29) — 가로 조합 로고 · 심볼(컬러/다크배경용) · 파비콘 |
| `sitemap.xml`, `robots.txt` | 검색엔진 등록용 (`https://nanumcheolgeo.co.kr` 기준 URL) |
| `.nojekyll` | GitHub Pages에서 Jekyll 처리 없이 그대로 배포 |

### 시공 사례 사진 (기존 사이트에서 회수)

기존 https://nanumcheolgeo.co.kr/ 의 시공 사례 카드에서 내려받아 웹용으로 최적화(긴 변 1400px 이내, JPEG 품질 82, EXIF 회전 보정)했습니다.

| 사례 | 시공 전 | 시공 후 (대표) |
| --- | --- | --- |
| 명동 사무실 50평 | `case-myeongdong-before.jpg` (235×419, 콜라주) | `case-myeongdong-after.jpg` (233×391, 콜라주) |
| 파주 카페 20평 | `case-paju-cafe-before.jpg` (1400×1050) | `case-paju-cafe-after.jpg` (1400×1050) |
| 홍대 식당 14평 | `case-hongdae-restaurant-before.jpg` (1050×1400) | `case-hongdae-restaurant-after.jpg` (1050×1400) |

> 명동 사례 사진은 기존 사이트에 올라와 있던 콜라주 이미지 자체가 235×419 / 233×391px로 작아서 더 큰 원본은 없습니다.

### 전/후 비교 표시 방식

- `data/posts.json`의 시공 사례 글에 `"imageBefore"`(시공 전)와 `"image"`(대표 = 시공 후)를 함께 넣으면
  카드 썸네일이 `시공 전 | 시공 후` 분할 비교로 렌더링됩니다.
- 상세 모달은 상단 대표 이미지(시공 후) + 그 아래 `시공 전 / 시공 후` 2장 비교를 함께 보여줍니다.
- `imageBefore`가 없는 글(공지·지원금 소식)은 기존처럼 단일 이미지로 표시됩니다.

## 새 시공 사례·공지 올리기

1. `data/posts.json`의 `posts` 배열 맨 위에 새 항목을 추가합니다. (`order`가 작을수록 먼저 표시)
2. `category`는 `시공사례` · `공지` · `지원금 소식` 중 하나를 씁니다.
3. 메인 페이지 미리보기는 `posts.json`을 읽어 빌드할 때 생성되므로, 메인에도 바로 반영하려면
   게시판 미리보기 카드 4개를 같은 내용으로 바꿔 주거나 빌드 스크립트를 다시 실행합니다.
   (`board.html`은 `data/posts.json`을 실시간으로 읽고, `file://`로 열 때를 대비해 같은 내용이 내장 폴백으로도 들어 있습니다.)
4. 실제 시공 전/후 사진은 `assets/images/`에 넣고 `"imageBefore": "assets/images/파일명-before.jpg"`,
   `"image": "assets/images/파일명-after.jpg"`로 지정하면 비교 카드로 표시됩니다.

## 연동·확정 시 교체할 자리

- **이메일**: 아직 미정입니다. 푸터 연락처와 메인 상담 섹션에 주석 처리된 한 줄(`<!-- <li>...mailto:이메일주소...</li> -->`)을 풀고 주소만 교체하면 됩니다. (기존 타 업체 이메일 주소는 사용하지 않음)
- **사업자 정보**: 푸터 하단에 반영 완료 — 상호 나눔철거 · 대표 정세완 · 업태 건설업 · 종목 철거, 인테리어 · 사업자등록번호 843-36-00842 · 주소 서울시 중구 동호로11마길 312 202호(신당동) · `© 2026 나눔철거`.
- **상담 폼(Formspree)**: `index.html`의 `<form id="consultForm" action="https://formspree.io/f/mdezyazl" method="POST">`로 연동 완료.
  `assets/app.js`가 `fetch` + `Accept: application/json`으로 AJAX 전송하며, 성공 시 "접수 완료! 빠르게 연락드리겠습니다" 카드를,
  실패 시 전화 `010-2368-6857`·문자 폴백 안내를 표시합니다. 스크립트가 없는 환경에서는 기본 POST로 전송됩니다.
  (스팸 방지용 `_gotcha` 허니팟 필드 포함)
- **티스토리 블로그**: 메인 `#blog` 섹션의 가이드 카드 3개와 `블로그 전체 글 보기` 버튼을 블로그 주소·최신 글로 교체합니다.
- **도메인(nanumcheolgeo.co.kr) 연결 — 완료 (2026-12-26)**:
  1. 저장소에 `CNAME` 파일(`nanumcheolgeo.co.kr`)을 추가하고 DNS를 GitHub Pages로 연결했습니다.
  2. 5개 HTML의 canonical·og:url·og:image·twitter:image·JSON-LD, `sitemap.xml`, `robots.txt`의 주소를 `https://nanumcheolgeo.co.kr`로 일괄 치환했습니다.
  3. `main`·`gh-pages`에 반영했고 GitHub Pages `cname`이 `nanumcheolgeo.co.kr`로 잡힙니다.

## 검색엔진 등록 (배포 후 할 일)

- 구글 서치 콘솔 · 네이버 서치어드바이저 HTML 인증 태그를 `<head>`에 추가합니다.
- `sitemap.xml`을 제출합니다.
