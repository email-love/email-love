// What a design system's components are, written for someone choosing blocks for an email.
import { UsageError } from './errors.js'

const listed = component => component.listed !== false

export function findComponents(ds, { category, search, keys } = {}) {
  let components = ds.components.filter(listed)
  if (keys?.length) {
    const missing = keys.filter(key => !ds.components.some(c => c.key === key))
    if (missing.length) throw new UsageError(`No component ${missing.join(', ')} in ${ds.name || 'the design system'}. ${suggest(ds, missing[0])}`)
    return keys.map(key => ds.components.find(c => c.key === key))
  }
  if (category) {
    const wanted = String(category).toLowerCase()
    components = components.filter(c => String(c.category || 'other').toLowerCase() === wanted)
  }
  if (search) {
    const words = String(search).toLowerCase().split(/\s+/).filter(Boolean)
    components = components.filter(c => {
      const text = `${c.key} ${c.name} ${c.description || ''} ${c.category || ''}`.toLowerCase()
      return words.every(word => text.includes(word))
    })
  }
  return components
}

export function categories(ds) {
  const counts = new Map()
  for (const c of ds.components.filter(listed)) counts.set(c.category || 'other', (counts.get(c.category || 'other') || 0) + 1)
  return [...counts]
}

export function suggest(ds, key) {
  const parts = String(key).toLowerCase().split(/[^a-z0-9]+/).filter(part => part.length > 2)
  const close = ds.components.filter(c => parts.some(part => c.key.includes(part))).slice(0, 5).map(c => c.key)
  return close.length ? `Close: ${close.join(', ')}.` : 'List the components to see the keys.'
}

function fieldLine(field, indent = '    ') {
  const bits = [`${field.key} (${field.type})`, field.label]
  if (field.max_length) bits.push(`max ${field.max_length} characters`)
  if (field.options?.length) bits.push(`options: ${field.options.map(o => (typeof o === 'string' ? o : o.value)).join(', ')}`)
  if (field.type === 'image') bits.push('value { src, alt }')
  if (field.default !== undefined && field.default !== '' && field.type !== 'list') {
    const value = typeof field.default === 'object' ? JSON.stringify(field.default) : String(field.default)
    bits.push(`default ${value.length > 70 ? `${value.slice(0, 67)}…` : value}`)
  }
  const lines = [`${indent}- ${bits.join(' · ')}`]
  if (field.type === 'list') {
    lines[0] += ` · a list of items${field.max_items ? `, up to ${field.max_items}` : ''}, each:`
    for (const item of field.item_fields || []) lines.push(fieldLine(item, `${indent}    `))
  }
  return lines.join('\n')
}

// One line a component (key — name), or with its fields when `detail` is set.
export function describeComponents(ds, components, { detail = false } = {}) {
  if (!detail) {
    const groups = new Map()
    for (const c of components) {
      const group = c.category || 'other'
      if (!groups.has(group)) groups.set(group, [])
      groups.get(group).push(`  ${c.key} — ${c.name.replace(/^.*? - /, '')}`)
    }
    return [...groups].map(([group, lines]) => `${group} (${lines.length})\n${lines.join('\n')}`).join('\n\n')
  }
  return components.map(c => [
    `${c.key} — ${c.name}${c.category ? ` [${c.category}]` : ''}`,
    c.description && c.description !== c.name ? `  ${c.description}` : null,
    '  fields:',
    ...(c.fields || []).map(field => fieldLine(field)),
  ].filter(Boolean).join('\n')).join('\n\n')
}

// The fields of components, as data (for --json).
export function componentData(components, { detail = false } = {}) {
  return components.map(c => ({
    key: c.key, name: c.name, category: c.category || null, description: c.description || null,
    ...(detail ? { fields: c.fields } : { fields: (c.fields || []).map(f => f.key) }),
  }))
}
