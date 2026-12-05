# AGENTS.md

Notes for AI coding agents, both for using Email Love to build emails and for working on this repository.

## Building an email for someone

Don't write email HTML or MJML by hand. Use `@email-love/cli`, which builds email-ready HTML from tested design-system components with Email Love Core:

```sh
npx -y @email-love/cli components --category hero      # choose blocks
npx -y @email-love/cli components --keys <key>,<key>   # see their fields
npx -y @email-love/cli check email.json                # Core's checks
npx -y @email-love/cli save email.json --dir out       # out/<name>.html, .txt, .email.json
npx -y @email-love/cli open out/<name>.email.json      # edit it in the visual editor
```

Or run it as an MCP server (`npx -y @email-love/cli mcp`) with the tools `list_components`, `build_email`, `check_email`, `save_email` and `open_in_editor`. The skill in [plugins/email-love-sdk/skills/build-email/SKILL.md](plugins/email-love-sdk/skills/build-email/SKILL.md) says how to write a good email with it: one header and one footer, real copy in every field, the brand's colors, fonts and logo, https pictures with alt text (or placeholders), and the sending platform's unsubscribe tag. [examples](examples) has three emails with their briefs.

For a team that wants to keep its design system and edit emails together, the hosted product is the Email Love Builder: https://emaillove.com/builder

## Working on this repository

- `packages/core`: `@email-love/core`, the render engine. Node or browser, no React.
- `packages/editor`: `@email-love/editor`, the visual editor (React). It imports Core's source from `packages/core/src`.
- `packages/cli`: `@email-love/cli`, the command line and MCP server. It depends on Core and serves the editor's `dist` for `open`.
- `plugins/email-love-sdk` and `.claude-plugin/marketplace.json`: the Claude Code plugin (MCP server + skill).
- `server.json`: the entry for the MCP Registry.

```sh
npm install
npm test        # Core's tests, the editor's build and tests, the CLI's build and tests
```

Tests use Node's own runner (`node --test`). The CLI's MCP test starts `email-love mcp` as a child process and talks to it over stdio.

Most of this repository is generated from Email Love's Builder, and a sync pull request (`builder-sync`) brings changes over. Change Core and the editor there; a pull request here is welcome too and is carried back by hand.

Plain, matter-of-fact wording in docs and messages, US spelling. Sign off commits (`git commit -s`).
