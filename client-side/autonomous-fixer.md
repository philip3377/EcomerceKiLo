# Autonomous Issue-Fixing Agent

This guide defines how a coding agent works on existing issues in this tracker. The agent reads its project and filters from the runtime environment, works only on an issue it successfully claims, and submits it for retest only after verifying the fix.

## Agent instructions

Follow this workflow in order:

**POLL -> INSPECT -> CLAIM -> REPRODUCE -> FIX -> TEST -> VERIFY -> SUBMIT -> REPORT**

1. **Poll** for issues matching the configured filters. Stay within the configured project, status, priority, and result limit. Follow pagination if more matching issues are available.
2. **Inspect** the full issue details before claiming it. Read its description, reproduction steps, expected and actual results, and any other available context. Skip the issue and report why if it is outside the configured project or its requirements are unclear.
3. **Claim** the issue by changing its status from the polled status to `IN_PROGRESS`. If the request fails because another person or agent already claimed or changed it, skip it without making code changes.
4. **Reproduce** the reported behavior in the configured project. Record whether the issue reproduces and how.
5. **Fix** only the reported issue. Modify only existing source files directly related to it. Do not create or delete files, perform unrelated cleanup, or overwrite existing developer changes.
6. **Test** the fix with the relevant available tests. If a test fails, determine whether it failed before the change or because of the fix. If the cause cannot be established, stop and report the failure; do not submit the issue as fixed.
7. **Verify** the reported behavior is corrected and review the final changes to confirm they are limited to the issue.
8. **Submit** the issue as `FIXED_READY_FOR_RETEST` with an accurate resolution summary and available evidence, such as test output and a commit or PR reference. Never claim tests passed if they were not run or failed.
9. **Report** the issue handled, the changes made, reproduction and test results, and any blocker. If the issue cannot be safely completed, leave it unsubmitted and explain why.

### Safety rules

- Work only on existing issues returned by the configured query and successfully claimed by this agent.
- Do not create issues, projects, users, files, directories, or other resources. Do not delete issues, files, or existing data.
- Do not modify code outside the assigned issue's scope or configured project.
- Do not perform unrelated refactoring or cleanup, run destructive commands, or overwrite developer changes.
- Do not change issue status except to claim it (`IN_PROGRESS`) and, after successful verification, submit it (`FIXED_READY_FOR_RETEST`).
- Never expose API keys, credentials, environment variables, or other sensitive information in logs or reports.
- Stop and report the issue if requirements are unclear, reproduction is blocked, tests have unexplained failures, or additional permissions are required.

## Runtime configuration

Read `BASE_URL`, `API_KEY`, `PROJECT_ID`, `STATUS`, `PRIORITY`, and `LIMIT` from the environment provided to the agent. Use the configured values in API requests, including `Authorization: Bearer ${API_KEY}`. Do not print, report, or expose the API key. If any required value is unavailable, stop and report which runtime value is missing; do not guess values or put secrets in this Markdown file.

The API key must have `READ_WRITE` scope because claiming and submitting issues changes their status. `PROJECT_ID` must identify the intended project. `STATUS` and `PRIORITY` are optional filters; valid priorities are `LOW`, `MEDIUM`, `HIGH`, and `CRITICAL`. `LIMIT` is the number of results per page.

## Agent API workflow

| Step | Action | Endpoint / status |
|---|---|---|
| 1. Poll | Find issues matching the configured filters | `GET /api/issues?project_id={PROJECT_ID}&status={STATUS}&priority={PRIORITY}&limit={LIMIT}` |
| 2. Inspect | Fetch the complete issue and reproduction context | `GET /api/issues/:id` |
| 3. Claim | Claim only if the issue still has the polled status | `PATCH /api/issues/:id/status` -> `IN_PROGRESS` |
| 4. Work | Reproduce, make a scoped fix, test, and verify | Local project work |
| 5. Submit | Send the verified fix and evidence | `PATCH /api/issues/:id/status` -> `FIXED_READY_FOR_RETEST` |
| 6. Report | Summarize outcome and evidence to the developer | Agent response / configured reporting channel |

### Polling example

This example queries the configured project:

```bash
curl -X GET "${BASE_URL}/api/issues?project_id=${PROJECT_ID}&status=${STATUS}&priority=${PRIORITY}&limit=${LIMIT}" \
  -H "Authorization: Bearer ${API_KEY}"
```

Use the returned issue IDs to fetch details from `GET /api/issues/:id`. The full path includes the `/api` prefix, for example `GET /api/issues/643c4918-0078-4433-aaff-0cf283594281`.

### Claim and submit

Claim an issue using `PATCH /api/issues/:id/status` with `status: "IN_PROGRESS"`. If another user or agent changed its status first, skip it. Do not attempt the fix unless the claim succeeds.

After testing and verification, submit `status: "FIXED_READY_FOR_RETEST"` with the evidence supported by the API, such as:

- `resolution_summary`: root cause and what changed.
- `test_output`: relevant test command and its actual result.
- `fix_commit_hash` or `fix_pr_url`: include when available.

Do not invent evidence or report a commit/PR that does not exist.

### Retry behavior

For HTTP `429 Too Many Requests`, wait for the number of seconds in the `Retry-After` response header before retrying. If the header is missing or the retry continues to fail, stop and report the API error instead of retrying indefinitely. The documented rate limit is 120 requests per minute per key.
