---
name: steps
description: Run a selected software bug fix or feature through understanding, scope planning, authorization, implementation, verification, and handoff.
---

# Agentic workflow steps

Start with the [Overall Agentic Flow](overall-agentic-flow.md). Open the instructions for the current step as needed.

Use the task brief, the active workspace's instructions, and the run's available tools and permissions as inputs. Discover repository conventions, test commands, and delivery workflows from the active workspace. Carry verified facts, assumptions, approvals, and remaining gaps between steps.

Read repository-specific settings from the routing file identified by the workspace instructions. Use the task mapping in the skill named by `project_acknowledgment_skill` to select project references. If the setting or skill is unavailable, use the workspace source and documentation. When `plan_directory` is unset, use `plan/` relative to the repository root.

Keep investigation and planning notes in the internal task context. In the Permission Request Step, use Tell to share the what, where, and how of the proposed change, then use Ask to check or obtain approval. Use the run's requested handoff for the result and relevant verification evidence.
