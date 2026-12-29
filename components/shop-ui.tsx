'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Offer, PackRow } from '@/lib/shop'
import { cx } from '@/lib/cx'
import { asset } from '@/lib/site'

const won = (n: number) => n.toLocaleString('ko-KR') + '원'

export const Price = ({ o }: { o: Offer }) => (
  <>
    {o.off > 0 && <em>{o.off}%</em>}
    <b>{won(o.price)}</b>
    {o.was > 0 && <s>{won(o.was)}</s>}
  </>
)

/** 상품 줄. PC 는 격자, 휴대폰은 옆으로 밀어 보고 아래에 몇 번째인지 적는다 */
export function Row({ className, count, hidden = false, children }: { className: string; count: number; hidden?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(1)
  useEffect(() => {
    if (hidden && ref.current) ref.current.scrollLeft = 0
    if (hidden) setAt(1)
  }, [hidden])
  const onScroll = () => {
    const g = ref.current!
    const [a, b] = g.children as unknown as HTMLElement[]
    const step = b ? b.offsetLeft - a.offsetLeft : 1
    setAt(g.scrollLeft >= g.scrollWidth - g.clientWidth - 2 ? count : Math.min(count, Math.round(g.scrollLeft / step) + 1))
  }
  return (
    <>
      <div ref={ref} className={className} hidden={hidden} onScroll={onScroll}>
        {children}
      </div>
      <p className={cx('cn', count < 2 && 'solo')}>
        <b>{at}</b> / {count}
      </p>
    </>
  )
}

export type Seller = { key: string; label: string; count: number; className: string; cards: number; items: ReactNode }

/** 브랜드 한 칸 — 판매처가 둘 이상이면 눌러서 바꾼다 */
export function BrandBlock({ head, links, media, sellers = [], children }: { head: ReactNode; links: ReactNode; media?: ReactNode; sellers?: Seller[]; children?: ReactNode }) {
  const [now, setNow] = useState(sellers[0]?.key)
  return (
    <div className="sb">
      <div className="sb-t">
        {head}
        {sellers.length > 1 && (
          <div className="sw" role="group" aria-label="판매처">
            {sellers.map((s) => (
              <button key={s.key} type="button" aria-pressed={s.key === now} onClick={() => setNow(s.key)}>
                {s.label} {s.count}
              </button>
            ))}
          </div>
        )}
        {links}
      </div>
      <div>
        {media}
        {sellers.map((s) => (
          <Row key={s.key} className={s.className} count={s.cards} hidden={s.key !== now}>
            {s.items}
          </Row>
        ))}
        {children}
      </div>
    </div>
  )
}

/** 묶음 상품 — 묶음에 마우스를 올리면 그 묶음 사진으로 바뀐다 */
export function Pack({ name, note, unit, rows }: { name: string; note: string; unit: string; rows: PackRow[] }) {
  const base = rows[rows.length - 1].img
  const [img, setImg] = useState(base)
  return (
    <div data-pack>
      <span className="ph1">
        <img src={img} alt={name} loading="lazy" />
      </span>
      <p className="nm">{name}</p>
      <p className="nt">{note}</p>
      {rows.map((o) => (
        <a key={o.url} className="op" href={o.url} target="_blank" rel="noopener" onMouseEnter={() => setImg(o.img)} onFocus={() => setImg(o.img)} onMouseLeave={() => setImg(base)} onBlur={() => setImg(base)}>
          <span>
            {o.qty}
            {unit}
          </span>
          <span className="pr1">
            <Price o={o} />
          </span>
          <i>{o.ship}</i>
        </a>
      ))}
    </div>
  )
}

/** 브랜드 영상 — 가까이 오면 받기 시작하고, 보이는 동안만 소리 없이 재생한다 */
export function BrandVideo({ file, name }: { file: string; name: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [near, setNear] = useState(false)
  const [seen, setSeen] = useState(false)
  const [off, setOff] = useState(false)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const v = ref.current!
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) setOff(true)
    const a = new IntersectionObserver((e) => { if (e[0].isIntersecting) { setNear(true); a.disconnect() } }, { rootMargin: '900px 0px' })
    const b = new IntersectionObserver((e) => setSeen(e[0].isIntersecting), { threshold: 0.25 })
    a.observe(v)
    b.observe(v)
    return () => { a.disconnect(); b.disconnect() }
  }, [])
  useEffect(() => {
    const v = ref.current!
    v.muted = true
    if (near && seen && !off) v.play().catch(() => {})
    else v.pause()
  }, [near, seen, off])
  return (
    <div className="vd">
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload={near && !off ? 'auto' : 'none'}
        poster={asset(`/video/${file}-poster.webp`)}
        src={near ? asset(`/video/${file}.mp4`) : undefined}
        aria-label={`${name} 브랜드 영상`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button type="button" aria-label={playing ? '영상 멈춤' : '영상 재생'} onClick={() => setOff(playing)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={playing ? 'M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z' : 'M7 4.5v15l12-7.5z'} />
        </svg>
      </button>
    </div>
  )
}
