// npm run examples -w @email-love/cli: renders each examples/<name>/email.json at the repository's root to email.html
// and email.txt beside it, with Core. Stops at an email with errors.
import { existsSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildEmail, summarize } from '../src/email.js'

const examples = fileURLToPath(new URL('../../../examples', import.meta.url))
for (const name of readdirSync(examples).sort()) {
  const file = join(examples, name, 'email.json')
  if (!existsSync(file)) continue
  const built = await buildEmail({ file })
  if (!built.ok) throw new Error(`examples/${name}:\n${summarize(built)}`)
  writeFileSync(join(examples, name, 'email.html'), built.html)
  writeFileSync(join(examples, name, 'email.txt'), `${built.text.trim()}\n`)
  console.log(`examples/${name}: ${built.document.blocks.length} blocks, ${(built.bytes / 1024).toFixed(0)} KB`)
}
