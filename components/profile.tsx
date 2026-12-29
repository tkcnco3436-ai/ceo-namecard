import type { ReactNode } from 'react'
import { CARD } from '@/data/card'

/** About 사진 아래쪽에 얹는 이름과 연락처. pager 는 사진 넘기기 단추 */
export function Profile({ pager }: { pager?: ReactNode }) {
  return (
    <div className="pf">
      <div className="pf-h">
        <div>
          <p className="pf-n">
            {CARD.name} <span lang="en">{CARD.nameEn}</span>
          </p>
          <p className="pf-r">
            {CARD.role} · {CARD.company}
          </p>
        </div>
        {pager}
      </div>
      <dl>
        {CARD.phone && (
          <div>
            <dt>전화</dt>
            <dd>
              <a href={`tel:${CARD.phone}`}>{CARD.phone}</a>
            </dd>
          </div>
        )}
        <div>
          <dt>메일</dt>
          <dd>
            <a href={`mailto:${CARD.email}`}>{CARD.email}</a>
          </dd>
        </div>
        <div>
          <dt>홈페이지</dt>
          <dd>
            <a href={CARD.web} target="_blank" rel="noopener">
              {CARD.web.replace('https://', '')}
            </a>
          </dd>
        </div>
        <div>
          <dt>주소</dt>
          <dd>
            {CARD.addr1} <span>{CARD.addr2}</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}
