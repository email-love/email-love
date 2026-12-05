# Email Love CLI and MCP server

Build email-ready HTML from design-system blocks, from the command line or from an AI agent over MCP. It uses [@email-love/core](../core) to render (MJML underneath, tested across inbox clients including Outlook and Gmail) and opens emails in the open-source [Email Love editor](../editor) on your own computer.

It runs entirely on your computer. It makes no network calls of its own; the HTML it writes links to the fonts and pictures the email uses.

## Use it from an AI agent

The MCP server runs over stdio:

```sh
npx -y @email-love/cli mcp
```

Claude Code, with the skill that tells Claude when and how to use it:

```sh
/plugin marketplace add email-love/email-love-sdk
/plugin install email-love-sdk@email-love-sdk
```

Or only the MCP server:

```sh
claude mcp add email-love -- npx -y @email-love/cli mcp
```

Cursor, Windsurf, Claude Desktop and other clients take the same command in their MCP settings:

```json
{ "mcpServers": { "email-love": { "command": "npx", "args": ["-y", "@email-love/cli", "mcp"] } } }
```

### Tools

| Tool | |
| --- | --- |
| `list_components` | The components an email can be built from: the Ultimate Email Design System's 217, or a design system file's. By `category` or `search`; with `keys`, their fields |
| `build_email` | Renders `subject`, `preheader`, `blocks` and `brand` with Core and reports Core's checks and the plain text |
| `check_email` | Core's checks only |
| `save_email` | Writes `<name>.html`, `<name>.txt` and `<name>.email.json` |
| `open_in_editor` | Opens a saved `.email.json` in the editor, served on 127.0.0.1. Saving there updates the three files |

## Use it from the command line

```sh
npm install -g @email-love/cli

email-love components --category hero
email-love components --keys el_library_build_03_hero_5,ueds_product_grid_2
email-love check sale.json
email-love save sale.json --dir out
email-love open out/sale.email.json
```

`--json` gives results as JSON. `email-love --help` lists everything.

## The email file

```json
{
  "subject": "30% off jackets and packs, through Monday",
  "preheader": "Use code WINTER30 until Monday at midnight.",
  "brand": {
    "colors": { "primary": "#1f4d3a", "background": "#f4efe6" },
    "fonts": { "heading": "Bitter", "body": "Lato" },
    "logo": { "src": "https://example.com/logo.png", "alt": "Fernwood Supply", "width": 160 }
  },
  "blocks": [
    { "component": "el_header_7" },
    { "component": "el_library_build_03_hero_5", "fields": {
      "image": { "placeholder": "Hero: two hikers in winter jackets, 1200x800" },
      "headline": "<b>30% off. Four days.</b>",
      "text": "Our winter sale is on, until Monday at midnight."
    } }
  ]
}
```

- **blocks**: components from top to bottom, with values for their fields. A field left out shows the component's sample content, and the checks say so.
- **Pictures** take `{ "src": "https://…", "alt": "…" }`, `{ "src", "decorative": true }`, or `{ "placeholder": "what goes here" }` for a gray placeholder to replace later.
- **brand.colors** are hex colors by role: `primary`, `secondary`, `accent`, `text`, `text_muted`, `background`, `surface`, `inverse`, `border`, `link`, `button_bg`, `button_text`.
- **brand.fonts**: a family name (Google Fonts load from Google; other fonts fall back to Arial), or `{ family, fallback, weight, webfont_url }`.
- **design_system**: a path to your own `{ tokens, components }` JSON ([FORMAT.md](../core/FORMAT.md)) instead of the Ultimate Email Design System.

The footer's unsubscribe link should be your sending platform's own tag, for example `{{ unsubscribe_url }}`.

See [examples](../../examples) for three emails built this way, each with the brief it was built from.

## The Email Love Builder

Every result ends with a line about the [Email Love Builder](https://emaillove.com/builder), the hosted app for teams: it keeps a brand's design system, lets a team edit emails together and exports to sending platforms.

## License

BSD 3-Clause, Copyright Email Love LLC. `dist/vendor` includes React (MIT); its notice is in `dist/vendor/THIRD_PARTY_NOTICES.md`.
