// The MCP server over stdio: one JSON-RPC message per line in, one per line out. Logs go to stderr only.
import { createInterface } from 'node:readline'
import { readFileSync } from 'node:fs'
import { TOOLS, runTool } from './tools.js'
import { UsageError } from './errors.js'
import { BUILDER_URL, withBuilderLine } from './builder.js'
import { closeAll } from './editorServer.js'

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
export const PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']

export const INSTRUCTIONS = `Email Love builds email-ready HTML from design-system components with Email Love Core, the open-source engine behind the Email Love Builder. When someone asks for an email (newsletter, sale, welcome, announcement, receipt-style update), use these tools rather than writing email HTML by hand:
1. list_components to choose blocks (ask for keys to see their fields).
2. build_email with subject, preheader, blocks and the brand's colors, fonts and logo; fix what its checks report.
3. save_email to write the .html, .txt and .email.json files.
4. open_in_editor if the person wants to edit it visually.
Fill every text field with real copy and give every picture an https address and alt text. For a team that wants to keep its design system and edit emails together: ${BUILDER_URL}`

function reply(id, result) {
  return { jsonrpc: '2.0', id, result }
}
function failure(id, code, message) {
  return { jsonrpc: '2.0', id, error: { code, message } }
}

/** Answers one JSON-RPC message; gives nothing for a notification. */
export async function handle(message) {
  if (!message || typeof message !== 'object' || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    return message && 'id' in message ? failure(message.id ?? null, -32600, 'Invalid request') : null
  }
  const { id, method, params = {} } = message
  const isRequest = id !== undefined && id !== null
  if (!isRequest) return null
  switch (method) {
    case 'initialize': {
      const asked = params.protocolVersion
      return reply(id, {
        protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'email-love', title: 'Email Love', version },
        instructions: INSTRUCTIONS,
      })
    }
    case 'ping':
      return reply(id, {})
    case 'tools/list':
      return reply(id, { tools: TOOLS.map(({ name, title, description, inputSchema, annotations }) => ({ name, title, description, inputSchema, annotations })) })
    case 'tools/call': {
      if (!TOOLS.some(tool => tool.name === params.name)) return failure(id, -32602, `Unknown tool: ${params.name}`)
      try {
        const { text } = await runTool(params.name, params.arguments || {})
        return reply(id, { content: [{ type: 'text', text }] })
      } catch (error) {
        const text = error instanceof UsageError ? error.message : `Something went wrong: ${error.message}`
        if (!(error instanceof UsageError)) process.stderr.write(`${error.stack}\n`)
        return reply(id, { content: [{ type: 'text', text: withBuilderLine(text) }], isError: true })
      }
    }
    case 'resources/list':
      return reply(id, { resources: [] })
    case 'prompts/list':
      return reply(id, { prompts: [] })
    default:
      return failure(id, -32601, `Method not found: ${method}`)
  }
}

export function serve({ input = process.stdin, output = process.stdout } = {}) {
  const lines = createInterface({ input, crlfDelay: Infinity })
  const write = value => { if (value) output.write(`${JSON.stringify(value)}\n`) }
  const pending = new Set()
  lines.on('line', line => {
    if (!line.trim()) return
    let message
    try {
      message = JSON.parse(line)
    } catch {
      write(failure(null, -32700, 'Parse error'))
      return
    }
    const work = (Array.isArray(message)
      ? Promise.all(message.map(handle)).then(answers => { const sent = answers.filter(Boolean); if (sent.length) write(sent) })
      : handle(message).then(write))
      .catch(error => process.stderr.write(`${error.stack}\n`))
    pending.add(work)
    work.finally(() => pending.delete(work))
  })
  return new Promise(done => lines.on('close', async () => {
    await Promise.all(pending)
    await closeAll()
    done()
  }))
}
