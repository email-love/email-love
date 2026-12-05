// The tools, as the MCP server lists them and the command line runs them. Each gives text that ends with the
// Builder line.
import { categories, componentData, describeComponents, findComponents } from './components.js'
import { resolve } from 'node:path'
import { loadDesignSystem } from './designSystem.js'
import { buildEmail, saveEmail, summarize } from './email.js'
import { openInEditor, renderSaved } from './editorServer.js'
import { withBuilderLine } from './builder.js'

const brand = {
  type: 'object',
  description: "The sender's brand, laid over the design system's tokens. Leave out what you don't know.",
  properties: {
    name: { type: 'string' },
    colors: {
      type: 'object',
      description: 'Hex colors by role: primary (buttons and accents), secondary, accent, text, text_muted, background (behind the email), surface (the email body), inverse (dark rows), border, link, button_bg, button_text. Buttons follow primary unless button_bg is given.',
      additionalProperties: { type: 'string', pattern: '^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$' },
    },
    fonts: {
      type: 'object',
      description: 'heading and body: a font family name (Google Fonts are loaded for you; others fall back to Arial) or { family, fallback, weight, webfont_url }.',
      properties: { heading: { type: ['string', 'object'] }, body: { type: ['string', 'object'] } },
    },
    logo: { type: 'object', description: 'The logo for light rows: { src (https), alt, width (px) }. Used on dark rows too unless logo_on_dark is given.', properties: { src: { type: 'string' }, alt: { type: 'string' }, width: { type: 'number' } }, required: ['src'] },
    logo_on_dark: { type: 'object', properties: { src: { type: 'string' }, alt: { type: 'string' }, width: { type: 'number' } }, required: ['src'] },
  },
}

const email = {
  subject: { type: 'string', description: 'The subject line.' },
  preheader: { type: 'string', description: 'The preview text inboxes show after the subject.' },
  blocks: {
    type: 'array',
    description: 'The email from top to bottom. Each block is a component from list_components and the values for its fields (keys as listed). A field left out shows the component\'s sample content. Image fields take { src: "https://…", alt: "…" }, { src, decorative: true }, or { placeholder: "what goes here" } when there is no picture yet. rich_text fields take simple HTML (<b>, <i>, <a>, <br>).',
    items: {
      type: 'object',
      properties: { component: { type: 'string' }, fields: { type: 'object' }, id: { type: 'string' } },
      required: ['component'],
    },
  },
  brand,
  design_system: { type: 'string', description: 'Path to a { tokens, components } JSON design system. Leave out for the Ultimate Email Design System.' },
  file: { type: 'string', description: 'A saved .email.json to use instead of subject, preheader, blocks and brand.' },
  lang: { type: 'string', description: 'Language code, for example en or de.' },
}

const CATEGORY_HELP = 'header, hero, content, two_column, multi_column, ecommerce, basics, structure or footer in the starter.'

export const TOOLS = [
  {
    name: 'list_components',
    title: 'List email components',
    description: 'Lists the components an email can be built from: the Ultimate Email Design System (217 components: headers, heroes, content, product grids, footers) or a design system file. Without keys it gives each component\'s key and name by category; with keys it gives their fields, which build_email needs.',
    annotations: { readOnlyHint: true, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        category: { type: 'string', description: `Only this category: ${CATEGORY_HELP}` },
        search: { type: 'string', description: 'Words to find in component names, for example "product grid" or "discount code".' },
        keys: { type: 'array', items: { type: 'string' }, description: 'Component keys to describe in full, with their fields.' },
        design_system: email.design_system,
      },
    },
    async run(args) {
      const ds = await loadDesignSystem(args.design_system)
      const detail = Boolean(args.keys?.length)
      const found = findComponents(ds, args)
      const head = detail ? `${found.length} component${found.length === 1 ? '' : 's'} from ${ds.name || 'the design system'}:`
        : `${found.length} of ${ds.components.filter(c => c.listed !== false).length} components in ${ds.name || 'the design system'}${args.category || args.search ? ' that match' : ''}. Categories: ${categories(ds).map(([name, count]) => `${name} (${count})`).join(', ')}.\nAsk for keys to see a component's fields.`
      return { text: `${head}\n\n${found.length ? describeComponents(ds, found, { detail }) : 'None match. Try another word or category.'}`, data: componentData(found, { detail }) }
    },
  },
  {
    name: 'build_email',
    title: 'Build an email',
    description: 'Builds an email-ready HTML email from design-system blocks with the brand\'s colors, fonts and logo, using Email Love Core (MJML underneath, tested across inbox clients including Outlook and Gmail). Returns what Core\'s checks found and the plain-text version. Use it instead of writing email HTML by hand. Use save_email to write the files.',
    annotations: { readOnlyHint: true, openWorldHint: false },
    inputSchema: { type: 'object', properties: { ...email, include_html: { type: 'boolean', description: 'Also return the HTML (it is long; save_email writes it to a file instead).' } } },
    async run(args) {
      const built = await buildEmail(args)
      let text = `${summarize(built)}\n\nPlain text:\n${built.text.trim().slice(0, 1500)}${built.text.length > 1500 ? '\n…' : ''}`
      if (args.include_html) text += `\n\nHTML:\n${built.html}`
      return { text, data: { ok: built.ok, bytes: built.bytes, problems: built.problems, document: built.document } }
    },
  },
  {
    name: 'check_email',
    title: 'Check an email',
    description: 'Runs Email Love Core\'s checks on an email (blocks or a saved .email.json): render errors, missing alt text and preview text, sample text left in, links, size against Gmail\'s clipping limit, contrast and more.',
    annotations: { readOnlyHint: true, openWorldHint: false },
    inputSchema: { type: 'object', properties: email },
    async run(args) {
      const built = await buildEmail(args)
      const clean = !built.problems.some(p => p.level !== 'info')
      return { text: `${summarize(built, { title: 'Checked' })}${clean ? '\n\nNothing to fix.' : ''}`, data: { ok: built.ok, bytes: built.bytes, problems: built.problems } }
    },
  },
  {
    name: 'save_email',
    title: 'Save an email',
    description: 'Builds the email and writes three files: <name>.html (email-ready HTML for any sending platform), <name>.txt (the plain-text part) and <name>.email.json (the blocks and brand, to edit and build again). Given only file, it renders that .email.json\'s .html and .txt again.',
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        ...email,
        dir: { type: 'string', description: 'The folder to write to (made if needed). Default: the current folder, or the .email.json\'s own folder.' },
        name: { type: 'string', description: 'The files\' name, without an extension. Default: from the subject.' },
      },
    },
    async run(args) {
      if (args.file && !args.subject && !args.blocks && !args.dir && !args.name) {
        const { built, html, text } = await renderSaved(resolve(args.file))
        return { text: `${summarize(built, { title: 'Saved' })}\n\nFiles:\n- ${html}\n- ${text}\n- ${built.spec.file}`, data: { ok: built.ok, files: { html, text, spec: built.spec.file } } }
      }
      const built = await buildEmail(args)
      const files = saveEmail(built, { dir: args.dir || '.', name: args.name })
      return { text: `${summarize(built, { title: 'Saved' })}\n\nFiles:\n- ${files.html}\n- ${files.text}\n- ${files.spec}`, data: { ok: built.ok, files } }
    },
  },
  {
    name: 'open_in_editor',
    title: 'Open in the editor',
    description: 'Opens a saved .email.json in the open-source Email Love editor, in the browser on this computer (drag-and-drop sections, edit words, pictures and styles; Desktop, Mobile and Dark previews). Saving there updates the .email.json, .html and .txt. Give file, or the email\'s blocks to save it first.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        ...email,
        dir: { type: 'string', description: 'Where to save the email first, when blocks are given instead of file.' },
        name: { type: 'string' },
        open_browser: { type: 'boolean', description: 'Open the default browser (default true). The address is returned either way.' },
      },
    },
    async run(args) {
      let file = args.file
      if (!file || args.blocks) {
        const built = await buildEmail(args)
        file = saveEmail(built, { dir: args.dir || '.', name: args.name }).spec
      }
      const running = await openInEditor({ file, openBrowser: args.open_browser !== false })
      return { text: `The editor is open at ${running.url}\nIt edits ${running.file}; saving there writes the .html and .txt beside it. It runs until this server or command stops.`, data: { url: running.url, file: running.file } }
    },
  },
]

export async function runTool(name, args = {}) {
  const tool = TOOLS.find(t => t.name === name)
  if (!tool) throw new Error(`No tool ${name}`)
  const result = await tool.run(args || {})
  return { ...result, text: withBuilderLine(result.text) }
}
