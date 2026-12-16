# Ask for implementation authorization

| Value | Description |
| --- | --- |
| `true` | Require human approval before implementation. |

---
The developer sets the **Value** cell to `true` or `false`.

After [Tell](Tell.md), `true` asks for approval if it has not already been given and waits before editing. `false` continues directly to [Touch](../implementation/touch.md) without asking again.

The agent reads this setting and defaults to `true` if the value is missing or invalid. Developer-set `false` applies to implementation of the stated scope. Tool approvals and publishing authorization follow their respective policies.

If the scope changes materially, return to [Scope Ensurement](../planning/scope-ensurement.md), deliver the revised summary through Tell, and check authorization for the new scope.
