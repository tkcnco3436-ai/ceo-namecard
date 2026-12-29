// 브랜드 소개와 판매처. 상품과 가격은 shop.json(자동으로 받은 값), 쿠팡만 아래 COUPANG 에 직접 적는다.
export type Link = { label: string; url: string; icon: string }

export const BRANDS = {
  company: {
    logo: '/img/logo.svg',
    name: '태경씨앤코 주식회사',
    sub: '디자인 · 마케팅 · 행사전시',
    desc: '브랜드를 만들고, 현장에서 보여 주고, 판매 페이지까지 만듭니다. 기획부터 디자인, 제작, 설치와 운영까지 한 팀이 이어서 맡습니다.',
    links: [{ label: '홈페이지 가기', url: 'https://www.tkcnco.com', icon: 'tk.svg' }],
  },
  tabler: {
    logo: '/img/brand-tabler.svg',
    name: '테블러',
    sub: '테이블 일체형 아이스박스',
    desc: '아이스박스 본체에 접이식 테이블을 붙인 12L 테이블 일체형 아이스박스입니다. 외부 PP · 내부 ABS · PE 내장재 구조로 스티로폼을 쓰지 않습니다.',
    links: [
      { label: '공식몰 가기', url: 'https://tabler-tabler.com/', icon: 'tabler.svg' },
      { label: '스마트스토어 가기', url: 'https://smartstore.naver.com/tabler_tabler', icon: 'smartstore.webp' },
    ],
  },
  yozm: {
    logo: '/img/brand-yozm.svg',
    name: '요즘곡간',
    sub: '식품 브랜드',
    desc: '육포와 발효청을 파는 식품 브랜드입니다. 토마토 발효청은 토마토 과육 58.6%를 담은 액상차(25mL × 10포)입니다.',
    links: [
      { label: '공식몰 가기', url: 'https://yozmgg.com/', icon: 'yozm.svg' },
      { label: '스마트스토어 가기', url: 'https://smartstore.naver.com/yozmgg', icon: 'smartstore.webp' },
      { label: '쿠팡 가기', url: 'https://www.coupang.com/vp/products/9811937001', icon: 'coupang.webp' },
    ],
  },
  rental: {
    logo: '/img/brand-tabler-rental.svg',
    name: '테블러렌탈서비스',
    sub: '행사 렌탈 브랜드',
    desc: '행사장에는 늘 비어 있는 공간이 있습니다. 테블러렌탈서비스는 그 유휴공간을 사람이 앉아 머무는 자리로 바꿔 드립니다. 직접 만든 테이블 일체형 아이스박스 테블러를 중심으로 의자 · 돗자리 · 파라솔 · 연장 테이블까지 함께 구성합니다.',
    links: [{ label: '렌탈 사이트 가기', url: 'https://tablerrental.vercel.app/', icon: 'rental.svg' }],
  },
} satisfies Record<string, { logo: string; name: string; sub: string; desc: string; links: Link[] }>

// 태경씨앤코 서비스 — hover: 마우스를 올리면 보이는 둘째 사진이 있는지
export const SERVICES = [
  { img: 'plan', name: '브랜드 기획', what: '전략 · 네이밍 · 슬로건', work: '음매 리브랜딩', hover: false },
  { img: 'brand', name: '브랜딩', what: '로고 · 컬러 · 가이드라인', work: '음매 리브랜딩', hover: true },
  { img: 'pack', name: '패키지 디자인', what: '박스 · 스틱 · 파우치 · 병', work: '버니앤포니 패키지', hover: true },
  { img: 'page', name: '상세페이지', what: '스토리 기획 · 디자인 · 썸네일', work: 'Weeing 꿀매배', hover: false },
  { img: 'sns', name: 'SNS 콘텐츠', what: '피드 · 카드뉴스 · 숏폼', work: '요즘곡간 인스타그램', hover: true },
  { img: 'film', name: '연출컷 · 홍보영상', what: '컨셉 사진 · 영상 · AI 상업사진', work: '테블러 컨셉 사진', hover: true },
  { img: 'event', name: '행사 기획', what: '존 콘셉트 · 동선 · 체험', work: '제23회 부산국제음식박람회', hover: true },
  { img: 'booth', name: '부스 · 공간 디자인', what: '무대 · 부스 · 포토월 · 게이트', work: '제23회 부산국제음식박람회', hover: true },
  { img: 'run', name: '제작 · 설치 · 운영', what: '홍보물 제작부터 현장 운영까지', work: '2026 부산브랜드페스타', hover: false },
]

// 쿠팡 초피육포 묶음 — 가격 · 배송비는 2026-12-27 쿠팡 화면에서 확인. ship 0 = 무료배송
export const COUPANG = [
  { qty: 1, price: 4000, was: 5000, off: 20, ship: 3000, item: 29384974927, vendor: 96296533346 },
  { qty: 3, price: 10900, was: 15000, off: 27, ship: 3000, item: 29384974929, vendor: 96296533348 },
  { qty: 5, price: 17400, was: 25000, off: 30, ship: 3000, item: 29384974930, vendor: 96296533347 },
  { qty: 10, price: 35900, was: 50000, off: 28, ship: 0, item: 29384974925, vendor: 96296533345 },
  { qty: 15, price: 50900, was: 75000, off: 32, ship: 0, item: 29384974928, vendor: 96296533349 },
]
