# Technical Plan: `<Work Title>`

- **Work ID:** `<YYYYMMDD-slug>`
- **Track:** `SDD Light` | `SDD Full`
- **Spec Reference:** `./spec.md` *(ou `Inline (SDD Light)`)*
- **UI Mockup Reference:** `None` *(ou `./scratch/mockup-<tela>.html` aprovado)*
- **Base Branch:** `main` *(ou branch base escolhida pelo usuário)*
- **Execution Mode:** `Autonomous` | `Supervised`
- **Approval Status:** `Pending Approval` | `Approved`
- **Approved At:** `<YYYY-MM-DD HH:MM ou Pending>`

## Scope & Acceptance Criteria *(Usar apenas em `SDD Light`; em `SDD Full` consultar `./spec.md`)*
- **In Scope / Out of Scope:** `<resumo objetivo>`
- **AC-01:** `<critério verificável>` (`unit` / `integration` / `build`)

## Technical Approach
Resumo objetivo da arquitetura e estratégia de implementação.

## Target Files (Scope Contract)
> Apenas estes arquivos devem ser criados ou modificados na execução (salvo justificativa explícita).

| Action | File Path | Responsibility |
| :--- | :--- | :--- |
| `CREATE` | `<path/to/new-file>` | `<responsabilidade>` |
| `MODIFY` | `<path/to/existing-file>` | `<o que muda>` |
| `TEST` | `<path/to/test-file>` | `<quais ACs cobre>` |

## AI-TDD & Verification Strategy
- **Scoped Test Command:** `<comando rápido durante o loop Red -> Green>`
- **Final Verification Commands:** `<suíte completa / lint / build / scan-secrets>`

## Tasks (Checklist Executável)
> Execute em ordem, aplicando **AI-TDD** (Test → Implement → Verify) e marcando `[x]` somente após evidência real.

- [ ] **T-01** — `<descrição curta>` (`Covers: AC-01` | `Deps: none` | `Target: <arquivos>` | `Verify: <teste>`)
- [ ] **T-02** — `<descrição curta>` (`Covers: AC-02` | `Deps: T-01` | `Target: <arquivos>` | `Verify: <teste>`)
- [ ] **T-FINAL** — Rodar `sdd-verify` (`reviewer` em `SDD Light`; `scope-guard` + `reviewer` em `SDD Full`) e verificação completa.

## Risks & Mitigations
- **Risk 1:** impacto e mitigação.

## ADRs Required
- `None` *(ou link para `docs/adr/XXXX-...md`)*
