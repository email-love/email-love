// npm run build → dist/vendor: React as browser modules, for the page that opens an email in the editor. The editor
// leaves React to its host; React ships as CommonJS, so each entry here names React's exports for the browser.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '../dist/vendor')
const work = join(here, '../dist/.vendor-entries')
const require = createRequire(import.meta.url)
process.env.NODE_ENV = 'production'

const ENTRIES = { react: 'react', 'react-dom': 'react-dom', 'react-dom-client': 'react-dom/client', 'react-jsx-runtime': 'react/jsx-runtime' }
rmSync(join(here, '../dist'), { recursive: true, force: true })
mkdirSync(work, { recursive: true })
for (const [name, spec] of Object.entries(ENTRIES)) {
  const names = Object.keys(require(spec)).filter(key => /^[A-Za-z_$][\w$]*$/.test(key) && key !== 'default')
  writeFileSync(join(work, `${name}.js`), `import M from '${spec}'\nexport default M\nexport const { ${names.join(', ')} } = M\n`)
}
await build({
  entryPoints: Object.keys(ENTRIES).map(name => join(work, `${name}.js`)),
  outdir: out, bundle: true, splitting: true, format: 'esm', minify: true, logLevel: 'warning',
  define: { 'process.env.NODE_ENV': '"production"' }, chunkNames: 'chunks/[name]-[hash]',
})
rmSync(work, { recursive: true, force: true })

// React's license travels with the build.
const lines = ['# Third-party notices', '', 'dist/vendor includes these packages.', '']
for (const pkg of ['react', 'react-dom', 'scheduler']) {
  const dir = dirname(require.resolve(`${pkg}/package.json`, { paths: [dirname(require.resolve('react-dom/package.json'))] }))
  const { version, license } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  lines.push(`## ${pkg} ${version} (${license})`, '', '```', readFileSync(join(dir, 'LICENSE'), 'utf8').trim(), '```', '')
}
writeFileSync(join(out, 'THIRD_PARTY_NOTICES.md'), lines.join('\n'))
console.log(`Built ${out}`)
