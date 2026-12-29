'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cx } from '@/lib/cx'

/** 화면에 들어오면 한 번 올라오며 나타난다 */
export function Reveal({ as: Tag = 'div', className, delay = 0, children }: { as?: 'div' | 'p' | 'h2'; className?: string; delay?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement & HTMLParagraphElement & HTMLHeadingElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.1 },
    )
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={cx(className, 'rv', seen && 'in')} style={delay ? ({ '--d': `${delay}s` } as CSSProperties) : undefined}>
      {children}
    </Tag>
  )
}

/** 읽는 자리(화면 높이의 62%)까지 위에서 아래로 글자가 진해진다 */
export function ReadingText({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    const fill = () => {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--p', `${Math.max(-40, Math.min(r.height + 40, innerHeight * 0.62 - r.top)).toFixed(1)}px`)
    }
    addEventListener('scroll', fill, { passive: true })
    addEventListener('resize', fill)
    fill()
    return () => {
      removeEventListener('scroll', fill)
      removeEventListener('resize', fill)
    }
  }, [])
  return (
    <div className="gt" ref={ref}>
      {children}
    </div>
  )
}
