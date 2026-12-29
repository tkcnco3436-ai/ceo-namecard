import type { NextConfig } from 'next'
import { BASE } from './lib/site'

const config: NextConfig = {
  basePath: BASE,
  devIndicators: false,
  poweredByHeader: false,
  outputFileTracingRoot: __dirname,
  turbopack: { root: __dirname },
  async redirects() {
    return [{ source: '/', destination: BASE, basePath: false, permanent: false }]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      // 사진 · 영상은 이름이 바뀌지 않으면 하루 동안 다시 받지 않는다
      { source: '/(img|video)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ]
  },
}
export default config
