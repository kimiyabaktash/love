// All app stylesheets (in page order) as one compact string, for tests that check CSS rules.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

const root = join(import.meta.dirname, '..', '..')
const page = readFileSync(join(root, 'core/build/page.html'), 'utf8')
const files = [...page.matchAll(/href="\.\/([^"]+\.css)"/g)].map(match => match[1])

export const compact = css => css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([{};,>])\s*/g, '$1')
  .replace(/:\s+/g, ':')
  .replace(/;}/g, '}')
  .trim()

export const appCss = () => compact(files.map(file => readFileSync(join(root, file), 'utf8')).join('\n'))

// Only the rules whose selector matches `pattern`, as "selector{body}" text.
export const cssRules = pattern => {
  const out = []
  for (const match of appCss().matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    if (pattern.test(match[1])) out.push(match[1].trim() + '{' + match[2] + '}')
  }
  return out.join('')
}

// True when rules whose selector ends in `selector` (or matches it, for a RegExp) set every declaration
// (declarations may be spread over several rules for that selector).
export const hasRule = (selector, ...declarations) => {
  const bodies = [], unquote = text => text.replace(/="([^"]*)"\]/g, '=$1]')
  if (typeof selector === 'string') selector = unquote(selector)
  for (const match of appCss().matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(/,(?![^()]*\))/).map(item => unquote(item.trim()))
    const hit = item => selector instanceof RegExp ? selector.test(item) : item.endsWith(selector)
    if (selectors.some(hit)) bodies.push(match[2])
  }
  const all = bodies.join(';').split(';')
  return declarations.every(declaration => all.some(item => item.startsWith(declaration)))
}
