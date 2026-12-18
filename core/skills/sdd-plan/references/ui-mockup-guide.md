# UI Mockup Guide (Progressive Disclosure)

> Leia este guia **apenas** quando o work envolver uma **nova tela ou redesign relevante de UI/frontend** e o usuário aceitar validar um mockup antes da implementação.

## Objetivo
Validar rapidamente layout, hierarquia visual, ações principais e estados críticos com o usuário **antes** de escrever código de produção — usando o protótipo aprovado como referência concreta para o `sdd-implement`.

## Formato Padrão: Protótipo HTML Estático Auto-Contido
1. **Local:** salve em `.ai-works/<YYYYMMDD-slug>/scratch/mockup-<tela>.html` *(gitignored; arquivado com o work no `close` opcional)*.
2. **Auto-contido:** arquivo HTML único com CSS/JS inline mínimos, sem dependências externas obrigatórias e sem chamadas reais de API (use dados fictícios realistas).
3. **Alternador de Estados Críticos:** inclua uma barra discreta no topo para o usuário alternar e validar visualmente os estados essenciais:
   - `default` (caminho feliz com dados realistas)
   - `loading` (skeleton ou indicador de carregamento)
   - `empty` (estado vazio com CTA claro)
   - `error` (mensagem de erro e ação de recuperação)
4. **Responsividade básica:** garanta leitura confortável em desktop e mobile quando aplicável.

## Alternativas Permitidas (Escolha do Usuário)
- **Wireframe ASCII / Markdown:** para telas simples, modais ou ajustes rápidos de campos, salve em `.ai-works/<YYYYMMDD-slug>/scratch/mockup-<tela>.md` ou apresente direto no chat.
- **Referência externa:** se o usuário já forneceu Figma, print ou design pronto, não duplique o mockup — apenas registre a referência no `plan.md`.

## Regras de Ouro
- **Descartável por definição (contrato visual):** o mockup serve para alinhar layout e comportamento, nunca para replicar o framework inteiro do projeto. No `sdd-implement`, implemente o código de produção limpo respeitando o design system e a arquitetura real do repositório.
- **Não-bloqueante:** sempre ofereça como sugestão; se o usuário preferir pular, siga direto para `spec.md`/`plan.md`.
- **Vínculo com o plano:** após validação do usuário, registre o caminho (ex.: `./scratch/mockup-<tela>.html`) no campo `UI Mockup Reference` do `plan.md`.
