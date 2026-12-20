# GrowMos Brain

One shared knowledge base for every GrowMos agent and Claude Code session. Agents read company knowledge, suggest changes, report questions they couldn't answer, and receive decisions. **Nothing an agent sends goes live until you approve it.**

- Admin page: `/admin/brain` (uses the normal admin login)
- API base: `https://www.growmos.com/api/brain` (use `www`: the bare domain redirects to `www`, and most clients drop the `Authorization` header when they follow a redirect to another host)
- Storage: the site's Neon database, tables prefixed `brain_`. They are created automatically on first use.

## Before first use (Vercel)

1. Make sure `AUTH_SECRET` and `ADMIN_PASSWORD` are set in the Vercel environment. The Brain refuses to run in production without them, because the admin login otherwise falls back to defaults that are in the source code.
2. Open `/admin/brain` → **Knowledge** → the import button, to load the 3 pillars and the company overview from the website.
3. **Agents** tab → add one agent per program (e.g. `outreach`, `claude-code`). Copy each key when it's shown; it isn't shown again.

## Connect Claude Code

```bash
claude mcp add --transport http --scope user growmos-brain https://www.growmos.com/api/brain/mcp \
  --header "Authorization: Bearer <claude-code key>"
```

Tools: `search_knowledge`, `read_doc`, `list_docs`, `propose_change`, `report_gap`, `my_decisions`, `update_decision`.

## Connect an agent (check-in loop)

Every 15 minutes, the agent calls:

```http
POST /api/brain/checkin
Authorization: Bearer <agent key>
Content-Type: application/json

{
  "since": 0,
  "summary": "Sent 18 emails, 2 replies, 1 meeting booked",
  "metrics": { "sent": 18, "replies": 2, "meetings": 1 },
  "gaps": [{ "question": "Do you offer refunds?", "context": "lead reply" }]
}
```

The response has:

- `docs`: documents changed after `since`. Save each one; for `{ "deleted": true }`, remove it.
- `cursor`: send it as `since` next time. If `more` is true, check in again straight away.
- `decisions`: instructions for this agent. Mark each one `acked` or `done` with `PATCH /api/brain/decisions { id, status, result }`.
- `reviewed_suggestions`: what happened to this agent's suggestions in the last 7 days.

Every field in the request is optional. `{}` is a valid check-in.

## Other endpoints (all need the agent key)

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/brain/search?q=…&limit=8` | Full-text search |
| GET | `/api/brain/docs?path=faq/refunds.md` | One document |
| GET | `/api/brain/docs?prefix=services/` | List documents |
| GET | `/api/brain/docs?since=42` | Changes after rev 42 |
| POST | `/api/brain/proposals` | `{ kind: "change", path, title, content, reason, base_version }` or `{ kind: "gap", question, context }` |
| GET | `/api/brain/proposals?status=pending` | This agent's suggestions |
| GET / PATCH | `/api/brain/decisions` | Open decisions / mark `acked` or `done` |

## Document paths

Lowercase letters, digits and dashes, up to 4 folders, ending in `.md`: `company/`, `services/`, `offers/`, `sales/`, `faq/`, `decisions/`. Every save keeps the previous version in history, and an old version can be restored from the admin page.

## Moving off Vercel later

The Brain is plain Postgres plus route handlers. To move it to a VPS, run this Next.js app there (the repo already has a Dockerfile) and point `DATABASE_URL` at the same or a copied database. Agents only need the new base URL.
