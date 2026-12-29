/** 명함이 열리는 자리. 회사 홈페이지(www.tkcnco.com)가 /ceokim 으로 들어온 요청을 이 앱으로 넘긴다 */
export const BASE = '/ceokim'
export const ORIGIN = 'https://www.tkcnco.com'
export const SITE = ORIGIN + BASE
/** public 안 파일의 주소 — <img> · <video> 에는 Next.js 가 BASE 를 붙여 주지 않는다 */
export const asset = (path: string) => BASE + path
