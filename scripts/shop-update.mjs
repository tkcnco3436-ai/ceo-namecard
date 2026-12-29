// 판매처 화면에서 상품 이름 · 가격 · 사진을 다시 읽어 data/shop.json 과 public/img/shop 을 새로 만든다.
//   npm run shop            바로 바꾼다
//   npm run shop -- --dry   바꾸지 않고 달라진 것만 보여 준다
// ego-browser 가 깔린 맥에서만 돈다. 쿠팡은 자동으로 읽을 수 없어 data/brands.ts 의 COUPANG 을 손으로 고친다.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const DRY = process.argv.includes('--dry')
const STORE = 'https://smartstore.naver.com/'
const MALL = 'https://tabler-tabler.com/'
const JOBS = [
  ['mall', `${MALL}category/%EC%A0%84%EC%B2%B4/53/`],
  ['mall', `${MALL}product/list.html?cate_no=56`],
  ['store', `${STORE}tabler_tabler`],
  ['ymall', 'https://yozmgg.com/product/list.html?cate_no=43'],
  ['yozm', `${STORE}yozmgg/category/d01504d84ca941f886f658e64890631a?cp=1`],
  ['yozm', `${STORE}yozmgg/category/654b30568eeb464d8ad161fef7a4e99d?cp=1`],
]

// 브라우저 안에서 돈다 — 상품 칸마다 글자와 사진 주소를 읽는다
const readList = () => {
  const seen = new Set(), out = []
  for (const a of document.querySelectorAll('a[href*="/products/"],a[href*="/product/"]')) {
    const li = a.closest('li'), pics = [...a.querySelectorAll('img')]
    if (!pics.length || !li || seen.has(a.href) || !/\d원/.test(li.innerText)) continue
    seen.add(a.href)
    const lines = li.innerText.split('\n').map((x) => x.trim()).filter(Boolean)
    const prices = lines.filter((x) => /^[\d,]+원$/.test(x)).map((x) => +x.replace(/\D/g, ''))
    const at = lines.indexOf('배송비'), fee = at >= 0 ? +lines[at + 1].replace(/\D/g, '') : null
    const pct = lines.find((x) => /^\d+%$/.test(x))
    const cart = lines.indexOf('ADD TO CART')
    out.push({
      name: lines.find((x) => !/상품 상세보기|찜하기|^[\d,]+원$|^(베스트|NEW)$/.test(x)),
      note: cart >= 0 ? lines[1] : '',
      maker: cart >= 0 ? lines[cart - 1] : '',
      price: pct ? prices[1] : prices[0],
      was: pct ? prices[0] : 0,
      off: pct ? parseInt(pct) : 0,
      ship: at >= 0 ? fee : pct ? (prices[2] ?? null) : null,
      free: lines.includes('무료배송'),
      url: a.href,
      img: pics[0].src,
      img2: pics[1] && !pics[1].src.endsWith('img_product_big.gif') ? pics[1].src : '',
    })
  }
  return out
}

const script = `
const urls=${JSON.stringify(JOBS.map((j) => j[1]))}
const t=await createTaskSpace("명함 상품 새로 받기")
const pages=[t.page("p1")];for(let i=1;i<urls.length;i++)pages.push(await t.newPage())
const got=await Promise.all(urls.map(async(u,n)=>{const p=pages[n];await p.goto(u);await p.waitForTimeout(3500);for(let i=0;i<5;i++){await p.evaluate(()=>scrollBy(0,1400));await p.waitForTimeout(300)}return p.evaluate(${readList})}))
await t.finish({keep:[]})
console.log("<<<SHOP"+JSON.stringify(got)+"SHOP>>>")`
const run = spawnSync('ego-browser', ['nodejs'], { input: script, encoding: 'utf8', timeout: 90_000, maxBuffer: 1 << 26 })
const found = `${run.stdout}${run.stderr}`.match(/<<<SHOP(.*)SHOP>>>/s)
if (!found) throw new Error('판매처 화면을 읽지 못했어요\n' + (run.error ?? run.stderr))
const got = JSON.parse(found[1])

const out = { mall: [], store: [], ymall: [], yozm: [] }
const pics = []
JOBS.forEach(([key], i) =>
  got[i].forEach((o) => {
    const id = o.url.match(/products\/(\d+)|\/(\d+)\/category/)?.slice(1).find(Boolean)
    if (!id) throw new Error('상품 번호를 못 읽었어요: ' + o.url)
    for (const f of ['img', 'img2']) {
      if (!o[f]) continue
      const name = `${key}-${id}${f === 'img2' ? '-b' : ''}.webp`
      pics.push([o[f].replace(/\?type=.*/, '?type=f750_750'), name])
      o[f] = `/img/shop/${name}`
    }
    out[key].push(o)
  }),
)

const file = path.join(ROOT, 'data/shop.json')
const old = JSON.parse(await fs.readFile(file, 'utf8'))
for (const k of Object.keys(out)) {
  if (!out[k].length) throw new Error(`${k} 목록이 비어 있어 아무것도 바꾸지 않았어요`)
  console.log(k, out[k].length + '개', out[k].length < old[k].length ? '← 전보다 적어요. 화면을 확인하세요' : '')
  for (const o of out[k]) {
    const was = old[k].find((x) => x.url === o.url)
    if (!was) console.log('  새 상품', o.name, o.price)
    else if (was.price !== o.price || was.off !== o.off) console.log('  가격', o.name, was.price, '→', o.price)
  }
  for (const x of old[k]) if (!out[k].some((o) => o.url === x.url)) console.log('  사라짐', x.name)
}

if (DRY) console.log('--dry 라서 파일은 바꾸지 않았어요')
else {
  await Promise.all(
    pics.map(async ([src, name]) => {
      const r = await fetch(src)
      if (!r.ok) throw new Error(`${r.status} ${src}`)
      await sharp(Buffer.from(await r.arrayBuffer())).resize({ width: 720 }).webp({ quality: 84 }).toFile(path.join(ROOT, 'public/img/shop', name))
    }),
  )
  const d = new Date()
  out.date = `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`
  await fs.writeFile(file, JSON.stringify(out, null, 1) + '\n')
  console.log('data/shop.json 을 새로 썼어요 — npm run build 로 확인하세요')
}
