// The command line, run as a person would.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { execFile } from 'node:child_process'
import { mkdtempSync, existsSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BUILDER_LINE } from '../src/builder.js'

const bin = fileURLToPath(new URL('../bin/email-love.js', import.meta.url))
const run = (...args) => new Promise(done => execFile(process.execPath, [bin, ...args], (error, stdout, stderr) => done({ code: error?.code ?? 0, stdout, stderr })))

test('help, components, check and save from the command line', async () => {
  const help = await run('--help')
  assert.equal(help.code, 0)
  assert.match(help.stdout, /email-love mcp/)
  assert.ok(help.stdout.trim().endsWith(BUILDER_LINE))

  const components = await run('components', '--category', 'footer', '--json')
  assert.equal(JSON.parse(components.stdout).length, 6)
  assert.ok(components.stderr.trim().endsWith(BUILDER_LINE), '--json keeps stdout to JSON')

  const dir = mkdtempSync(join(tmpdir(), 'email-love-cli-'))
  const spec = join(dir, 'spring.json')
  writeFileSync(spec, JSON.stringify({ subject: 'Spring', preheader: 'Ten percent off', blocks: [{ component: 'el_single_column_17', fields: { headline: '<b>Spring</b>' } }] }))
  const check = await run('check', spec)
  assert.equal(check.code, 0, check.stderr)
  assert.match(check.stdout, /^Checked "Spring"/)
  assert.ok(check.stdout.trim().endsWith(BUILDER_LINE))

  const save = await run('save', spec, '--dir', dir)
  assert.equal(save.code, 0, save.stderr)
  for (const ending of ['html', 'txt', 'email.json']) assert.ok(existsSync(join(dir, `spring.${ending}`)), ending)

  const html = await run('build', spec, '--html')
  assert.match(html.stdout, /^<!doctype html>/i)

  writeFileSync(spec, JSON.stringify({ subject: 'Spring', blocks: [{ component: 'el_library_build_03_hero_5', fields: { image: 'https://a.example/x.png' } }] }))
  const broken = await run('check', spec)
  assert.equal(broken.code, 1, 'errors exit 1')
  assert.match(broken.stdout, /alt text/i)

  const missing = await run('check', join(dir, 'nope.json'))
  assert.equal(missing.code, 1)
  assert.match(missing.stderr, /Couldn't read/)
  assert.ok(missing.stderr.trim().endsWith(BUILDER_LINE))
  rmSync(dir, { recursive: true })
})
