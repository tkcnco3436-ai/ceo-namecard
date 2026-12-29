# ceo-namecard

태경씨앤코 김태경 대표의 웹 명함. Next.js 16 · React 19 · TypeScript, 모든 화면은 정적으로 만들어진다.

## 켜기

```bash
npm install
npm run dev        # http://localhost:3450/ceokim
npm run build && npm start
```

주소 뒤에 `?enter` 를 붙이면 인트로를 건너뛰고, `?ch=press` 처럼 적으면 그 장으로 바로 간다.

## 고치는 곳

| 무엇 | 파일 |
|---|---|
| 이름 · 연락처 · 소개 · 인사말 · 기사 | `data/card.ts` (`phone` 을 채우면 전화 칸이 나타난다) |
| 브랜드 소개 · 판매처 링크 · 서비스 · 쿠팡 가격 | `data/brands.ts` |
| 공식몰 · 스마트스토어 상품과 가격 | `data/shop.json` — `npm run shop` 이 다시 받는다 (`-- --dry` 는 비교만) |
| 대표 사진 | `data/photos.ts` + `public/img/look/` (600 · 1200 · 1800px WebP) |
| 색 · 글꼴 · 움직임 | `app/globals.css` 맨 위 토큰 |

## 구조

- `app/page.tsx` 장 다섯 개(About · Note · Brands · Press · Contact)
- `app/contact.vcf` 연락처 저장 파일(vCard)
- `components/shell.tsx` 스크롤 자리에 따라 바뀌는 상태 · `intro.tsx` 첫 영상 · `stage.tsx` 큰 사진 · `brands.tsx` + `shop-ui.tsx` 상품

## 확인

```bash
npm run typecheck
npm run build && npm test   # Playwright — 인트로 · 메뉴 · 상품 · 연락처 · 공유 · 휴대폰
```

## 배포

`main` 에 올리면 Vercel 이 배포한다. 따로 넣을 비밀 값은 없다.

사람이 보는 주소는 <https://www.tkcnco.com/ceokim> 이다. 회사 홈페이지의 `next.config.ts` 가 `/ceokim` 요청을 이 앱으로 넘긴다(rewrites). 주소를 바꾸려면 `lib/site.ts` 와 홈페이지 설정을 함께 고친다.

글꼴 Pretendard · Instrument Serif · Bodoni Moda 는 모두 SIL OFL 1.1. 사진 · 영상 · 로고는 태경씨앤코의 것으로, 허락 없이 쓸 수 없다.
