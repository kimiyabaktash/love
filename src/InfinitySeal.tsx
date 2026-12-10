/** Infinity mark whose two loops each hold a heart. Used on the wax seal (SVG + three.js texture). */
export const infinityHeartsSvg = (stroke = '#ffffff', heart = '#ffffff') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 64"><path d="M60 32C48 14 18 10 14 32S48 50 60 32 72 14 106 32 72 50 60 32Z" fill="none" stroke="${stroke}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 40c-7-5-11-8-11-12.5a5 5 0 0 1 9.4-2.4h1.2a5 5 0 0 1 9.4 2.4C42 32 38 35 33 40Z" transform="translate(-1 -1)" fill="${heart}"/><path d="M87 40c-7-5-11-8-11-12.5a5 5 0 0 1 9.4-2.4h1.2a5 5 0 0 1 9.4 2.4C96 32 92 35 87 40Z" transform="translate(-1 -1)" fill="${heart}"/></svg>`

export function InfinityHearts({ size = 34, color = '#fff' }: { size?: number; color?: string }) {
  return <span aria-hidden="true" style={{ display: 'inline-block', width: size, height: size * 64 / 120, lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: infinityHeartsSvg(color, color) }} />
}
