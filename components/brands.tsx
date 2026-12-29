import { CARD } from '@/data/card'
import { BRANDS, SERVICES, type Link } from '@/data/brands'
import { SHOP, type Item } from '@/lib/shop'
import { asset } from '@/lib/site'
import { BrandBlock, BrandVideo, Pack, Price, Row } from './shop-ui'

const Head = ({ b, square }: { b: { logo: string; name: string; sub: string; desc: string }; square?: boolean }) => (
  <>
    <img className={square ? 'lg sq' : 'lg'} src={asset(b.logo)} alt={b.name} />
    <h3>{b.sub}</h3>
    <p className="ds">{b.desc}</p>
  </>
)

const Links = ({ links }: { links: Link[] }) => (
  <div className="go">
    {links.map((l) => (
      <a key={l.url} className="il" href={l.url} target="_blank" rel="noopener">
        <img src={asset(`/img/link/${l.icon}`)} alt="" />
        <span>{l.label} ↗</span>
      </a>
    ))}
  </div>
)

const Items = ({ items }: { items: Item[] }) =>
  items.map((o) => (
    <a key={o.url} className="it" href={o.url} target="_blank" rel="noopener" title={o.title}>
      <span className="ph1">
        <img src={o.img} alt={o.name} loading="lazy" />
        {o.hover && <img src={o.hover} alt="" loading="lazy" />}
      </span>
      <span className="nm">{o.name}</span>
      {o.note && <span className="nt1">{o.note}</span>}
      <span className="pr1">
        <Price o={o} />
        {o.ship && <small>{o.ship}</small>}
      </span>
    </a>
  ))

const JERKY = { name: '초피육포', note: '소고기 육포 · 마라맛 · 한 봉 20g', unit: '봉' }

export function Brands() {
  const { company, tabler, yozm, rental } = BRANDS
  return (
    <section className="ch bxs" id="brands">
      <div className="shop" id="shop">
        <div className="sh-h">
          <p className="eyb nv">03 — Brands</p>
          <h2>
            Our <em>Brands</em>
          </h2>
          <p>태경씨앤코와 직접 운영하는 브랜드입니다.</p>
        </div>

        <BrandBlock head={<Head b={company} />} links={<Links links={company.links} />} media={<BrandVideo file="tk-brand" name="태경씨앤코" />}>
          <Row className="gd" count={SERVICES.length}>
            {SERVICES.map((s) => (
              <div key={s.img} className="it">
                <span className="ph1">
                  <img src={asset(`/img/service/${s.img}.webp`)} alt={s.work} loading="lazy" />
                  {s.hover && <img src={asset(`/img/service/${s.img}-b.webp`)} alt="" loading="lazy" />}
                </span>
                <span className="nm">{s.name}</span>
                <span className="nt1">{s.what}</span>
                <span className="pr1">
                  <small>{s.work}</small>
                </span>
              </div>
            ))}
          </Row>
        </BrandBlock>

        <BrandBlock
          head={<Head b={tabler} />}
          links={<Links links={tabler.links} />}
          sellers={[
            { key: 'mall', label: '공식몰', count: SHOP.tablerMall.length, cards: SHOP.tablerMall.length, className: 'gd', items: <Items items={SHOP.tablerMall} /> },
            { key: 'store', label: '스마트스토어', count: SHOP.tablerStore.length, cards: SHOP.tablerStore.length, className: 'gd', items: <Items items={SHOP.tablerStore} /> },
          ]}
        />

        <BrandBlock
          head={<Head b={yozm} square />}
          links={<Links links={yozm.links} />}
          media={<BrandVideo file="yozm-hero" name="요즘곡간" />}
          sellers={[
            { key: 'mall', label: '공식몰', count: SHOP.yozmMall.length, cards: SHOP.yozmMall.length, className: 'gd g4', items: <Items items={SHOP.yozmMall} /> },
            {
              key: 'store',
              label: '스마트스토어',
              count: SHOP.jerky.length + SHOP.balhyo.length,
              cards: 2,
              className: 'pk',
              items: (
                <>
                  <Pack {...JERKY} rows={SHOP.jerky} />
                  <Pack name="토마토 발효청 스틱" note="한 박스 10포 · 250ml" unit="박스" rows={SHOP.balhyo} />
                </>
              ),
            },
            { key: 'coupang', label: '쿠팡', count: SHOP.coupang.length, cards: 1, className: 'pk one', items: <Pack {...JERKY} rows={SHOP.coupang} /> },
          ]}
        />

        <BrandBlock head={<Head b={rental} />} links={<Links links={rental.links} />}>
          <div className="rt1">
            <img src={asset('/img/rental-cover.webp')} alt="테블러 렌탈 현장" loading="lazy" />
          </div>
        </BrandBlock>

        <p className="sh-n">상품과 가격은 {SHOP.date} 각 판매처 화면 기준입니다.</p>
        <div className="tf">
          <b>
            {CARD.name} {CARD.role}
          </b>
          <span>{CARD.tagline}</span>
        </div>
      </div>
    </section>
  )
}
