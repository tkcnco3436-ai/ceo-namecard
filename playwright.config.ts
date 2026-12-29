import fs from 'node:fs'
import os from 'node:os'
import { chromium, defineConfig } from '@playwright/test'

// 맞는 판의 크로미움이 없으면 이미 받아 둔 것을 쓴다 (영상 재생 시험이라 headless shell 은 쓰지 않는다)
const cache = os.homedir() + '/Library/Caches/ms-playwright'
const found = () =>
  fs
    .readdirSync(cache)
    .filter((d) => /^chromium-\d+$/.test(d))
    .sort()
    .reverse()
    .map((d) => `${cache}/${d}/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`)
    .find((f) => fs.existsSync(f))
const executablePath = fs.existsSync(chromium.executablePath()) || !fs.existsSync(cache) ? undefined : found()

export default defineConfig({
  testDir: 'e2e',
  timeout: 45_000,
  fullyParallel: true,
  workers: 5,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:3451', locale: 'ko-KR', viewport: { width: 1440, height: 900 }, channel: executablePath ? undefined : 'chromium', launchOptions: { executablePath } },
  webServer: { command: 'npx next start -p 3451', url: 'http://127.0.0.1:3451/ceokim', reuseExistingServer: false, timeout: 30_000 },
})
