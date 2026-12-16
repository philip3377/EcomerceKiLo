# Confirm the scope

Use the findings from What, Where, and How to define the edit boundary.

- For a bug, identify the code and specific functions or ranges to correct, affected dependencies, and adjacent behavior to preserve.
- For a feature, identify the code to add, where it belongs, the existing files and dependencies to update, and the areas outside the requested change.
- Tie each proposed edit to the selected task, observed behavior, or verified dependency. Mark uncertainty explicitly and consult the newly affected area's instructions if the evidence brings another layer into scope.

As the final action of the Planning Step, save the implementation plan as `<task-id>.md` in `plan_directory` under the repository root. Use the configured path or the [Steps skill default](../SKILL.md). Create the directory if needed, and use a short descriptive filename if the task has no identifier.

Include the task identifier when available, current evidence, goal and acceptance checks, files and symbols to edit, dependencies and boundaries, implementation order, and verification plan.

If different interpretations would materially change the result and available evidence cannot resolve them, ask one focused question. Once the scope is confirmed and the Markdown plan is saved, begin the Permission Request Step with [Tell](../permission-request/Tell.md).
