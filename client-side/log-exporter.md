# Manual Issue Log Exporter

Use this workflow when you want to export issue details yourself and give the resulting `issues-log.json` file to an AI coding agent. The scripts fetch and summarize issues; they do not fix or update them.

Before choosing this workflow, read the [Client-Side Issue Workflow Setup](setup.md). It explains the shared API configuration and helps you choose between manual export and the [autonomous fixer](autonomous-fixer.md).

## 1. TypeScript / Bun Script — `issues-log.ts`

Run with `bun run issues-log.ts` (also works with Node 18+: `npx tsx issues-log.ts`).

```typescript
// issues-log.ts — logs all issues and writes issues-log.json for the AI agent.
// Reads configuration from the environment; see docs/client-side/setup.md for shared setup instructions.
import 'dotenv/config';

const BASE_URL = process.env.BASE_URL ?? 'https://devapi.ywar.com/issuetracker';
const API_KEY = process.env.API_KEY ?? '';
const PROJECT_ID = process.env.PROJECT_ID ?? 'ALL'; // project UUID or 'ALL'
const STATUS = process.env.STATUS ?? '';             // optional filter, e.g. 'OPEN'
const PRIORITY = process.env.PRIORITY ?? '';         // optional filter, e.g. 'HIGH'
const LIMIT = Number(process.env.LIMIT ?? '50');     // issues per page (1-100)

interface Project { id: string; name: string; project_key: string; }
interface ProjectsResponse { projects: Project[]; }
interface IssuesResponse { total: number; issues: Issue[]; }
interface Issue {
  id: string; project_id: string; project_name?: string; project_key?: string;
  title: string; description: string; reproduction_steps: string;
  expected_result: string; actual_result: string;
  priority: string; status: string;
  assignee_name: string | null; created_at: string; updated_at: string;
}

async function fetchAllIssues(projectId: string): Promise<Issue[]> {
  const issues: Issue[] = [];
  let page = 1;
  let total = 0;
  do {
    const params = new URLSearchParams({ project_id: projectId, limit: String(LIMIT), page: String(page) });
    if (STATUS) params.set('status', STATUS);
    if (PRIORITY) params.set('priority', PRIORITY);

    const res = await fetch(`${BASE_URL}/api/issues?${params}`, {
      headers: { Authorization: `Bearer ${API_KEY}` }
    });
    if (res.status === 429) {
      const wait = Number(res.headers.get('Retry-After')) || 5;
      console.log(`Rate limited — waiting ${wait}s...`);
      await new Promise(r => setTimeout(r, wait * 1000));
      continue; // retry same page
    }
    if (!res.ok) throw new Error(`Failed to list issues (${res.status})`);

    const data = await res.json() as IssuesResponse;
    total = data.total;
    issues.push(...data.issues);
    page++;
  } while (issues.length < total);
  return issues;
}

async function main() {
  if (!API_KEY) throw new Error('API_KEY is missing from the environment.');

  // Resolve target projects
  let targets: Project[];
  if (PROJECT_ID !== 'ALL') {
    targets = [{ id: PROJECT_ID, name: PROJECT_ID, project_key: '' }];
  } else {
    const res = await fetch(`${BASE_URL}/api/projects`, { headers: { Authorization: `Bearer ${API_KEY}` } });
    const data = await res.json() as ProjectsResponse;
    targets = data.projects;
  }

  // Fetch all issues per project
  const log: Array<{ project: string; total: number; issues: Issue[] }> = [];
  for (const project of targets) {
    const issues = await fetchAllIssues(project.id);
    log.push({ project: project.name || project.id, total: issues.length, issues });
    console.log(`\n[${project.project_key || 'PROJECT'}] ${project.name || project.id} — ${issues.length} issue(s)`);
    for (const i of issues) {
      console.log(`  • [${i.priority}] ${i.status}  ${i.title}`);
      console.log(`    id: ${i.id}  assignee: ${i.assignee_name ?? 'unassigned'}  updated: ${i.updated_at}`);
    }
  }

  // Machine-readable log for the AI agent
  const outFile = 'issues-log.json';
  await Bun.write(outFile, JSON.stringify({ generatedAt: new Date().toISOString(), log }, null, 2));
  const grandTotal = log.reduce((sum, e) => sum + e.total, 0);
  console.log(`\nDone. ${grandTotal} issue(s) logged to ${outFile} — hand this file to the AI agent.`);
}

main().catch(err => { console.error(err.message); process.exit(1); });
```

---

## 2. Python Script — `issues_log.py`

Run with `python issues_log.py` (requires `pip install requests`).

```python
# issues_log.py — logs all issues and writes issues-log.json for the AI agent.
# Reads configuration from the environment; see docs/client-side/setup.md for shared setup instructions.

import json
import os
import time

import requests
from dotenv import load_dotenv

load_dotenv()  # loads the .env file

BASE_URL = os.getenv("BASE_URL", "https://devapi.ywar.com/issuetracker")
API_KEY = os.getenv("API_KEY", "")
PROJECT_ID = os.getenv("PROJECT_ID", "ALL")  # project UUID or 'ALL'
STATUS = os.getenv("STATUS", "")             # optional filter, e.g. 'OPEN'
PRIORITY = os.getenv("PRIORITY", "")         # optional filter, e.g. 'HIGH'
LIMIT = int(os.getenv("LIMIT", "50"))        # issues per page (1-100)


def fetch_all_issues(project_id):
    issues, page, total = [], 1, 0
    headers = {"Authorization": f"Bearer {API_KEY}"}
    while True:
        params = {"project_id": project_id, "limit": LIMIT, "page": page}
        if STATUS:
            params["status"] = STATUS
        if PRIORITY:
            params["priority"] = PRIORITY

        resp = requests.get(f"{BASE_URL}/api/issues", params=params, headers=headers)
        if resp.status_code == 429:
            wait = int(resp.headers.get("Retry-After", 5))
            print(f"Rate limited — waiting {wait}s...")
            time.sleep(wait)
            continue  # retry same page
        if resp.status_code != 200:
            raise SystemExit(f"Failed to list issues ({resp.status_code})")

        data = resp.json()
        total = data.get("total", 0)
        issues.extend(data.get("issues", []))
        if len(issues) >= total:
            break
        page += 1
    return issues


def main():
    if not API_KEY:
        raise SystemExit("API_KEY is missing from the environment.")

    # Resolve target projects
    if PROJECT_ID != "ALL":
        targets = [{"id": PROJECT_ID, "name": PROJECT_ID, "project_key": ""}]
    else:
        resp = requests.get(f"{BASE_URL}/api/projects", headers={"Authorization": f"Bearer {API_KEY}"})
        targets = resp.json()["projects"]

    # Fetch all issues per project
    log = []
    for project in targets:
        issues = fetch_all_issues(project["id"])
        log.append({"project": project["name"] or project["id"], "total": len(issues), "issues": issues})
        key = project["project_key"] or "PROJECT"
        name = project["name"] or project["id"]
        print(f"\n[{key}] {name} — {len(issues)} issue(s)")
        for i in issues:
            assignee = i.get("assignee_name") or "unassigned"
            print(f"  • [{i['priority']}] {i['status']}  {i['title']}")
            print(f"    id: {i['id']}  assignee: {assignee}  updated: {i['updated_at']}")

    # Machine-readable log for the AI agent
    out_file = "issues-log.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump({"generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S"), "log": log}, f, indent=2)
    grand_total = sum(entry["total"] for entry in log)
    print(f"\nDone. {grand_total} issue(s) logged to {out_file} — hand this file to the AI agent.")


if __name__ == "__main__":
    main()
```

---

## 3. Run It

```bash
# TypeScript / Bun
bun run issues-log.ts

# Python
python issues_log.py
```

Set the project and optional filters as described in the [shared setup guide](setup.md).

---

## 4. Hand Off the Log

After the run, `issues-log.json` contains every issue with its `id`, `project_id`, full reproduction context (`description`, `reproduction_steps`, `expected_result`, `actual_result`), `priority`, and `status`.

Attach or paste `issues-log.json` into your AI coding agent session and ask it to review and fix the listed issues. The log is an export of issue data; the agent will need the appropriate project context and permissions to make and submit fixes.
