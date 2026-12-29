'use client'

import { useEffect, useState } from 'react'

/** 지금 열린 명함 주소를 QR 로 그린다. 만들지 못하면 칸을 비우지 않고 통째로 숨긴다 */
export function Qr({ label }: { label: string }) {
  const [qr, setQr] = useState<{ size: number; d: string } | 'failed' | null>(null)
  useEffect(() => {
    let alive = true
    import('qrcode')
      .then(({ default: QRCode }) => {
        const { size, data } = QRCode.create(location.origin + location.pathname, { errorCorrectionLevel: 'M' }).modules
        let d = ''
        data.forEach((v, i) => { if (v) d += `M${i % size} ${Math.floor(i / size)}h1v1h-1z` })
        if (alive) setQr({ size, d })
      })
      .catch(() => alive && setQr('failed'))
    return () => { alive = false }
  }, [])
  if (qr === 'failed') return null
  return (
    <>
      <span className="vl">{label}</span>
      <div className="qrbox">
        {qr && (
          <svg viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" role="img" aria-label="명함 주소 QR 코드">
            <path d={qr.d} />
          </svg>
        )}
      </div>
    </>
  )
}
