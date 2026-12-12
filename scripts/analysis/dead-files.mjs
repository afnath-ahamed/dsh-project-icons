// Dead-file analysis for the repository.
//
// A file is live if something consumes it: the bundler entry graph, a test
// runner glob, package.json (main/exports/files/scripts), CI, another file that
// names it, or an external tool that loads it by convention (git, GitHub,
// vitest, playwright). Everything else is reported as unreferenced.
//
// Run: node scripts/analysis/dead-files.mjs
import { execSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'

const tracked = execSync('git ls-files', { encoding: 'utf8' }).trim().split('\n')
const TEXT = /\.(js|mjs|cjs|ts|json|yml|yaml|md|html|css|svg|txt)$/i
const contents = new Map(
  tracked.filter(f => TEXT.test(f) && existsSync(f)).map(f => [f, readFileSync(f, 'utf8')]),
)
const pkg = JSON.parse(contents.get('package.json'))

// Files an external tool loads by name or path, with no textual reference.
const CONVENTION = new Map([
  ['.gitignore', 'git'],
  ['package.json', 'npm / node'],
  ['package-lock.json', 'npm ci'],
  ['playwright.config.js', 'playwright'],
  ['vitest.config.js', 'vitest'],
  ['.github/workflows/ci.yml', 'GitHub Actions'],
  ['.github/ISSUE_TEMPLATE/bug-report.yml', 'GitHub issue forms'],
  ['.github/ISSUE_TEMPLATE/feature-request.yml', 'GitHub issue forms'],
  ['CONTRIBUTING.md', 'GitHub contributor guide'],
  ['SECURITY.md', 'GitHub security policy'],
  ['PRIVACY.md', 'linked from README'],
  ['CHANGELOG.md', 'linked from README'],
  ['LICENSE', 'npm license field'],
  ['client.js', 'npm package (built artifact)'],
])

function importsIn(source, from) {
  const found = new Set()
  const re = /(?:from\s+|import\s*\(|require\s*\()\s*['"]([^'"]+)['"]/g
  let m
  while ((m = re.exec(source)) !== null) {
    if (!m[1].startsWith('.')) continue
    const base = new URL(m[1], 'file:///' + from.replace(/\\/g, '/')).pathname.slice(1)
    for (const c of [base, base + '.js', base + '.mjs', base + '.css', base + '/index.js']) {
      if (tracked.includes(c)) { found.add(c); break }
    }
  }
  return found
}

// Bundler graph from src/client.js
const reachable = new Set()
const queue = ['src/client.js']
while (queue.length) {
  const file = queue.shift()
  if (reachable.has(file) || !contents.has(file)) continue
  reachable.add(file)
  for (const d of importsIn(contents.get(file), file)) queue.push(d)
}

// Test graph
const tests = tracked.filter(f => /\.(test|spec)\.js$/.test(f))
const testFiles = new Set(tests)
for (const t of tests) {
  for (const d of importsIn(contents.get(t) ?? '', t)) testFiles.add(d)
  for (const [, url] of (contents.get(t) ?? '').matchAll(/['"]\/?(tests\/[^'"]+)/g)) testFiles.add(url)
}

const published = new Set(pkg.files ?? [])
const mentioned = new Map()
for (const [file, src] of contents) {
  for (const other of tracked) {
    if (other === file || !src.includes(other)) continue
    if (!mentioned.has(other)) mentioned.set(other, [])
    mentioned.get(other).push(file)
  }
}

const dead = []
for (const file of tracked) {
  const why = []
  if (reachable.has(file)) why.push('bundle graph')
  if (testFiles.has(file)) why.push('tests')
  if (published.has(file)) why.push('npm package')
  if (mentioned.has(file)) why.push('named by ' + mentioned.get(file).slice(0, 2).join(', '))
  if (CONVENTION.has(file)) why.push(CONVENTION.get(file))
  // A file can be tracked yet absent from the working tree (staged deletion);
  // report it rather than crashing, so this runs in either state.
  if (why.length === 0) {
    const size = existsSync(file) ? (readFileSync(file).length / 1024).toFixed(1) + ' KB' : 'absent'
    dead.push({ file, size })
  }
}

console.log(`tracked files : ${tracked.length}`)
console.log(`bundle graph  : ${reachable.size} (${[...reachable].sort().join(', ')})`)
console.log(`tests         : ${testFiles.size}`)
console.log(`\nUNREFERENCED  : ${dead.length}`)
for (const d of dead) console.log(`  ${d.file.padEnd(32)} ${d.size.padStart(8)} KB`)
