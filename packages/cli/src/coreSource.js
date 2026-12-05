// A module from Core's source that isn't one of its package exports (the Google Fonts list, the placeholder
// pictures). Core ships its src folder, so the file is there; null if a later Core moves it.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function coreSource(file) {
  try {
    const core = createRequire(import.meta.url).resolve('@email-love/core')
    return await import(pathToFileURL(join(dirname(core), file)).href)
  } catch {
    return null
  }
}
