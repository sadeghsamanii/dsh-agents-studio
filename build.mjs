/**
 * ساخت پلاگین «استودیوی ایجنت‌ها» بدون هیچ وابستگی بیرونی.
 * - نیمهٔ Host: `src/host/index.js` → `lib/index.js` و `src/host/policy.js` → `lib/policy.js`
 *   (ردیف policy داخل ترکیب پریست هر ایجنت mount می‌شود).
 * - نیمهٔ مرورگر: `src/client/index.js` → `lib/client.js` در قالب lazy-CJS.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = join(here, 'lib')
const PACKAGE_NAME = 'dsh-agents-studio'

await mkdir(outDir, { recursive: true })

await writeFile(join(outDir, 'index.js'), await readFile(join(here, 'src/host/index.js'), 'utf8'), 'utf8')
await writeFile(join(outDir, 'policy.js'), await readFile(join(here, 'src/host/policy.js'), 'utf8'), 'utf8')

let client = await readFile(join(here, 'src/client/index.js'), 'utf8')

// دیکشنری‌ها (`src/client/dict.js`) داخل همان فایل باندل می‌شوند تا خروجی
// تک‌فایلی بماند و هیچ fetch/import زمان‌اجرا نداشته باشد.
let dict = await readFile(join(here, 'src/client/dict.js'), 'utf8')
dict = dict.replace(/^export const /gm, 'const ')
if (/^\s*(import|export)\s/m.test(dict)) {
  throw new Error('dict.js still contains an ESM statement after inlining')
}

client = client.replace(
  /^import \{([^}]+)\} from '\.\/dict\.js'\s*$/m,
  (_match, names) => {
    for (const name of names.split(',').map(item => item.trim())) {
      if (!new RegExp(`^const ${name} = `, 'm').test(dict)) {
        throw new Error(`dict.js does not define ${name}; cannot inline the dictionaries`)
      }
    }
    return `// ---- src/client/dict.js (inline) ----\n${dict.trim()}\n// ---- end of dict.js ----`
  },
)

client = client.replace(
  /^import React, \{([^}]+)\} from 'react'\s*$/m,
  (_match, names) => `const React = require('react')\nconst {${names}} = React`,
)

const exported = []
client = client.replace(/^export (const|function|class) ([A-Za-z0-9_$]+)/gm, (_match, kind, name) => {
  exported.push(name)
  return `${kind} ${name}`
})

if (/^\s*(import|export)\s/m.test(client)) {
  throw new Error('client bundle still contains an ESM statement; the wrapper would be invalid')
}

const body = [
  `window.__ModuleLoader__.load({id:${JSON.stringify(PACKAGE_NAME)},factory:require=>{`,
  'var module={exports:{}};var exports=module.exports;',
  client,
  ...exported.map(name => `exports.${name}=${name};`),
  'return module.exports}});',
].join('\n')

await writeFile(join(outDir, 'client.js'), body, 'utf8')
console.log(`built lib/index.js, lib/policy.js and lib/client.js (exports: ${exported.join(', ')})`)
