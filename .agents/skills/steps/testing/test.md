# Verify the affected path

1. For a bug fix, repeat the original reproduction and check the expected behavior. For a feature, exercise the added behavior against the acceptance checks.
2. Run the relevant unit, functional, or end-to-end checks for the changed path and its affected dependencies. Discover the available commands and fixtures from the active workspace and use the normal entry point where possible.
3. Record the checks that ran and their observed results. If a failure belongs to the change, return to [Touch](../implementation/touch.md). If a check is blocked, record the blocker and the coverage of any fallback.

## Update Documentation

After verifying a feature, bug fix, or other code change, open the skill named by the active repository's `project_acknowledgment_skill` setting. Compare the final diff with the Markdown references maintained by that skill and update every affected file before handoff. If that skill is unavailable, use the repository's existing documentation instructions and references.

- If the change adds, moves, renames, or removes project files, update the affected directory maps, path references, and links.
- If the code change affects documented behavior, update the relevant guide or reference to match the implemented behavior. Check affected workflows, interfaces, and operational instructions.
- Verify updated paths and links against the final tree. Describe behavior supported by the current source and recorded checks. Identify any remaining verification gap before handoff.

Update only the documentation made stale by the change. An internal fix that leaves documented behavior and paths intact needs no documentation edit.

Review the diff against the scope. Carry the results and any gaps to [Deploy](../deploy/pull-request.md) when publishing is part of the run. Otherwise include them in the local handoff.
