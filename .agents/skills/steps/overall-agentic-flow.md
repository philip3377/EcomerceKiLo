# Overall Agentic Flow

Start with a selected task from the user or orchestration run. Load the active workspace instructions and the minimum context needed to trace the task. For a small, already-authorized edit, keep planning and verification proportional to the change.

| Step | Actions in order | Output for the next step |
| --- | --- | --- |
| 1. Understanding Step | [How the project works](understanding/how.md) → [Why the affected code exists](understanding/why.md) | A source-backed description of the current behavior and its purpose. |
| 2. Planning Step | [What](planning/what.md) → [Where](planning/where.md) → [How](planning/how.md) → [Scope Ensurement](planning/scope-ensurement.md) | A Markdown implementation plan saved in `plan_directory` before the Permission Request Step. |
| 3. Permission Request Step | [Tell](permission-request/Tell.md) → [Ask](permission-request/Ask.md) | Tell delivers the scope summary. Ask reads the developer's **Value** in `Ask.md` to decide whether to request approval or proceed. |
| 4. Implementation Step | [Touch](implementation/touch.md) | A scoped diff that implements the approved fix or feature. |
| 5. Testing Step | [Run focused checks and update affected documentation](testing/test.md) | Test results and applicable documentation reflect the change. |
| 6. Deploy Step | [Deliver the change for review](deploy/pull-request.md) when requested or authorized | The reviewer receives the change and decides whether to merge. Local-only runs hand back the verified diff and results. |

If a check fails, distinguish a defect in the change from an unrelated failure or a blocked environment. Revisit the Implementation Step for an in-scope defect. If correcting it changes the approved scope materially, return to the Planning Step and the Permission Request Step. Carry any remaining evidence gaps into the handoff.
