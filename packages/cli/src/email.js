// An email from blocks: the spec an agent or person writes, the Core document it becomes, its HTML and plain text,
// and Core's checks on it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { renderEmail, cleanDocument } from '@email-love/core'
import { renderPreview } from '@email-love/core/preview'
import { plainTextOf } from '@email-love/core/plain-text'
import { STARTER_ASSET_BASE } from '@email-love/core/starter'
import { coreSource } from './coreSource.js'
import { brandDesignSystem, loadDesignSystem } from './designSystem.js'
import { suggest } from './components.js'
import { UsageError } from './errors.js'

export const SPEC_FORMAT = 'email-love-email/1'
const SAMPLE_TEXT = /lorem ipsum|dolor sit amet|\bH[1-6] Headline\b|ADD YOUR CTA|^Headline$|^Button$/i
const STARTER_LOGO = /\/eds2-assets\/ueds\/images\/email-love-logo/

/**
 * The spec: { subject, preheader, blocks: [{ component, fields }], brand?, design_system?, lang?, dir? }, or
 * { file } naming a saved .email.json, or { document } holding a Core document. design_system is a path to a
 * { tokens, components } JSON file; without it the email uses the Ultimate Email Design System.
 */
export function readSpec(input = {}) {
  if (input.file) {
    const file = resolve(input.file)
    let saved
    try {
      saved = JSON.parse(readFileSync(file, 'utf8'))
    } catch (error) {
      throw new UsageError(`Couldn't read ${file}: ${error.message}`)
    }
    const spec = saved.document ? { ...saved, ...saved.document } : saved
    if (spec.design_system && !isAbsolute(spec.design_system)) spec.design_system = resolve(dirname(file), spec.design_system)
    return { ...spec, file }
  }
  if (input.document) return { ...input, ...input.document }
  return { ...input }
}

export async function designSystemFor(spec) {
  return brandDesignSystem(await loadDesignSystem(spec.design_system), spec.brand)
}

const placeholders = await coreSource('edsPlaceholderImages.mjs')
const PLACEHOLDER_FALLBACK = `${STARTER_ASSET_BASE}/eds2-assets/ueds/images/placeholders/checker-600x400.png`

// An image field takes { src, alt }, an address, or { placeholder: 'what goes here' } for a picture to add later.
function fieldValue(field, value) {
  if (field?.type === 'list' && Array.isArray(value)) {
    return value.map(item => (item && typeof item === 'object'
      ? Object.fromEntries(Object.entries(item).map(([key, v]) => [key, fieldValue((field.item_fields || []).find(f => f.key === key), v)]))
      : item))
  }
  if (field?.type !== 'image') return value
  if (typeof value === 'string') return { src: value, alt: '' }
  if (value && typeof value === 'object' && value.placeholder) {
    const label = typeof value.placeholder === 'string' ? value.placeholder : ''
    const src = placeholders?.placeholderImageUrl?.(STARTER_ASSET_BASE, { width: value.width, height: value.height, label }) || PLACEHOLDER_FALLBACK
    return { src, alt: value.alt || label || 'Image placeholder' }
  }
  return value
}

/** The Core document, and notes on what the blocks left out or got wrong. */
export function buildDocument(ds, spec) {
  if (!spec || typeof spec.subject !== 'string' || !spec.subject.trim()) throw new UsageError('The email needs a subject.')
  if (!Array.isArray(spec.blocks) || !spec.blocks.length) throw new UsageError('The email needs blocks: [{ component, fields }]. List the components to choose them.')
  const notes = []
  const usedIds = new Set()
  const blocks = spec.blocks.map((block, index) => {
    const key = typeof block === 'string' ? block : block?.component
    const component = ds.components.find(c => c.key === key)
    if (!component) throw new UsageError(`Block ${index + 1}: no component ${JSON.stringify(key)} in ${ds.name || 'the design system'}. ${suggest(ds, key)}`)
    const given = (typeof block === 'object' && block.fields) || {}
    const fields = {}
    for (const [name, value] of Object.entries(given)) {
      const field = component.fields.find(f => f.key === name)
      if (!field) notes.push({ level: 'warning', block: index, message: `${component.key} has no field ${name}; it was left out. Its fields: ${component.fields.map(f => f.key).join(', ')}.` })
      else fields[name] = fieldValue(field, value)
    }
    let id = (typeof block === 'object' && block.id) || `b${index + 1}`
    while (usedIds.has(id)) id = `${id}_${index + 1}`
    usedIds.add(id)
    for (const field of component.fields) {
      const value = fields[field.key]
      if (value === undefined && ['text', 'rich_text'].includes(field.type) && field.default && !String(field.default).startsWith('$tokens') && (SAMPLE_TEXT.test(String(field.default)) || String(field.default).trim().split(/\s+/).length > 3)) {
        notes.push({ level: 'info', block: index, field: field.key, message: `${field.key} wasn't set, so it shows the component's sample text: "${String(field.default).replace(/<[^>]+>/g, '').slice(0, 60)}"` })
      }
      if (value === undefined && field.type === 'image' && typeof field.default?.src === 'string' && !field.default.src.startsWith('$tokens') && !['header', 'footer'].includes(component.category)) {
        notes.push({ level: 'info', block: index, field: field.key, message: `${field.key} wasn't set, so it shows the component's sample picture.` })
      }
      if (typeof value === 'string' && SAMPLE_TEXT.test(value)) notes.push({ level: 'warning', block: index, field: field.key, message: `${field.key} still reads like placeholder text.` })
    }
    return { id, component: component.key, version: (typeof block === 'object' && block.version) || component.version || 1, fields }
  })
  const draft = { subject: spec.subject, preheader: spec.preheader || '', blocks }
  if (spec.lang) draft.lang = spec.lang
  if (spec.dir) draft.dir = spec.dir
  let document
  try {
    document = cleanDocument(draft)
  } catch (error) {
    throw new UsageError(`The email isn't valid: ${error.message}`)
  }
  return { document, notes }
}

function where(document, problem) {
  const index = problem.block == null ? -1 : typeof problem.block === 'number' ? problem.block : document.blocks.findIndex(b => b.id === problem.block)
  const block = document.blocks[index]
  const place = block ? `Block ${index + 1} (${block.component})` : null
  return [place, problem.field && !String(problem.message).includes(problem.field) ? problem.field : null].filter(Boolean).join(', ')
}

/** Renders the email and runs Core's checks on it. */
export async function buildEmail(input) {
  const spec = readSpec(input)
  const ds = await designSystemFor(spec)
  const { document, notes } = buildDocument(ds, spec)
  const result = await renderEmail(ds, document)
  const html = result.html || ''
  const preview = await renderPreview({ ds, document, checkContext: {} })
  const failed = [
    ...(preview.checks || []).filter(c => c.level !== 'info'),
    ...((preview.teamChecks?.results) || []).filter(c => c.passed === false),
  ]
  const problems = [
    ...result.errors.map(p => ({ level: 'error', ...p })),
    ...result.warnings.map(p => ({ level: 'warning', ...p })),
    ...failed.map(c => ({ level: c.level === 'error' ? 'error' : 'warning', block: c.block, field: c.field, message: c.message || c.title })),
    ...notes,
  ]
  const seen = new Set()
  problems.splice(0, problems.length, ...problems.filter(p => {
    const key = `${p.level}|${p.block}|${p.field}|${p.message}`
    return !seen.has(key) && seen.add(key)
  }))
  if (!spec.brand?.logo && STARTER_LOGO.test(html) && !spec.design_system) problems.push({ level: 'warning', message: "The email shows the starter's Email Love logo. Pass brand.logo { src, alt } with the sender's logo." })
  return {
    ok: result.ok && !problems.some(p => p.level === 'error'),
    spec, designSystem: ds, document, html, text: html ? plainTextOf(html) : '',
    bytes: Buffer.byteLength(html), problems,
    sizeNote: (preview.checks || []).find(c => c.check === 'size')?.message || null,
  }
}

export function summarize(built, { title = 'Built' } = {}) {
  const { document, problems, bytes } = built
  const lines = [`${title} "${document.subject}": ${document.blocks.length} block${document.blocks.length === 1 ? "" : "s"}, ${(bytes / 1024).toFixed(0)} KB of HTML${bytes > 102 * 1024 ? ' (over Gmail\'s 102 KB clipping limit)' : ''}.`]
  lines.push(built.ok ? 'It renders with no errors.' : 'It has errors to fix before it can be sent.')
  for (const level of ['error', 'warning', 'info']) {
    const found = problems.filter(p => p.level === level)
    if (!found.length) continue
    lines.push('', { error: 'Errors:', warning: 'Warnings:', info: 'Notes:' }[level])
    for (const problem of found) {
      const place = where(document, problem)
      lines.push(`- ${place ? `${place}: ` : ''}${problem.message}`)
    }
  }
  return lines.join('\n')
}

export function slug(text) {
  return String(text || 'email').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').slice(0, 60).replace(/-+$/, '') || 'email'
}

/** What a saved email keeps: the spec with its blocks' ids and versions, so it opens and builds again the same. */
export function savedSpec(built, { relativeTo } = {}) {
  const { spec, document } = built
  const out = { format: SPEC_FORMAT, subject: document.subject, preheader: document.preheader }
  if (document.lang) out.lang = document.lang
  if (document.dir) out.dir = document.dir
  if (spec.brand) out.brand = spec.brand
  if (spec.design_system) out.design_system = relativeTo ? relative(relativeTo, resolve(spec.design_system)) : spec.design_system
  out.blocks = document.blocks.map(({ id, component, version, fields }) => ({ id, component, version, fields }))
  return out
}

/** Writes <name>.html, <name>.txt and <name>.email.json into dir. */
export function saveEmail(built, { dir = '.', name } = {}) {
  const folder = resolve(dir)
  const base = slug(name || (/\.email\.json$/.test(built.spec.file || '') ? basename(built.spec.file).replace(/\.email\.json$/, '') : built.document.subject))
  mkdirSync(folder, { recursive: true })
  const files = { html: join(folder, `${base}.html`), text: join(folder, `${base}.txt`), spec: join(folder, `${base}.email.json`) }
  writeFileSync(files.html, built.html)
  writeFileSync(files.text, `${built.text.trim()}\n`)
  writeFileSync(files.spec, `${JSON.stringify(savedSpec(built, { relativeTo: folder }), null, 2)}\n`)
  return files
}

/** Writes a document the editor saved back into its .email.json, keeping the brand and design system. */
export function updateSaved(file, document, spec) {
  const out = { format: SPEC_FORMAT, ...savedSpec({ spec, document: cleanDocument(document) }, { relativeTo: dirname(file) }) }
  writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`)
  return out
}
