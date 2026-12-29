'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { PaneId } from '@/data/photos'
import { cx } from '@/lib/cx'
import { Intro } from './intro'

export type ChapterId = 'about' | 'note' | 'brands' | 'press' | 'contact'
/** open: 인트로가 화면을 덮음 · shut: 위로 걷히는 중 · gone: 치워짐 */
export type IntroState = 'open' | 'shut' | 'gone'
type View = { pane: PaneId; active: ChapterId; shopOn: boolean; shopEnd: boolean; photoTop: boolean }
type Shell = { intro: IntroState; enter: () => void; replay: () => void; pane: PaneId; active: ChapterId; toast: (msg: string) => void }

const Ctx = createContext<Shell | null>(null)
export const useShell = () => {
  const v = useContext(Ctx)
  if (!v) throw new Error('Shell 밖에서 쓸 수 없어요')
  return v
}

const WIDE = 1000 // 이 너비부터 반반 화면 — globals.css 의 1000px 과 같은 값
const PANE: Record<ChapterId, PaneId | null> = { about: 'about', note: 'note', brands: null, press: 'press', contact: 'press' }

export function Shell({ children }: { children: ReactNode }) {
  const [intro, setIntro] = useState<IntroState>('open')
  const [view, setView] = useState<View>({ pane: 'about', active: 'about', shopOn: false, shopEnd: false, photoTop: false })
  const [note, setNote] = useState({ msg: '', on: false })
  const introTimer = useRef(0)
  const toastTimer = useRef(0)

  const patch = useCallback((p: Partial<View>) => setView((v) => ((Object.keys(p) as (keyof View)[]).every((k) => v[k] === p[k]) ? v : { ...v, ...p })), [])

  const enter = useCallback(() => {
    setIntro((s) => (s === 'open' ? 'shut' : s))
    scrollTo(0, 0)
    clearTimeout(introTimer.current)
    introTimer.current = window.setTimeout(() => setIntro((s) => (s === 'shut' ? 'gone' : s)), 1100)
  }, [])

  const replay = useCallback(() => {
    clearTimeout(introTimer.current)
    scrollTo(0, 0)
    setIntro('shut') // 걷힌 모습으로 먼저 그린 뒤 내려오게 한다
    requestAnimationFrame(() => requestAnimationFrame(() => setIntro('open')))
  }, [])

  const toast = useCallback((msg: string) => {
    setNote({ msg, on: true })
    clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setNote((n) => ({ ...n, on: false })), 1900)
  }, [])

  // 처음 들어올 때 — ?enter 면 인트로를 건너뛰고, ?ch=press 처럼 적으면 그 장으로 간다
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const q = new URLSearchParams(location.search)
    const to = q.get('ch')
    if (q.has('enter') || to) setIntro('gone')
    scrollTo(0, (to && document.getElementById(to)?.offsetTop) || 0)
  }, [])

  // 스크롤 자리에 따라 왼쪽 사진 · 메뉴 밑줄 · 머리띠를 맞춘다
  useEffect(() => {
    const shop = document.getElementById('shop')
    const measure = () => {
      const wide = innerWidth >= WIDE
      const next: Partial<View> = { photoTop: !wide && scrollY < innerHeight * 0.85, shopOn: false, shopEnd: false }
      if (wide && shop) {
        const r = shop.getBoundingClientRect()
        const top = r.top <= 1 // 메뉴로 오면 소수점만큼 덜 내려가 있을 수 있다
        next.shopOn = top && r.bottom > 72
        next.shopEnd = r.bottom < innerHeight - 1
        // Brands 가 화면을 다 덮은 동안 뒤의 사진을 앞 장이나 뒷장 것으로 미리 바꿔 둔다
        if (top && r.bottom >= innerHeight) next.pane = -r.top < (r.height - innerHeight) / 2 ? 'note' : 'press'
      }
      patch(next)
    }
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          const active = e.target.id as ChapterId
          const pane = PANE[active]
          patch(pane ? { active, pane } : { active })
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    document.querySelectorAll('main > .ch').forEach((s) => io.observe(s))
    addEventListener('scroll', measure, { passive: true })
    addEventListener('resize', measure)
    measure()
    return () => {
      io.disconnect()
      removeEventListener('scroll', measure)
      removeEventListener('resize', measure)
    }
  }, [patch])

  const locked = intro === 'open'
  const { pane, active } = view
  const value = useMemo(() => ({ intro, enter, replay, pane, active, toast }), [intro, enter, replay, pane, active, toast])

  return (
    <Ctx value={value}>
      <div className={cx('app', locked && 'locked', view.shopOn && 'shopon', view.shopEnd && 'shopend', view.photoTop && 'mtop', pane === 'note' && 'npane')}>
        <Intro />
        <div inert={locked}>{children}</div>
        <div className={cx('toast', note.on && 'on')} role="status">
          {note.msg}
        </div>
      </div>
    </Ctx>
  )
}
