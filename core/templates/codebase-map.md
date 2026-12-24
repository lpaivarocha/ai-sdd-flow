# Codebase Map

> **Token Efficiency Rule:** keep this file under **150 lines**. Update only when core structure, entrypoints, or commands change.

- **Last Updated:** `<YYYY-MM-DD>`
- **Stack:** `<concise-stack>`

## Directory Layout
```text
<root>/
├── src/                # <main responsibility>
├── tests/              # <test layout>
└── docs/               # Living documentation (project/, adr/)
```

## Key Entrypoints
- `<path/to/main>` — application entrypoint.
- `<path/to/config>` — primary configuration / DI / routing.

## Core Modules
| Module / Path | Responsibility | Key Files |
| :--- | :--- | :--- |
| `<path>` | `<what it does>` | `<key-files>` |

## Fast Commands (Token-Friendly)
- **Build:** `<cmd>`
- **Scoped Test:** `<filtered-test-cmd>`
- **Full Test:** `<cmd>`
- **Lint:** `<cmd>`

## Known Hotspots / Gotchas
- `<sensitive area or non-obvious convention that prevents AI mistakes>`
