# UI Mockup Guide (Progressive Disclosure)

> Read this guide **only** when a work involves a **new UI screen or major frontend redesign** and the user agrees to validate a mockup before implementation.

## Objective
Quickly validate layout, visual hierarchy, primary actions, and critical UI states with the user **before** writing production code — using the approved prototype as a concrete visual reference for `sdd-implement`.

## Default Format: Self-Contained Static HTML Prototype
1. **Location:** save at `.ai-works/<YYYYMMDD-slug>/scratch/mockup-<screen>.html` *(gitignored; archived with the work on optional `close`)*.
2. **Self-contained:** single HTML file with minimal inline CSS/JS, zero required external dependencies, and no real API calls (use realistic mock data).
3. **Critical States Switcher:** include a compact top bar allowing the user to toggle and inspect essential states:
   - `default` (happy path with realistic data)
   - `loading` (skeleton or loading indicator)
   - `empty` (empty state with clear CTA)
   - `error` (error message and recovery action)
4. **Basic responsiveness:** ensure clean readability on desktop and mobile when applicable.

## Allowed Alternatives (User Choice)
- **ASCII / Markdown Wireframe:** for simple screens, modals, or quick field layout checks, save at `.ai-works/<YYYYMMDD-slug>/scratch/mockup-<screen>.md` or display inline in chat.
- **External Reference:** if the user already provides Figma, screenshots, or an existing design, do not duplicate the mockup — record the reference directly in `plan.md`.

## Golden Rules
- **Disposable visual contract:** the mockup aligns layout and behavior — never replicate the project's full framework inside it. In `sdd-implement`, build clean production code following the repository's real design system and architecture.
- **Non-blocking:** always offer as a suggestion; if the user prefers to skip, proceed directly to `spec.md`/`plan.md`.
- **Link in plan:** once validated by the user, record the path (e.g., `./scratch/mockup-<screen>.html`) under `UI Mockup Reference` in `plan.md`.
