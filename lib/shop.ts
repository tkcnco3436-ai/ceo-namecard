import data from '@/data/shop.json'
import { BRANDS, COUPANG } from '@/data/brands'
import { asset } from './site'

type Raw = (typeof data)['mall'][number] | (typeof data)['store'][number]
export type Offer = { price: number; was: number; off: number; ship: string }
export type Item = Offer & { url: string; title: string; name: string; note: string; img: string; hover: string }
export type PackRow = Offer & { qty: number; url: string; img: string }

export const won = (n: number) => n.toLocaleString('ko-KR') + '원'
const shipping = (ship: number | null, free: boolean) => (free ? '무료배송' : ship ? `배송비 ${won(ship)}` : '')
const shortName = (n: string) => (n.includes('연장 테이블') ? '연장 테이블' : n.replace(/ 피크닉.*아이스쿨러/, ''))

const toItem = (o: Raw): Item => ({
  url: o.url,
  title: o.name,
  name: shortName(o.name),
  // 다른 회사 제품이면 만든 곳을 함께 적는다
  note: o.note ? (o.maker && !o.maker.includes('곡간') ? `${o.maker} · ` : '') + o.note : '',
  img: asset(o.img),
  hover: o.img2 && asset(o.img2),
  price: o.price,
  was: o.was,
  off: o.off,
  ship: shipping(o.ship, o.free),
})
// 본체 먼저, 연장 테이블은 맨 뒤
const accessoryLast = (a: Item[]) => [...a].sort((x, y) => Number(x.title.includes('연장')) - Number(y.title.includes('연장')))

const packOf = (word: string): PackRow[] =>
  data.yozm
    .filter((o) => o.name.includes(word))
    .map((o) => ({ qty: Number(o.name.match(/(\d+)개$/)?.[1] ?? 1), url: o.url, img: asset(o.img), price: o.price, was: o.was, off: o.off, ship: shipping(o.ship, o.free) }))
    .sort((a, b) => a.qty - b.qty)

const jerky = packOf('육포')
const coupangUrl = BRANDS.yozm.links.find((l) => l.icon === 'coupang.webp')!.url

export const SHOP = {
  date: data.date,
  tablerMall: accessoryLast(data.mall.map(toItem)),
  tablerStore: accessoryLast(data.store.map(toItem)),
  yozmMall: data.ymall.map(toItem),
  jerky,
  balhyo: packOf('발효청'),
  coupang: COUPANG.map(
    (c): PackRow => ({
      qty: c.qty,
      url: `${coupangUrl}?itemId=${c.item}&vendorItemId=${c.vendor}`,
      img: (jerky.find((o) => o.qty === c.qty) ?? jerky.at(-1)!).img,
      price: c.price,
      was: c.was,
      off: c.off,
      ship: shipping(c.ship, c.ship === 0),
    }),
  ),
}
