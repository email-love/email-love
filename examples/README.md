# Examples

Three emails built with [@email-love/cli](../packages/cli) from a short brief each. The brands are made up. Each folder has:

- `brief.md`: what was asked for
- `email.json`: the blocks, copy and brand the email was built from
- `email.html` and `email.txt`: the email and its plain-text part, rendered with Email Love Core

| Folder | |
| --- | --- |
| [sale](sale) | A four-day winter sale with a code and two products |
| [welcome](welcome) | The first email a new subscriber gets, with a first-order code |
| [newsletter](newsletter) | A monthly newsletter with a note and three links |

The pictures are gray placeholders that say what each one should show. Replace them with your own before sending. The footer's `{{ unsubscribe_url }}` stands for your sending platform's unsubscribe tag.

To build one again, or your own:

```sh
npx -y @email-love/cli check examples/sale/email.json
npx -y @email-love/cli save examples/sale/email.json --dir out
npx -y @email-love/cli open out/<name>.email.json
```

In this repository, `npm run examples -w @email-love/cli` renders all three.
