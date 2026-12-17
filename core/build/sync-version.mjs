// package.json is the authoritative app version. Commit the generated runtime
// file with each release so GitHub Pages and file: execution need no build.
import { readFileSync, writeFileSync } from 'node:fs'
const root = new URL('../../', import.meta.url)
const { appVersion } = JSON.parse(readFileSync(new URL('package.json',root),'utf8'))
if (!/^\d+\.\d+\.\d+\.\d+$/.test(appVersion)) throw Error('Invalid appVersion: '+appVersion)
writeFileSync(new URL('core/version.js',root),
  '// Generated from package.json appVersion by core/build/sync-version.mjs.\n'+
  'window.KimiaAppVersion = '+JSON.stringify(appVersion)+';\n')
