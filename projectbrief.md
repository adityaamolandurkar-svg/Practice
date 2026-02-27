# Project Brief: COBOL Migration Hackathon

## Overview
This project involves migrating a legacy COBOL codebase to a modern web-based application using Claude Code as the primary AI-assisted development tool. The repository is hosted at:

**https://github.com/Cognizant-Learning/Vibecodingcobol-code-migration.git**

---

## Mission Roadmap

### Pre-Mission: Base Camp *(15 mins)*
Get your environment ready. Always start a Claude Code session by loading your SPEC and existing files.

**Pre-requisites:**
1. Clone your Hackathon Repo: `https://github.com/Cognizant-Learning/Vibecodingcobol-code-migration.git`
2. Open the project folder in your terminal
3. Start a Claude Code session: `claude`
4. Load your project brief by referencing the `projectbrief.md` file in your opening message
5. Confirm Claude has understood the legacy code structure before proceeding

---

### Mission 1: Camp Setup & Compass Calibration *(25 mins)*
**Primary Claude Code Feature:** `/init`, `CLAUDE.md`, Conversational Coding, `/model`

Launch the Claude Code REPL and establish your base rules. Use `/init` to bootstrap project memory, then ensure your repo has a clear `CLAUDE.md` (project instructions Claude loads every session). Use Conversational Coding to ask Claude to walk you through the legacy codebase — identify key programs, data structures, and business rules. Optionally set your session model with `/model`.

---

### Mission 2: The Cartographer's Recon *(30 mins)*
**Primary Claude Code Feature:** Plan Mode (read-only) → SPEC only

Enter Plan Mode (read-only safety). In this mode Claude can explore, read, grep, and propose a plan without editing files — perfect for mapping legacy functionality to modern UI equivalents. Ask Claude to identify every input, output, calculation, and workflow in the legacy code and translate them into a structured feature specification.

---

### Mission 3: The Quartermaster's Runbook *(30 mins)*
**Primary Claude Code Feature:** Plan Mode → BUILD PLAN only, `/compact`

Still in planning mindset, forge the "quest steps": create `Plan.md` with phased migration tasks + per-task "done means" checks — covering data model extraction, UI component mapping, business logic porting, and browser validation. Use `/compact` if the session grows and you need to compress context while keeping key decisions.

---

### Mission 4: The Forge of Many Hands *(45 mins)*
**Primary Claude Code Feature:** Agentic Build + Subagent Crew, `/rewind`, `/agents`

Switch out of Plan Mode and let Claude execute. Build incrementally — port business logic first, then scaffold the UI, then wire up data flows and validate parity with the original legacy behaviour. Use Checkpointing as your "time-turner": `/rewind` (or `Esc Esc`) to restore code and/or conversation when things drift. Then unleash Subagents via `/agents`: create or use specialist agents (e.g., Legacy Analyst, UI Builder, Logic Validator, Doc-scribe) so tasks run in parallel with isolated context.

---

### Mission 5: The Wizard's Encore *(30 mins)*
**Primary Claude Code Feature:** Creative Freedom, innovation subagent, `/rewind`

Now you're the inventor: add one or two standout enhancements beyond a straight migration — e.g., a responsive mobile layout, accessibility improvements, data visualisation of legacy outputs, input validation with clear error messaging, or a migration audit trail. Spawn a dedicated innovation subagent to brainstorm options without polluting the main thread. Keep it shippable by relying on `/rewind` when experiments go sideways.

---

### Mission 6: The Artificer's Arsenal *(20 mins)*
**Primary Claude Code Feature:** Plugins, Hooks & Skills

Now supercharge your workflow:

- **Plugins:** Connect Claude Code to an external tool or data source relevant to your migration — e.g., a legacy data file reader via MCP, a schema validation plugin, or a database connector for migrated records.
- **Hooks:** Wire up at least one automation hook — e.g., auto-run linting after every file save, trigger regression tests post-edit, or log all migration changes to a changelog.
- **Skills:** Package one reusable workflow as a named Skill — e.g., a "legacy function port checklist" or "generate migration regression tests" skill that can be invoked on demand in future sessions.

Document all three in your `prompts.md`, including what each does and why you chose it.

---

## Summary Table

| Mission | Time | Focus | Key Feature |
|---|---|---|---|
| Pre-Mission | 15 mins | Environment setup | Clone, `claude`, load brief |
| Mission 1 | 25 mins | Camp Setup & Calibration | `/init`, `CLAUDE.md`, `/model` |
| Mission 2 | 30 mins | Recon & SPEC | Plan Mode (read-only) |
| Mission 3 | 30 mins | Build Plan | Plan Mode, `Plan.md`, `/compact` |
| Mission 4 | 45 mins | Agentic Build | `/agents`, `/rewind`, subagents |
| Mission 5 | 30 mins | Creative Enhancements | Innovation subagent, `/rewind` |
| Mission 6 | 20 mins | Plugins, Hooks & Skills | MCP, hooks, named skills |

**Total estimated time: ~3 hours**
