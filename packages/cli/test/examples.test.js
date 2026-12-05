// The examples at the repository's root: each brief's email renders with no errors and has its HTML and plain text
// beside it (npm run examples -w @email-love/cli writes them). The HTML isn't compared byte for byte, so a change to
// Core's output doesn't fail here.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildEmail } from '../src/email.js'

const examples = fileURLToPath(new URL('../../../examples', import.meta.url))

test('the three examples render with no errors and have their files', async () => {
  const names = readdirSync(examples).filter(name => existsSync(join(examples, name, 'email.json'))).sort()
  assert.deepEqual(names, ['newsletter', 'sale', 'welcome'])
  for (const name of names) {
    assert.ok(readFileSync(join(examples, name, 'brief.md'), 'utf8').length > 100, `${name} has its brief`)
    const built = await buildEmail({ file: join(examples, name, 'email.json') })
    assert.equal(built.ok, true, `${name}: ${JSON.stringify(built.problems.filter(p => p.level === 'error'))}`)
    assert.equal(built.problems.filter(p => p.level === 'warning' && !/placeholder|UTM/.test(p.message)).length, 0, `${name}: ${JSON.stringify(built.problems)}`)
    assert.match(readFileSync(join(examples, name, 'email.html'), 'utf8'), /^<!doctype html>/i, `${name}: run npm run examples -w @email-love/cli`)
    assert.ok(readFileSync(join(examples, name, 'email.txt'), 'utf8').trim().length > 100, `${name} has its plain text`)
  }
})
