import { expect, test, type Page } from '@playwright/test'

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }
const open = (p: Page, q = '?enter') => p.goto('/ceokim' + q)
const jump = (p: Page, sel: string) => p.evaluate((s) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, document.querySelector(s)!.getBoundingClientRect().top + scrollY) }, sel)

test.describe('인트로', () => {
  test('저절로 재생되고, 들어가기를 누르면 본문이 열린다', async ({ page }) => {
    await page.goto('/ceokim')
    await expect(page.getByRole('button', { name: '영상 멈춤' })).toBeVisible()
    await expect(page.locator('.tabbar')).toBeHidden()
    await page.getByRole('button', { name: '들어가기' }).click()
    await expect(page.locator('.intro')).toBeHidden()
    await expect(page.locator('.tabbar')).toBeVisible()
    await page.mouse.wheel(0, 700)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300)
  })
  test('About 사진 위에 이름과 연락처가 있고, 공유하기는 원형 아이콘이다', async ({ page }) => {
    await open(page)
    const pf = page.locator('.pane .stage.on .pf')
    await expect(pf).toContainText('김태경')
    await expect(pf.getByRole('link', { name: '010-8371-3346' })).toHaveAttribute('href', 'tel:010-8371-3346')
    await expect(pf.getByRole('link', { name: 'info@tkcnco.com' })).toHaveAttribute('href', 'mailto:info@tkcnco.com')
    await expect(pf.getByRole('link', { name: 'www.tkcnco.com' })).toHaveAttribute('href', 'https://www.tkcnco.com')
    const share = page.getByRole('button', { name: '공유하기' })
    const box = (await share.boundingBox())!
    expect(box.width).toBe(box.height)
    await expect(share).toHaveText('')
    await jump(page, '#note')
    await expect(pf).toHaveCount(0)
  })
  test('끝까지 두면 글자와 영상이 흐른 뒤 본문이 저절로 열린다', async ({ page }) => {
    await page.goto('/ceokim')
    await expect(page.locator('.ty .l')).toHaveText('CEO of', { timeout: 15_000 })
    await expect.poll(() => page.locator('.intro video').evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 9000 }).toBeGreaterThan(1)
    await expect(page.locator('.intro')).toBeHidden({ timeout: 32_000 })
  })
  test('첫 프레임 시각이 시작 시각보다 일러도 멈추지 않는다', async ({ page }) => {
    await page.addInitScript(() => { const now = performance.now.bind(performance); performance.now = () => now() + 40 })
    await page.goto('/ceokim')
    await expect(page.locator('.ty .l')).toHaveText("I'm", { timeout: 8000 })
  })
  test('스크롤하면 손으로 넘기고, 끝까지 내리면 들어간다', async ({ page }) => {
    await page.goto('/ceokim')
    await page.waitForTimeout(300)
    await page.mouse.move(600, 400)
    await page.mouse.wheel(0, 2400)
    await expect(page.getByRole('button', { name: '영상 재생' }).first()).toBeVisible()
    await expect.poll(() => page.locator('.intro video').evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(2)
    for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 1200); await page.waitForTimeout(60) }
    await expect(page.locator('.intro')).toBeHidden()
  })
  test('대표영상 단추로 처음부터 다시 본다', async ({ page }) => {
    await open(page)
    await jump(page, '#contact')
    await page.getByRole('button', { name: '대표영상 다시 보기' }).click()
    await expect(page.locator('.intro')).toBeVisible()
    await expect(page.locator('.app')).toHaveClass(/locked/)
    await page.locator('.intro .play').click()
    await expect(page.locator('.ty .l')).toHaveText("I'm", { timeout: 12_000 })
    await page.keyboard.press('Escape')
    await expect(page.locator('.intro')).toBeHidden()
  })
  test('영상을 받지 못해도 본문으로 들어간다', async ({ page }) => {
    await page.route('**/tk-intro-v3.mp4', (r) => r.fulfill({ status: 404, body: '' }))
    await page.goto('/ceokim')
    await expect(page.locator('.intro')).toBeHidden({ timeout: 25_000 })
  })
})

test('장을 옮기면 메뉴 밑줄과 왼쪽 사진이 따라 바뀐다', async ({ page }) => {
  await open(page)
  const on = page.locator('.top nav a.on'), photo = page.locator('.pane .stage.on .big img.on')
  for (const [id, name, img] of [['#about', 'About', 'L09'], ['#note', 'Note', 'L14'], ['#press', 'Press', 'L13'], ['#contact', 'Contact', 'L13']]) {
    await jump(page, id)
    await expect(on).toHaveText(name)
    await expect(photo).toHaveAttribute('src', new RegExp(img))
  }
  await jump(page, '#brands')
  await expect(on).toHaveText('Brands')
  await expect(page.locator('.app')).toHaveClass(/shopon/)
})

test('첫 장 사진을 앞뒤로 넘긴다', async ({ page }) => {
  await open(page)
  const cnt = page.locator('.pane .cnt span')
  await page.locator('.pane').getByRole('button', { name: '다음 사진' }).click()
  await expect(cnt).toHaveText('2 / 3')
  await page.locator('.pane').getByRole('button', { name: '이전 사진' }).dblclick()
  await expect(cnt).toHaveText('3 / 3')
})

test('판매처를 바꾸면 상품이 바뀌고, 렌탈에는 가격이 없다', async ({ page }) => {
  await open(page)
  const [tabler, yozm, rental] = [1, 2, 3].map((i) => page.locator('.sb').nth(i))
  await expect(tabler.locator('.it:visible')).toHaveCount(9)
  await tabler.getByRole('button', { name: /스마트스토어/ }).click()
  await expect(tabler.locator('.it:visible').first()).toHaveAttribute('href', /smartstore/)
  await yozm.getByRole('button', { name: /쿠팡/ }).click()
  await expect(yozm.locator('.op:visible')).toHaveCount(5)
  await yozm.getByRole('button', { name: /스마트스토어/ }).click()
  const pack = yozm.locator('[data-pack]:visible').first(), img = pack.locator('img')
  const before = await img.getAttribute('src')
  await pack.locator('.op').first().hover()
  await expect(img).not.toHaveAttribute('src', before!)
  await expect(rental).not.toContainText(/\d원/)
})

test('브랜드 영상은 보일 때 재생되고 단추로 멈춘다', async ({ page }) => {
  await open(page)
  await jump(page, '.vd')
  const v = page.locator('.vd').first()
  await v.getByRole('button', { name: '영상 멈춤' }).click()
  await expect(v.getByRole('button', { name: '영상 재생' })).toBeVisible()
  expect(await v.locator('video').evaluate((e: HTMLVideoElement) => e.paused && e.muted)).toBe(true)
})

test('연락처 파일과 QR', async ({ page }) => {
  await open(page)
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('.tabbar').getByText('연락처 저장').click()])
  expect(file.suggestedFilename().normalize('NFC')).toBe('김태경.vcf')
  const r = await page.request.get('/ceokim/contact.vcf')
  expect(r.headers()['content-type']).toContain('text/vcard')
  const body = await r.text()
  for (const s of ['BEGIN:VCARD\r\n', 'N:김;태경;;;', 'TEL;TYPE=WORK,VOICE:010-8371-3346', 'EMAIL:info@tkcnco.com', 'END:VCARD']) expect(body).toContain(s)
  await expect(page.locator('.qrbox svg path')).toHaveAttribute('d', /^M/)
})

test('공유 기능이 없는 브라우저는 주소를 복사한다', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { value: undefined }))
  await open(page)
  await page.getByRole('button', { name: '공유하기' }).click()
  await expect(page.locator('.toast')).toHaveText('명함 주소를 복사했습니다')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://www.tkcnco.com/ceokim')
})

test('빠진 파일과 오류가 없다', async ({ page }) => {
  const bad: string[] = []
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && bad.push(m.text()))
  page.on('pageerror', (e) => bad.push(e.message))
  page.on('response', (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`))
  await open(page)
  const src = await page.evaluate(() => [...new Set([...document.images].flatMap((i) => [i.src, ...i.srcset.split(', ').map((s) => s.split(' ')[0])]))].filter(Boolean))
  expect(src.length).toBeGreaterThan(50)
  const res = await Promise.all(src.map((u) => page.request.get(u).then((r) => (r.ok() ? '' : u))))
  expect(res.filter(Boolean)).toEqual([])
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('Pretendard')
  expect(bad).toEqual([])
})

test.describe('휴대폰', () => {
  test.use(phone)
  test('가로로 넘치지 않고 상품을 밀면 번호가 바뀐다', async ({ page }) => {
    await open(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    await expect(page.locator('.app')).toHaveClass(/mtop/)
    const row = page.locator('.sb').nth(1).locator('.gd').first(), cn = page.locator('.sb').nth(1).locator('.cn').first()
    await jump(page, '.sb:nth-of-type(3)')
    await expect(cn).toHaveText('1 / 9')
    await row.evaluate((g) => g.scrollTo({ left: 9999, behavior: 'instant' }))
    await expect(cn).toHaveText('9 / 9')
  })
  test('손가락으로 밀어 인트로를 넘긴다', async ({ page, context }) => {
    await page.goto('/ceokim')
    await page.waitForTimeout(400)
    const c = await context.newCDPSession(page)
    const t = (type: string, y?: number) => c.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: y == null ? [] : [{ x: 190, y }] })
    for (let i = 0; i < 6; i++) { await t('touchStart', 780); for (let y = 700; y >= 60; y -= 80) await t('touchMove', y); await t('touchEnd') }
    await expect(page.locator('.intro')).toBeHidden()
  })
})
