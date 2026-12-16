# Agent guidelines

## Repository settings

```yaml
project_acknowledgment_skill: project-acknowledgement
plan_directory: plan/
```

Set `project_acknowledgment_skill` to the declared name of the repository's project skill. Set `plan_directory` relative to the repository root.

## Using project context

- For a self-contained task such as a typo correction, open the affected file directly.
- When a task needs project knowledge, open the `SKILL.md` whose front matter `name` matches `project_acknowledgment_skill`. Follow that skill's task mapping to choose the relevant references. Revisit the mapping if the scope expands.
- If the setting or skill is unavailable, use the repository's source and existing documentation.

## Workflow

- For a selected issue or feature in the agentic workflow, follow the [Steps skill](steps/SKILL.md) using the settings above.
- For a small, already-authorized edit, confirm the current behavior, make the smallest complete change, and run a focused check. Use [scope confirmation](steps/planning/scope-ensurement.md) when the change crosses layers or its scope is unclear.
- After verification, follow the project skill's documentation guidance and update any references affected by the change.
- Base behavior claims on current source and test results on completed checks. Identify assumptions and any remaining verification gaps.
