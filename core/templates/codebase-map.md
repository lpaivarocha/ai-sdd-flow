# Codebase Map

> **Regra de Economia de Tokens:** mantenha este arquivo abaixo de **150 linhas**. Atualize apenas quando a estrutura principal, entrypoints ou comandos mudarem.

- **Last Updated:** `<YYYY-MM-DD>`
- **Stack:** `<stack-resumida>`

## Directory Layout
```text
<root>/
├── src/                # <responsabilidade principal>
├── tests/              # <estrutura de testes>
└── docs/               # Documentacao viva (project/, adr/)
```

## Key Entrypoints
- `<path/to/main>` — ponto de entrada da aplicação.
- `<path/to/config>` — configuração principal / DI / rotas.

## Core Modules
| Module / Path | Responsibility | Key Files |
| :--- | :--- | :--- |
| `<path>` | `<o que faz>` | `<arquivos-chave>` |

## Fast Commands (Token-Friendly)
- **Build:** `<cmd>`
- **Scoped Test:** `<cmd-com-filtro>`
- **Full Test:** `<cmd>`
- **Lint:** `<cmd>`

## Known Hotspots / Gotchas
- `<ponto sensível ou convenção não óbvia que evita erros da IA>`
