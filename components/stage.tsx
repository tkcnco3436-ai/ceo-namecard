'use client'

import { useState } from 'react'
import type { PaneId, Photo } from '@/data/photos'
import { cx } from '@/lib/cx'
import { asset } from '@/lib/site'
import { Profile } from './profile'
import { useShell } from './shell'

const src = (p: Photo, w: number) => asset(`/img/look/${p.name}-${w}.webp`)

/** 큰 사진 한 판. PC 는 왼쪽에 고정해 장마다 바꾸고(inline 없음), 휴대폰은 장마다 글 위에 놓는다(inline) */
export function Stage({ id, photos, inline, eager }: { id: PaneId; photos: Photo[]; inline?: boolean; eager?: boolean }) {
  const { pane } = useShell()
  const [k, setK] = useState(0)
  const on = inline || pane === id
  const move = (d: number) => setK((v) => (v + d + photos.length) % photos.length)
  const pager = photos.length > 1 && (
    <div className="cnt" role="group" aria-label="사진 넘기기">
      <button type="button" onClick={() => move(-1)} aria-label="이전 사진">
        ‹
      </button>
      <span>
        <b>{k + 1}</b> / {photos.length}
      </span>
      <button type="button" onClick={() => move(1)} aria-label="다음 사진">
        ›
      </button>
    </div>
  )
  return (
    <div className={cx('stage', inline && 'ms', on && 'on')} inert={!on}>
      <div className="big">
        {photos.map((p, i) => (
          <img
            key={p.name}
            className={cx(i === k && 'on')}
            src={src(p, 1200)}
            srcSet={[600, 1200, 1800].map((w) => `${src(p, w)} ${w}w`).join(', ')}
            sizes="(min-width:1000px) 50vw, 100vw"
            style={{ objectPosition: p.pos }}
            alt={i === k ? p.alt : ''}
            loading={eager && i === 0 ? 'eager' : 'lazy'}
          />
        ))}
      </div>
      {id === 'about' ? <Profile pager={pager} /> : pager}
    </div>
  )
}
