# Client-Side Issue Workflow Setup

Read this guide first. Set up the shared API configuration here, then choose the workflow that fits how you want to handle issues:

| Workflow | Use it when | Guide |
|---|---|---|
| Autonomous fixer | An AI coding agent will find, claim, fix, test, and submit issues through the API. | [Autonomous fixer](autonomous-fixer.md) |
| Manual log export | You want to export issue details to `issues-log.json` and give that file to an AI coding agent yourself. | [Log exporter](log-exporter.md) |

## 1. Get an API key

Ask an Admin to generate an AI Agent API key from **Admin & AI Keys** in the web dashboard. Use the scope that matches the workflow:

- **`READ_ONLY`** is sufficient for manual log export.
- **`READ_WRITE`** is required for the autonomous fixer because it claims and submits issues by changing their status.

Keep the key private. Do not commit it or paste it into issue comments, scripts, or agent reports.

## 2. Configure the environment

Create a `.env` file in the project root (or provide the same variables through the agent runtime):

```dotenv
BASE_URL=https://devapi.ywar.com/issuetracker
API_KEY=agt_YOUR_GENERATED_API_KEY
PROJECT_ID=ALL
STATUS=
PRIORITY=
LIMIT=50
```

| Variable | Value / default | Purpose |
|---|---|---|
| `BASE_URL` | `https://devapi.ywar.com/issuetracker` | API base URL; omit the trailing `/api`. |
| `API_KEY` | Required | Your `agt_...` key. Use `READ_ONLY` for export or `READ_WRITE` for autonomous fixing. |
| `PROJECT_ID` | `ALL` | Use `ALL` for manual export across projects, or set a specific project ID. The autonomous fixer should use the intended project's ID. |
| `STATUS` | Empty | Optional status filter: `OPEN`, `IN_PROGRESS`, `FIXED_READY_FOR_RETEST`, `CLOSED`, or `REOPENED`. |
| `PRIORITY` | Empty | Optional priority filter: `LOW`, `MEDIUM`, `HIGH`, or `CRITICAL`. |
| `LIMIT` | `50` | Results per page; valid range is 1–100. |

The API key is required for project lookup. To find a project ID, call `GET {BASE_URL}/api/projects` with `Authorization: Bearer {API_KEY}`. For example:

```bash
curl -H "Authorization: Bearer agt_YOUR_GENERATED_API_KEY" \
  https://devapi.ywar.com/issuetracker/api/projects
```

Choose the desired project's `id` from the response and set `PROJECT_ID` to it. Leave `PROJECT_ID=ALL` for a manual export of every project; the log exporter makes the authenticated project lookup itself.

## 3. Prepare the selected workflow

For the manual log exporter, install one supported runtime and its dependencies:

- Bun, or Node 18+ with `npm install dotenv` and `npx tsx` for the TypeScript script.
- Python 3 with `pip install requests python-dotenv` for the Python script.

Create `issues-log.ts` or `issues_log.py` in your project and copy the matching example from the [log exporter guide](log-exporter.md) into it.

For the autonomous fixer, provide the configured variables to the coding agent's runtime. The agent guide describes how it uses them; it does not ask the agent to create or edit `.env`.

Now continue with the workflow guide linked above.
