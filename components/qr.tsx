import QRCode from 'qrcode'
import { SITE } from '@/lib/site'

/** 명함 주소 QR — 빌드할 때 한 번 그린다 */
export function Qr({ label }: { label: string }) {
  const { size, data } = QRCode.create(SITE, { errorCorrectionLevel: 'M' }).modules
  let d = ''
  data.forEach((v, i) => { if (v) d += `M${i % size} ${Math.floor(i / size)}h1v1h-1z` })
  return (
    <>
      <span className="vl">{label}</span>
      <div className="qrbox">
        <svg viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" role="img" aria-label="명함 주소 QR 코드">
          <path d={d} />
        </svg>
      </div>
    </>
  )
}
