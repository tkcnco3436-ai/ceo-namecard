import type { ReactNode } from 'react'
import { Brands } from '@/components/brands'
import { Header, SaveContact, ShareButton, TabBar } from '@/components/chrome'
import { ReadingText, Reveal } from '@/components/motion'
import { Qr } from '@/components/qr'
import { Shell } from '@/components/shell'
import { Stage } from '@/components/stage'
import { ABOUT, CARD, GREETING, PRESS, kakaoMap } from '@/data/card'
import { PHOTOS, type PaneId } from '@/data/photos'

function Chapter({ id, className, label, title, sub, headClass, aside, photos, children }: { id: string; className: string; label: string; title: ReactNode; sub: string; headClass?: string; aside?: ReactNode; photos?: PaneId; children: ReactNode }) {
  return (
    <section className={`ch ${className}`} id={id}>
      {photos && <Stage inline id={photos} photos={PHOTOS[photos]} eager={photos !== 'press'} />}
      <div className="tx">
        <div className={headClass}>
          <Reveal as="p" className="eyb nv">
            {label}
          </Reveal>
          <Reveal as="h2" delay={0.06}>
            {title}
          </Reveal>
          <Reveal as="p" className="kr" delay={0.12}>
            {sub}
          </Reveal>
        </div>
        {aside && (
          <Reveal className="sm" delay={0.1}>
            {aside}
          </Reveal>
        )}
        <Reveal delay={0.14}>{children}</Reveal>
      </div>
    </section>
  )
}

export default function Page() {
  return (
    <Shell>
      <Header />
      <aside className="pane" aria-label="대표 사진">
        {(Object.keys(PHOTOS) as PaneId[]).map((id) => (
          <Stage key={id} id={id} photos={PHOTOS[id]} eager={id !== 'press'} />
        ))}
      </aside>

      <main className="book">
        <Chapter
          id="about"
          className="ab"
          photos="about"
          label="01 — Founder & CEO"
          title={
            <>
              Ideas into <em>Products</em>,<br />
              Products into Brands
            </>
          }
          sub={`${CARD.name} ${CARD.role} · ${CARD.company}`}
        >
          <div className="me">
            <p className="ld">
              {ABOUT.lead[0]}
              <br />
              {ABOUT.lead[1]}
            </p>
            <p className="bd">{ABOUT.body}</p>
            <dl>
              {ABOUT.path.map(([year, what]) => (
                <div key={what}>
                  <dt>{year}</dt>
                  <dd>{what}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Chapter>

        <Chapter
          id="note"
          className="nt"
          photos="note"
          label="02 — A Note"
          title={
            <>
              A Note from
              <br />
              <em>Kim Tae Kyoung</em>
            </>
          }
          sub="대표 인사"
        >
          <ReadingText>
            {GREETING.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <p className="sg">
              {CARD.company} 대표 {CARD.name}
            </p>
          </ReadingText>
        </Chapter>

        <Brands />

        <Chapter
          id="press"
          className="ps"
          headClass="ps-h"
          photos="press"
          label="04 — Press"
          title={
            <>
              In the <em>Press</em>
            </>
          }
          sub="대표 기사"
        >
          <div className="prl">
            {PRESS.map((a) => (
              <a key={a.url} className="pr" href={a.url} target="_blank" rel="noopener">
                <span className="pm">
                  <strong>{a.outlet}</strong>
                  <span>{a.date}</span>
                </span>
                <b>{a.title}</b>
                <q>{a.quote}</q>
                <i>기사 읽기 ↗</i>
              </a>
            ))}
          </div>
        </Chapter>

        <Chapter
          id="contact"
          className="ct"
          label="05 — Contact"
          title={
            <>
              Let’s make it
              <br />
              <em>real</em>
            </>
          }
          sub="편하게 연락 주세요"
          aside={<Qr label="Scan to Save" />}
        >
          <div className="rows">
            {CARD.phone && (
              <a href={`tel:${CARD.phone}`}>
                <span className="k">휴대전화</span>
                {CARD.phone}
              </a>
            )}
            <a href={`mailto:${CARD.email}`}>
              <span className="k">이메일</span>
              {CARD.email}
            </a>
            <a href={CARD.web} target="_blank" rel="noopener">
              <span className="k">홈페이지</span>
              {CARD.web.replace(/^https?:\/\//, '')}
            </a>
            <div>
              <span className="k">주소</span>
              <span>
                {CARD.addr1}
                <br />
                {CARD.addr2}
              </span>
            </div>
          </div>
          <div className="lnks">
            <SaveContact>연락처 저장</SaveContact>
            <ShareButton>명함 공유</ShareButton>
            <a href={kakaoMap} target="_blank" rel="noopener">
              지도 ↗
            </a>
          </div>
        </Chapter>

        <footer className="foot nv">
          <span>{CARD.companyEn}</span>
          <span>CEO Profile · 2026</span>
        </footer>
      </main>

      <TabBar />
    </Shell>
  )
}
