# Estado do projeto

- **Parte atual:** 02 — Sistema de design
- **Fase atual:** engenharia
- **Status:** EM ANDAMENTO (2026-12-05)
- **Última parte aprovada:** 01 — Fundação do back-end (APROVADA em 2026-12-05)

## Concluído na parte atual

- Verificação de entrada: Parte 01 APROVADA; checklist da seção 13 de `PARTE-01.md` conferido; `npm test` → 148 passando
- Leitura: seções 0, 1, 2, 3.1, 3.2, 6, 7, 9 e 12 do prompt; `AGENTS.md` (seções 1 a 3, 5 a 8), `tokens.json` e `client-components/AGENTS.md` do pacote; protótipos `AppHeader`, `CDCase`, `Selecao` (cabeçalho, wallpaper), `Perfil` (switch, confirmação), `Busca`, `Main` e as barras de abas do celular
- Etapa 1: `fluxo/bundles.md` atualizado; `fluxo/sistema-de-design.md`, `atividade/aparencia.md` e `atividade/comparacao-visual.md` criados (todos PROPOSTO); índice `docs/diagramas/README.md` atualizado
- Etapa 2: sintaxe validada com `mermaid-cli` 12.2.0 (5 blocos); `@fontsource/space-grotesk` acrescentado ao `sistema-de-design.md` (única lacuna achada)

## Próximo passo exato

Etapa 3: testes derivados em `frontend/src/tests/` (02-a: `chooseBundle`, `appearance/`, `icons/`, `cd/`, `ui/TerminalPanel`, `desktop/routes`, `mobile/routes`; 02-b: `lib/`, demais `ui/`, layout e `KitPage` de cada bundle, `visual/`), conferidos num ambiente de rascunho fora do projeto; depois `PARTE-02-engenharia.md`, este arquivo e a mensagem 9.6.1.

## Comandos de verificação

- `npm test` → 148 testes passando (back-end 133, front 15)
- Sintaxe dos diagramas: `npx -y @mermaid-js/mermaid-cli -i docs/diagramas/<pasta>/<arquivo>.md -o /tmp/saida.md`
