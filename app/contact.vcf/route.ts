import { CARD } from '@/data/card'

export const dynamic = 'force-static'

// 휴대폰 연락처에 바로 들어가는 파일(vCard 3.0)
export function GET() {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${CARD.name.slice(0, 1)};${CARD.name.slice(1)};;;`,
    `FN:${CARD.name}`,
    `ORG:${CARD.company}`,
    `TITLE:${CARD.role}`,
    CARD.phone && `TEL;TYPE=WORK,VOICE:${CARD.phone}`,
    `EMAIL:${CARD.email}`,
    `URL:${CARD.web}`,
    `ADR;TYPE=WORK:;;${CARD.addr1} ${CARD.addr2};;;;대한민국`,
    'END:VCARD',
  ].filter(Boolean)
  return new Response(lines.join('\r\n') + '\r\n', {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': `attachment; filename="contact.vcf"; filename*=UTF-8''${encodeURIComponent(CARD.name)}.vcf`,
    },
  })
}
