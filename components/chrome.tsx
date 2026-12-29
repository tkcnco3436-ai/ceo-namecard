'use client'

import type { ReactNode } from 'react'
import { CARD, kakaoMap } from '@/data/card'
import { cx } from '@/lib/cx'
import { SITE, asset } from '@/lib/site'
import { useShell, type ChapterId } from './shell'

const NAV: [ChapterId, string][] = [['about', 'About'], ['note', 'Note'], ['brands', 'Brands'], ['press', 'Press'], ['contact', 'Contact']]

const Icon = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {children}
  </svg>
)

/** 연락처 파일(vCard) 내려받기 */
export function SaveContact({ children }: { children: ReactNode }) {
  const { toast } = useShell()
  return (
    <a href={asset('/contact.vcf')} download={`${CARD.name}.vcf`} onClick={() => toast('연락처 파일을 내려받았습니다')}>
      {children}
    </a>
  )
}

/** 휴대폰은 공유 창을 열고, 공유 기능이 없는 브라우저는 주소를 복사한다 */
export function ShareButton({ className, label, children }: { className?: string; label?: string; children: ReactNode }) {
  const { toast } = useShell()
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${CARD.name} ${CARD.role} · ${CARD.company}`, text: `${CARD.name} ${CARD.role} 명함`, url: SITE })
        return
      } catch (e) {
        if ((e as DOMException).name === 'AbortError') return // 사용자가 공유 창을 닫음
      }
    }
    try {
      await navigator.clipboard.writeText(SITE)
      toast('명함 주소를 복사했습니다')
    } catch {
      toast('공유하지 못했습니다')
    }
  }
  return (
    <button type="button" className={className} aria-label={label} title={label} onClick={share}>
      {children}
    </button>
  )
}

export function Header() {
  const { active } = useShell()
  return (
    <>
      <div className="mark">
        <img src={asset('/img/logo.svg')} alt="taekyoung" />
      </div>
      <header className="top">
        <a className="mlogo" href="#about">
          <img src={asset('/img/logo.svg')} alt="taekyoung" />
        </a>
        <nav className="nv" aria-label="장">
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={cx(active === id && 'on')} aria-current={active === id ? 'true' : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </header>
      <ShareButton className="shr" label="공유하기">
        <Icon>
          <path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 12v8h14v-8" />
        </Icon>
      </ShareButton>
    </>
  )
}

export function TabBar() {
  const { replay } = useShell()
  return (
    <nav className="tabbar" aria-label="연락">
      {CARD.phone && (
        <a href={`tel:${CARD.phone}`}>
          <Icon>
            <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
          </Icon>
          전화
        </a>
      )}
      <a href={`mailto:${CARD.email}`}>
        <Icon>
          <rect x="3" y="5" width="18" height="14" rx="1" />
          <path d="M3 7l9 6 9-6" />
        </Icon>
        메일
      </a>
      <SaveContact>
        <Icon>
          <circle cx="10" cy="8" r="4" />
          <path d="M2.5 20c.8-4 3.5-6 7.5-6M18 13v7M14.5 16.5h7" />
        </Icon>
        연락처 저장
      </SaveContact>
      <a href={kakaoMap} target="_blank" rel="noopener">
        <Icon>
          <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </Icon>
        지도
      </a>
      <button type="button" onClick={replay} aria-label="대표영상 다시 보기">
        <Icon>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M10.5 9.6v4.8l4-2.4z" fill="currentColor" />
        </Icon>
        대표영상
      </button>
    </nav>
  )
}
