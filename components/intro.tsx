'use client'

import { useEffect, useRef } from 'react'
import { cx } from '@/lib/cx'
import { asset } from '@/lib/site'
import { useShell } from './shell'

// 시간표: 영상 첫 장면 위에서 인사 글자 3막(각 2.2초)을 보여 준 뒤 영상이 흐른다.
// 저절로 재생되고, 스크롤 · 터치 · 방향키를 쓰면 멈춰서 손으로 넘기는 방식으로 바뀐다. 끝까지 가면 본문이 열린다.
const BEAT = 2.2
const BEATS: [string, string[]][] = [
  ['Hi', ['there,']],
  ["I'm", ['Kim', 'Tae Kyoung']],
  ['CEO of', ['TaeKyoung', 'C&Co']],
]
const HOLD = BEAT * BEATS.length
const WHEEL = 0.0042
const PLAY = 'M7 4.5v15l12-7.5z'
const PAUSE = 'M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z'
const SRC = asset('/video/tk-intro-v3.mp4')

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))
const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t))

export function Intro() {
  const { intro, enter } = useShell()
  const root = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const left = useRef<HTMLSpanElement>(null)
  const right = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLElement>(null)
  const hint = useRef<HTMLDivElement>(null)
  const play = useRef<HTMLButtonElement>(null)
  const seek = useRef<HTMLDivElement>(null)
  const live = useRef(true)
  const reset = useRef<() => void>(() => {})

  // 다시 열리면(대표영상) 처음부터
  const seen = useRef(false)
  useEffect(() => {
    live.current = intro === 'open'
    if (intro !== 'open') seen.current = true
    if (intro === 'shut' || (intro === 'open' && seen.current)) reset.current()
  }, [intro])

  // 프레임마다 바뀌는 값이라 React 상태로 두지 않고 화면에 바로 쓴다
  useEffect(() => {
    const el = root.current!, iv = video.current!, tl = left.current!, tr = right.current!
    const pbtn = play.current!, icon = pbtn.querySelector('path')!, track = seek.current!
    const off = new AbortController()
    const on = { signal: off.signal }
    let dur = 19.29, end = dur + HOLD
    let target = 0, cur = 0, over = 0, raf = 0, lastT = -1, beat = -1
    let auto = false, autoRaf = 0, autoLast = 0, touched = false, blobUrl = '', closing = 0

    iv.muted = true
    const jump = (t: number) => {
      try { iv.currentTime = t } catch { /* 아직 받는 중이면 다음 프레임에 맞춘다 */ }
    }

    const paint = (noSeek = false) => {
      const v = Math.min(cur <= HOLD ? 0 : cur - HOLD, dur - 0.05)
      if (noSeek) lastT = v
      else if (Math.abs(v - lastT) >= 1 / 48) { jump(v); lastT = v }
      const inText = cur < HOLD
      const n = Math.min(BEATS.length - 1, Math.floor(cur / BEAT))
      const q = inText ? (cur - n * BEAT) / BEAT : 0
      if (n !== beat) {
        beat = n
        tl.textContent = BEATS[n][0]
        tr.replaceChildren(...BEATS[n][1].map((t) => Object.assign(document.createElement('b'), { textContent: t })))
      }
      // 왼쪽이 먼저 그려지고 오른쪽이 조금 뒤에 따라온 뒤 함께 흩어진다
      const side = (s: HTMLElement, delay: number) => {
        const i = ease((q - delay) / 0.2), o = ease((q - 0.8 - delay * 0.4) / 0.2), a = inText ? i * (1 - o) : 0
        s.style.setProperty('--a', String(a))
        s.style.setProperty('--in', String(inText ? 1 - i : 1))
        s.style.setProperty('--out', String(inText ? o : 0))
        return a
      }
      const aL = side(tl, 0), aR = side(tr, 0.14)
      el.style.setProperty('--dim', String(Math.max(aL, aR)))
      el.style.setProperty('--h', String(Math.max(0, 1 - cur / 1.2)))
      bar.current!.style.transform = `scaleX(${Math.min(1, cur / end)})`
    }

    const tick = () => {
      cur += (target - cur) * 0.14
      if (Math.abs(target - cur) < 0.004) cur = target
      paint()
      raf = cur !== target ? requestAnimationFrame(tick) : 0
    }
    const halt = () => { cancelAnimationFrame(raf); raf = 0 }

    const setBtn = (playing: boolean) => {
      pbtn.setAttribute('aria-label', playing ? '영상 멈춤' : '영상 재생')
      icon.setAttribute('d', playing ? PAUSE : PLAY)
    }
    const stopAuto = () => {
      if (!auto) return
      auto = false
      cancelAnimationFrame(autoRaf)
      iv.pause()
      target = cur
      lastT = -1
      setBtn(false)
    }
    const startAuto = () => {
      if (!live.current || auto) return
      if (cur >= end - 0.05) { target = cur = 0; lastT = -1; jump(0) }
      halt()
      auto = true
      over = 0
      hint.current!.classList.add('off')
      autoLast = performance.now()
      setBtn(true)
      autoRaf = requestAnimationFrame(step)
    }
    const step = (now: number) => {
      if (!auto) return
      const dt = clamp((now - autoLast) / 1000, 0, 0.1) // 첫 프레임 시각은 시작 시각보다 이를 수 있다
      autoLast = now
      if (cur < HOLD) {
        if (!iv.paused) iv.pause()
        if (lastT !== 0) { jump(0); lastT = 0 }
        cur += dt
      } else {
        if (iv.paused) {
          jump(Math.max(0, cur - HOLD))
          iv.play().catch((e: DOMException) => {
            if (e.name === 'NotAllowedError') stopAuto() // 절전 모드처럼 재생이 막힌 기기 — 손으로 넘기게 둔다
            else if (e.name === 'NotSupportedError' && live.current) { stopAuto(); enter() } // 영상을 못 읽으면 본문으로
          })
        }
        cur = iv.currentTime + HOLD
        if (iv.ended || cur >= end - 0.06) {
          cur = target = end
          paint(true)
          stopAuto()
          closing = window.setTimeout(enter, 700)
          return
        }
      }
      target = cur
      paint(true)
      autoRaf = requestAnimationFrame(step)
    }

    const push = (d: number) => {
      if (!live.current) return
      touched = true
      stopAuto()
      if (d > 0) hint.current!.classList.add('off')
      const n = target + d
      if (n > end) { over += n - end; target = end; if (over > 1.1) enter() } else { over = 0; target = Math.max(0, n) }
      if (!raf) raf = requestAnimationFrame(tick)
    }

    reset.current = () => {
      touched = true // 다시 볼 때는 재생 단추를 기다린다
      stopAuto()
      halt()
      clearTimeout(closing)
      if (!live.current) return
      target = cur = over = 0
      lastT = -1
      paint()
      hint.current!.classList.remove('off')
    }

    iv.addEventListener('loadedmetadata', () => { if (iv.duration) { dur = iv.duration; end = dur + HOLD } }, on)
    iv.addEventListener('loadeddata', () => { if (!auto) { lastT = -1; paint() } }, on)
    // 앞뒤로 매끄럽게 넘기도록 영상을 통째로 받아 둔다. 글자가 끝나기 전에 다 받았을 때만 바꿔 끼운다
    fetch(SRC, on)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => { if (cur < HOLD) iv.src = blobUrl = URL.createObjectURL(b) })
      .catch(() => { /* 못 받으면 원래 주소로 재생한다 */ })

    addEventListener('wheel', (e) => { if (live.current) { e.preventDefault(); push(e.deltaY * (e.deltaMode === 1 ? 40 : 1) * WHEEL) } }, { ...on, passive: false })
    let y0: number | null = null
    addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY }, { ...on, passive: true })
    addEventListener('touchmove', (e) => {
      if (!live.current || y0 == null) return
      e.preventDefault()
      const y = e.touches[0].clientY
      push((y0 - y) * 0.012)
      y0 = y
    }, { ...on, passive: false })
    addEventListener('keydown', (e) => {
      if (!live.current) return
      const onButton = e.target instanceof Element && e.target.closest('button')
      if (onButton && (e.key === ' ' || e.key === 'Enter')) return // 단추에 초점이 있으면 그 단추를 누른 것
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); push(1) }
      else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); push(-1) }
      else if (e.key === 'Enter' || e.key === 'Escape') { stopAuto(); enter() }
    }, on)
    pbtn.addEventListener('click', () => { touched = true; if (auto) stopAuto(); else startAuto() }, on)
    // 진행선을 누르면 그 장면으로 — 재생 중이었으면 이어서 재생
    track.addEventListener('click', (e) => {
      if (!live.current) return
      touched = true
      const b = track.getBoundingClientRect(), was = auto
      stopAuto()
      halt()
      over = 0
      cur = target = end * clamp((e.clientX - b.left) / b.width, 0, 0.97)
      lastT = -1
      hint.current!.classList.add('off')
      paint()
      if (was) startAuto()
    }, on)

    paint()
    const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches
    const first = window.setTimeout(() => { if (!touched && !reduce) startAuto() }, 700)

    return () => {
      off.abort()
      clearTimeout(first)
      clearTimeout(closing)
      halt()
      cancelAnimationFrame(autoRaf)
      iv.pause()
      if (blobUrl) { URL.revokeObjectURL(blobUrl); iv.src = SRC }
    }
  }, [enter])

  return (
    <section ref={root} className={cx('intro', intro !== 'open' && 'shrink', intro === 'gone' && 'gone')} aria-label="대표 소개 영상">
      <video ref={video} muted playsInline preload="metadata" poster={asset('/video/tk-intro-v3-poster.webp')} src={SRC} />
      <div className="dim" />
      <div className="ty" aria-hidden="true">
        <span className="l" ref={left} />
        <span className="r" ref={right} />
      </div>
      <div className="meta">
        <img src={asset('/img/logo.svg')} alt="taekyoung" />
        <span>Brand Film · 2026</span>
      </div>
      <div className="tx">
        <h1>
          Nice to meet you.
          <small>만나서 반갑습니다. 태경씨앤코 대표 김태경입니다.</small>
        </h1>
        <div className="act">
          <button className="play" type="button" ref={play} aria-label="영상 재생">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={PLAY} />
            </svg>
          </button>
          <div className="seek" ref={seek} aria-hidden="true">
            <span>
              <i ref={bar} />
            </span>
          </div>
          <button className="go-in" type="button" onClick={enter}>
            들어가기
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 12h18M14.5 5.5L21 12l-6.5 6.5" />
            </svg>
          </button>
        </div>
      </div>
      <div className="hint" ref={hint}>
        Scroll
      </div>
    </section>
  )
}
