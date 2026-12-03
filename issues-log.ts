// log-issues.ts — logs all issues and writes issues-log.json for the AI agent.
// Reads BASE_URL and API_KEY from your .env file (Bun loads .env automatically; Node: npm install dotenv).
import 'dotenv/config';

const BASE_URL = process.env.BASE_URL ?? 'https://devapi.ywar.com/issuetracker';
const API_KEY = process.env.API_KEY ?? '';
const PROJECT_ID = process.env.PROJECT_ID ?? 'ALL'; // project UUID or 'ALL'
const STATUS = process.env.STATUS ?? '';             // optional filter, e.g. 'OPEN'
const PRIORITY = process.env.PRIORITY ?? '';         // optional filter, e.g. 'HIGH'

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
    const params = new URLSearchParams({ project_id: projectId, limit: '50', page: String(page) });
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
  if (!API_KEY) throw new Error('API_KEY missing — add it to your .env file.');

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
