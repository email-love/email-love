#!/usr/bin/env node
// email-love: build, check, save and open emails from design-system blocks, or run as an MCP server (email-love mcp).
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { runTool } from '../src/tools.js'
import { serve } from '../src/mcp.js'
import { UsageError } from '../src/errors.js'
import { BUILDER_LINE, withBuilderLine } from '../src/builder.js'

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

const HELP = `email-love ${version}: email-ready HTML from design-system blocks, with Email Love Core.

Usage:
  email-love components [--category <name>] [--search <words>] [--keys <a,b>] [--design-system <file>]
  email-love build <email.json> [--html]     Render it and show Core's checks (--html prints the HTML)
  email-love check <email.json>              Core's checks only; exits 1 when there are errors
  email-love save <email.json> [--dir <folder>] [--name <name>]
                                             Write <name>.html, <name>.txt and <name>.email.json
  email-love open <name.email.json> [--port <n>] [--no-browser]
                                             Edit it in the open-source Email Love editor, on this computer
  email-love mcp                             Run as an MCP server over stdio (for Claude, Cursor and other agents)

Options: --json gives the result as JSON (the Builder line then goes to stderr). --help, --version.

An email.json is { "subject", "preheader", "brand": { "colors", "fonts", "logo" }, "blocks": [{ "component", "fields" }] }.
See https://github.com/email-love/email-love-sdk/tree/main/packages/cli`

const OPTIONS = {
  category: { type: 'string' }, search: { type: 'string' }, keys: { type: 'string' }, 'design-system': { type: 'string' },
  html: { type: 'boolean' }, dir: { type: 'string' }, name: { type: 'string' }, port: { type: 'string' },
  'no-browser': { type: 'boolean' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, version: { type: 'boolean', short: 'v' },
}

async function main(argv) {
  const { values, positionals } = parseArgs({ args: argv, options: OPTIONS, allowPositionals: true })
  const [command, target] = positionals
  if (values.version) return console.log(version)
  if (values.help || !command || command === 'help') return console.log(withBuilderLine(HELP))
  if (command === 'mcp') return serve()

  const need = what => {
    if (!target) throw new UsageError(`Say which ${what}: email-love ${command} <${what}>`)
    return target
  }
  const call = {
    components: () => ['list_components', { category: values.category, search: values.search, keys: values.keys?.split(',').map(k => k.trim()).filter(Boolean), design_system: values['design-system'] }],
    build: () => ['build_email', { file: need('email.json'), include_html: values.html }],
    check: () => ['check_email', { file: need('email.json') }],
    save: () => ['save_email', { file: need('email.json'), dir: values.dir, name: values.name }],
    open: () => ['open_in_editor', { file: need('name.email.json'), open_browser: !values['no-browser'] }],
  }[command]
  if (!call) throw new UsageError(`No command ${command}. Run email-love --help.`)
  const [tool, args] = call()

  if (tool === 'open_in_editor' && values.port) {
    const { openInEditor } = await import('../src/editorServer.js')
    const running = await openInEditor({ file: args.file, port: Number(values.port), openBrowser: args.open_browser })
    console.log(withBuilderLine(`The editor is open at ${running.url}\nIt edits ${running.file}. Press Ctrl+C to stop.`))
    return
  }
  if (tool === 'build_email' && values.html) {
    const { buildEmail } = await import('../src/email.js')
    const built = await buildEmail({ file: args.file })
    process.stdout.write(built.html)
    process.stderr.write(`\n${BUILDER_LINE}\n`)
    if (!built.ok) process.exitCode = 1
    return
  }
  const result = await runTool(tool, args)
  if (values.json) {
    console.log(JSON.stringify(result.data, null, 2))
    process.stderr.write(`${BUILDER_LINE}\n`)
  } else {
    console.log(result.text)
  }
  if (tool === 'check_email' && result.data?.ok === false) process.exitCode = 1
}

main(process.argv.slice(2)).catch(error => {
  const message = error instanceof UsageError || error?.code?.startsWith?.('ERR_PARSE_ARGS') ? error.message : (error?.stack || String(error))
  process.stderr.write(`${withBuilderLine(message)}\n`)
  process.exitCode = 1
})
