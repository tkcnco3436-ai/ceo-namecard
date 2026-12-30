export type Photo = { name: string; alt: string; pos: string }

export const PHOTOS = {
  about: [
    { name: 'L09c', alt: '책상에 앉아 있는 김태경 대표', pos: '50% 55%' },
    { name: 'L13c', alt: '의자에 손을 얹고 선 김태경 대표', pos: '50% 30%' },
    { name: 'L12c', alt: '월넛 벽 앞의 김태경 대표', pos: '50% 22%' },
  ],
  note: [{ name: 'L14c', alt: '물가에서 책을 읽는 김태경 대표', pos: '50% 35%' }],
  press: [{ name: 'L13c', alt: '의자에 손을 얹고 선 김태경 대표', pos: '50% 30%' }],
} satisfies Record<string, Photo[]>

export type PaneId = keyof typeof PHOTOS
