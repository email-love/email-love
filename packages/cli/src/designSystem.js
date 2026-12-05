// The design system an email is built from: the Ultimate Email Design System (Core's starter) or a { tokens,
// components } JSON file, with a brand's colors, fonts and logo laid over its tokens.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { coreSource } from './coreSource.js'
import { starterDesignSystem } from '@email-love/core/starter'
import { checkDesignSystem } from '@email-love/core/format'
import { UsageError } from './errors.js'

export const COLOR_ROLES = ['primary', 'secondary', 'accent', 'text', 'text_muted', 'background', 'surface', 'inverse', 'border', 'link', 'button_bg', 'button_text']
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i
const SYSTEM_FONTS = new Set(['arial', 'helvetica', 'georgia', 'times new roman', 'times', 'verdana', 'tahoma', 'trebuchet ms', 'courier new', 'courier', 'system-ui', 'sans-serif', 'serif', 'monospace'])

let starterCopy
export function starter() {
  starterCopy ||= starterDesignSystem()
  return starterCopy
}

const cache = new Map()
export async function loadDesignSystem(path) {
  if (!path) return starter()
  const file = resolve(path)
  if (cache.has(file)) return cache.get(file)
  let ds
  try {
    ds = JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    throw new UsageError(`Couldn't read the design system ${file}: ${error.message}`)
  }
  const { ok, problems } = await checkDesignSystem(ds)
  if (!ok) throw new UsageError(`The design system ${file} has problems:\n${problems.slice(0, 10).map(p => `- ${p.component ? `${p.component}: ` : ''}${p.message}`).join('\n')}`)
  cache.set(file, ds)
  return ds
}

// Google Fonts Core knows, with the weights each has ("Inter|s|123456789"). Core keeps the list in its source; it
// isn't one of the package's exports, so it's read from the file, and fonts are taken as Google fonts without it.
let googleFonts
async function googleFontWeights(family) {
  if (googleFonts === undefined) {
    googleFonts = null
    const entries = (await coreSource('edsGoogleFonts.mjs'))?.GOOGLE_FONT_ENTRIES
    if (entries) googleFonts = new Map(entries.map(entry => entry.split('|')).map(([name, , weights]) => [name.toLowerCase(), [...weights].map(w => Number(w) * 100)]))
  }
  if (!googleFonts) return [400, 700]
  return googleFonts.get(family.toLowerCase()) || null
}

async function fontToken(value, base, role) {
  if (!value) return base
  const font = typeof value === 'string' ? { family: value } : { ...value }
  if (!font.family || typeof font.family !== 'string') throw new UsageError(`brand.fonts.${role} needs a family`)
  const next = { ...base, ...font, fallback: font.fallback || base?.fallback || 'Arial' }
  if (font.webfont_url !== undefined || SYSTEM_FONTS.has(font.family.toLowerCase())) {
    if (SYSTEM_FONTS.has(font.family.toLowerCase()) && font.webfont_url === undefined) delete next.webfont_url
    return next
  }
  const weights = await googleFontWeights(font.family)
  if (!weights) {
    // Not a Google font Core knows: the email names it and falls back, with nothing to load it from.
    delete next.webfont_url
    return next
  }
  const wanted = [...new Set([400, 700, Number(next.weight) || 400])].filter(w => weights.includes(w))
  const use = wanted.length ? wanted : [weights[0]]
  if (!use.includes(Number(next.weight))) next.weight = use.includes(700) && role === 'heading' ? 700 : use[0]
  next.webfont_url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font.family).replace(/%20/g, '+')}:wght@${use.sort((a, b) => a - b).join(';')}&display=swap`
  return next
}

function luminance(hex) {
  let h = hex.slice(1)
  if (h.length === 3) h = [...h].map(c => c + c).join('')
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
// The ink that reads on a color: white or near-black, whichever has more contrast.
export function inkOn(hex) {
  const l = luminance(hex)
  return (1.05 / (l + 0.05)) >= ((l + 0.05) / 0.05) ? '#ffffff' : '#111111'
}

function imageToken(value, base, what) {
  if (!value) return base
  const logo = typeof value === 'string' ? { src: value } : { ...value }
  if (!/^https:\/\//.test(logo.src || '')) throw new UsageError(`${what}.src must be an https address (emails can't show local files)`)
  return { ...base, alt: logo.alt ?? base?.alt ?? '', ...logo }
}

/**
 * The design system with a brand laid over its tokens. brand: { name, colors: { primary, … }, fonts: { heading, body },
 * logo: { src, alt, width }, logo_on_dark }. A brand with a logo and no logo_on_dark uses its logo on dark rows too.
 */
export async function brandDesignSystem(ds, brand) {
  if (!brand || typeof brand !== 'object' || !Object.keys(brand).length) return ds
  const tokens = structuredClone(ds.tokens || {})
  const colors = brand.colors || {}
  for (const [role, value] of Object.entries(colors)) {
    if (!HEX.test(String(value))) throw new UsageError(`brand.colors.${role} must be a hex color like #1a2b3c, not ${JSON.stringify(value)}`)
  }
  if (Object.keys(colors).length) {
    tokens.color = { ...tokens.color, ...colors }
    if (colors.primary && !colors.button_bg) tokens.color.button_bg = colors.primary
    if (tokens.color.button_bg && !colors.button_text && (colors.primary || colors.button_bg)) tokens.color.button_text = inkOn(tokens.color.button_bg)
    tokens.color_on = { ...tokens.color_on }
    for (const role of Object.keys(colors)) if (role in (tokens.color_on || {}) || ['primary', 'secondary', 'accent', 'inverse'].includes(role)) tokens.color_on[role] = inkOn(colors[role])
  }
  if (brand.fonts) {
    tokens.font = { ...tokens.font }
    for (const role of ['heading', 'body']) tokens.font[role] = await fontToken(brand.fonts[role], tokens.font[role], role)
  }
  if (brand.logo) {
    tokens.logo = imageToken(brand.logo, tokens.logo, 'brand.logo')
    if (!brand.logo_on_dark) tokens.logo_on_dark = { ...tokens.logo_on_dark, ...tokens.logo }
  }
  if (brand.logo_on_dark) tokens.logo_on_dark = imageToken(brand.logo_on_dark, tokens.logo_on_dark, 'brand.logo_on_dark')
  return { ...ds, name: brand.name || ds.name, tokens }
}
