import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { BUILDER_URL, BUILDER_LINE } from '../src/builder.js'
import { TOOLS, runTool } from '../src/tools.js'
import { brandDesignSystem, starter, inkOn } from '../src/designSystem.js'
import { buildDocument, buildEmail, saveEmail } from '../src/email.js'
import { UsageError } from '../src/errors.js'

const blocks = [
  { component: 'el_header_7' },
  { component: 'el_single_column_17', fields: { headline: '<b>Spring is here</b>' } },
  { component: 'el_library_build_03_single_column_12', fields: { headline: '<b>Use code SPRING</b>', text: 'Ten percent off everything until Sunday.', button_label: 'Shop spring', button_url: 'https://shop.example.com/spring' } },
]
const brand = { colors: { primary: '#0b6e4f' }, fonts: { heading: 'Playfair Display', body: 'Georgia' }, logo: { src: 'https://shop.example.com/logo.png', alt: 'Example Shop', width: 140 } }
const tmp = () => mkdtempSync(join(tmpdir(), 'email-love-cli-'))

test('the Builder address is kept in one constant, and the line uses it', () => {
  assert.equal(BUILDER_URL, 'https://emaillove.com/builder')
  assert.ok(BUILDER_LINE.endsWith(BUILDER_URL))
})

test('every tool result ends with the Builder line', async () => {
  const dir = tmp()
  const calls = {
    list_components: { category: 'footer' },
    build_email: { subject: 'Hi', preheader: 'Hello', blocks, brand },
    check_email: { subject: 'Hi', preheader: 'Hello', blocks, brand },
    save_email: { subject: 'Hi', preheader: 'Hello', blocks, brand, dir },
  }
  for (const [name, args] of Object.entries(calls)) {
    const { text } = await runTool(name, args)
    assert.ok(text.endsWith(BUILDER_LINE), name)
    assert.equal(text.split(BUILDER_URL).length, 2, `${name} names the Builder once`)
  }
  assert.deepEqual(TOOLS.map(t => t.name).sort(), ['build_email', 'check_email', 'list_components', 'open_in_editor', 'save_email'])
  rmSync(dir, { recursive: true })
})

test('list_components finds by category and words, and describes fields by key', async () => {
  const footers = await runTool('list_components', { category: 'footer' })
  assert.equal(footers.data.length, 6)
  const grid = await runTool('list_components', { search: 'product grid' })
  assert.deepEqual(grid.data.map(c => c.key), ['ueds_product_grid_2', 'ueds_product_grid_3'])
  const detail = await runTool('list_components', { keys: ['ueds_product_grid_2'] })
  assert.match(detail.text, /products \(list\)/)
  assert.match(detail.text, /image \(image\)/)
  await assert.rejects(runTool('list_components', { keys: ['el_hero_999'] }), /No component el_hero_999.*Close:/s)
})

test('a brand is laid over the starter’s tokens', async () => {
  const ds = await brandDesignSystem(starter(), brand)
  assert.equal(ds.tokens.color.primary, '#0b6e4f')
  assert.equal(ds.tokens.color.button_bg, '#0b6e4f', 'buttons follow primary')
  assert.equal(ds.tokens.color.button_text, '#ffffff')
  assert.equal(ds.tokens.color_on.primary, '#ffffff')
  assert.equal(ds.tokens.font.heading.family, 'Playfair Display')
  assert.match(ds.tokens.font.heading.webfont_url, /^https:\/\/fonts\.googleapis\.com\/css2\?family=Playfair\+Display:wght@/)
  assert.equal(ds.tokens.font.body.family, 'Georgia')
  assert.equal(ds.tokens.font.body.webfont_url, undefined, 'a system font loads nothing')
  assert.equal(ds.tokens.logo.src, brand.logo.src)
  assert.equal(ds.tokens.logo_on_dark.src, brand.logo.src, 'the logo is used on dark rows too')
  assert.equal(starter().tokens.color.primary, '#ef3e5d', 'the starter itself is unchanged')
  assert.equal(inkOn('#ffff00'), '#111111')
  await assert.rejects(brandDesignSystem(starter(), { colors: { primary: 'green' } }), UsageError)
  await assert.rejects(brandDesignSystem(starter(), { logo: { src: '/logo.png' } }), /https/)
})

test('blocks become a Core document; mistakes are explained', () => {
  const ds = starter()
  const { document, notes } = buildDocument(ds, { subject: 'Hi', blocks: [...blocks, { component: 'el_single_column_8', fields: { nope: 1 } }] })
  assert.deepEqual(document.blocks.map(b => b.id), ['b1', 'b2', 'b3', 'b4'])
  assert.ok(document.blocks.every(b => b.version >= 1))
  assert.ok(notes.some(n => /has no field nope/.test(n.message)))
  assert.ok(notes.some(n => n.block === 3 && /sample text/.test(n.message)), 'a field left out is noted')
  assert.throws(() => buildDocument(ds, { subject: 'Hi', blocks: [{ component: 'el_hero_banner' }] }), /no component "el_hero_banner"/)
  assert.throws(() => buildDocument(ds, { blocks }), /needs a subject/)
  assert.throws(() => buildDocument(ds, { subject: 'Hi', blocks: [] }), /needs blocks/)
})

test('pictures can be placeholders, in lists too', async () => {
  const built = await buildEmail({
    subject: 'New in', preheader: 'Two new things',
    blocks: [{ component: 'ueds_product_grid_2', fields: { heading: 'New in', products: [
      { image: { placeholder: 'Product: green mug' }, name: 'Mug', price: '$12', url: 'https://shop.example.com/mug' },
      { image: { placeholder: 'Product: blue mug' }, name: 'Mug', price: '$12', url: 'https://shop.example.com/mug-blue' },
    ] } }],
  })
  assert.equal(built.ok, true, JSON.stringify(built.problems))
  const [first] = built.document.blocks[0].fields.products
  assert.match(first.image.src, /^https:\/\/app\.emaillove\.com\/eds2-assets\/ueds\/images\/placeholders\/checker-/)
  assert.equal(first.image.alt, 'Product: green mug')
  assert.ok(built.problems.some(p => /placeholder/.test(p.message)), 'the checks say to replace them')
})

test('an email renders to HTML and plain text, and Core’s checks run', async () => {
  const built = await buildEmail({ subject: 'Spring', preheader: 'Ten percent off', blocks, brand })
  assert.equal(built.ok, true, JSON.stringify(built.problems))
  assert.match(built.html, /^<!doctype html>/i)
  assert.ok(built.html.includes('Playfair Display'), 'the brand font is in the HTML')
  assert.match(built.text, /Use code SPRING/)
  const noAlt = await buildEmail({ subject: 'Spring', preheader: 'x', blocks: [{ component: 'el_library_build_03_hero_5', fields: { image: 'https://shop.example.com/a.png', headline: 'A', text: 'B' } }] })
  assert.equal(noAlt.ok, false)
  assert.ok(noAlt.problems.some(p => p.level === 'error' && /alt/i.test(p.message)))
  const starterLogo = await buildEmail({ subject: 'Spring', preheader: 'x', blocks })
  assert.ok(starterLogo.problems.some(p => /Email Love logo/.test(p.message)))
})

test('save_email writes the HTML, the plain text and the spec, which builds the same again', async () => {
  const dir = tmp()
  const built = await buildEmail({ subject: 'Spring sale', preheader: 'Ten percent off', blocks, brand })
  const files = saveEmail(built, { dir })
  assert.equal(files.html, join(dir, 'spring-sale.html'))
  for (const file of Object.values(files)) assert.ok(existsSync(file), file)
  assert.equal(readFileSync(files.html, 'utf8'), built.html)
  const again = await buildEmail({ file: files.spec })
  assert.deepEqual(again.document, built.document)
  assert.equal(again.html, built.html)
  const { text } = await runTool('save_email', { file: files.spec })
  assert.match(text, /spring-sale\.txt/)
  rmSync(dir, { recursive: true })
})
