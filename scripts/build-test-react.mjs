// React 19 dropped its UMD builds (react@19 has no umd/ directory), so the browser
// test fixture can no longer pull React in with a plain <script> tag pointed at
// node_modules. Bundle it to a global instead, which is also closer to how the real
// client gets React: from the shared module table, never from the plugin's bundle.
//
// The output is gitignored and rebuilt by the pretest:browser step.
import { build } from 'esbuild'

await build({
  entryPoints: ['node_modules/react/index.js'],
  bundle: true,
  format: 'iife',
  globalName: 'React',
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: 'tests/browser/vendor/react.js',
  logLevel: 'info',
})
