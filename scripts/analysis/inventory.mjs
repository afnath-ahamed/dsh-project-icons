// Final content inventory for the plugin.
import { readFileSync } from 'node:fs'

const cat = readFileSync('src/icon-catalog.js', 'utf8')
const icons = (cat.match(/^ {2}"/gm) || []).length

const src = readFileSync('src/picker.js', 'utf8')
const block = src.slice(src.indexOf('const emojiGroups'), src.indexOf('const palette'))
const groups = [...block.matchAll(/'(Faces|Objects|Nature|Places)',\s*'[^']*',\s*'([^']*)'/g)]
const emoji = groups.flatMap(([, , list]) => list.split(/\s+/).filter(Boolean))

const palMatch = src.match(/const palette = `([\s\S]*?)`/)
const colors = palMatch[1].trim().split(/\s+/).length

const css = readFileSync('src/picker.css', 'utf8')
const langs = [...readFileSync('src/picker.js', 'utf8').matchAll(/^ {2}(en|zh): \{/gm)].map(m => m[1])

console.log('  icons          :', icons)
console.log('  emoji          :', emoji.length, '(unique', new Set(emoji).size + ')')
console.log('  emoji groups   :', groups.length)
console.log('  preset colors  :', colors, '(+ custom picker + hex)')
console.log('  languages      :', langs.join(', '))
console.log('  css rules      :', (css.match(/\{/g) || []).length)
