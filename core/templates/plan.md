# Technical Plan: `<Work Title>`

- **Work ID:** `<YYYYMMDD-slug>`
- **Track:** `SDD Light` | `SDD Full`
- **Spec Reference:** `./spec.md` *(or `Inline (SDD Light)`)*
- **UI Mockup Reference:** `None` *(or approved `./scratch/mockup-<screen>.html`)*
- **Base Branch:** `main` *(or user-selected base branch)*
- **Execution Mode:** `Autonomous` | `Supervised`
- **Approval Status:** `Pending Approval` | `Approved`
- **Approved At:** `<YYYY-MM-DD HH:MM or Pending>`

## Scope & Acceptance Criteria *(Use in `SDD Light` only; in `SDD Full`, see `./spec.md`)*
- **In Scope / Out of Scope:** `<concise summary>`
- **AC-01:** `<verifiable criterion>` (`unit` / `integration` / `build`)

## Technical Approach
Concise overview of architecture, module decomposition, and implementation strategy (following the kit's `references/engineering-standards.md` — e.g., `core/references/`, `.github/references/`, `.claude/references/`, or Antigravity plugin `references/`).

## Security & Production Readiness *(When applicable)*
- **In-App Controls:** `<AuthN/AuthZ, input validation, parameterized queries, error/PII hygiene>`
- **Perimeter / Ops Recommendations:** `<rate limiting, CORS, security headers, timeouts, pagination, structured logs>`

## Target Files (Scope Contract)
> Only these files should be created or modified during execution (unless explicitly justified).

| Action | File Path | Responsibility |
| :--- | :--- | :--- |
| `CREATE` | `<path/to/new-file>` | `<responsibility>` |
| `MODIFY` | `<path/to/existing-file>` | `<what changes>` |
| `TEST` | `<path/to/test-file>` | `<ACs covered>` |

## AI-TDD & Verification Strategy
- **Scoped Test Command:** `<fast command used during the Red -> Green loop>`
- **Final Verification Commands:** `<full suite / lint / build / scan-secrets>`

## Tasks (Executable Checklist)
> Execute in order using **AI-TDD** (Test → Implement → Verify), checking `[x]` only after real evidence.

- [ ] **T-01** — `<short description>` (`Covers: AC-01` | `Deps: none` | `Target: <files>` | `Verify: <test>`)
- [ ] **T-02** — `<short description>` (`Covers: AC-02` | `Deps: T-01` | `Target: <files>` | `Verify: <test>`)
- [ ] **T-FINAL** — Run `sdd-verify` (`reviewer` in `SDD Light`; `scope-guard` + `reviewer` in `SDD Full`) and full verification.

## Risks & Mitigations
- **Risk 1:** impact and mitigation.

## ADRs Required
- `None` *(or link to `docs/adr/XXXX-...md`)*
