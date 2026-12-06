# Estado do projeto

- **Parte atual:** 02 — Sistema de design (a dividir em 02-a a 02-f, ver "Próximo passo exato")
- **Fase atual:** engenharia
- **Status:** EM ANDAMENTO (2026-12-05), parada à espera da decisão do usuário sobre a nova divisão
- **Última parte aprovada:** 01 — Fundação do back-end (APROVADA em 2026-12-05)

## Mudança no prompt (2026-12-05)

A pedido do usuário, `prompt-aysere-player.md` passou a dividir o projeto em partes pequenas (seções 9.2, 9.7, 9.8 e 12.2): blocos 01 a 13 com partes `NN-x`, cada uma com engenharia e implementação próprias. O `PLANO.md` ainda está na divisão anterior e só muda com aprovação (seção 9.8).

## Concluído na parte atual

- Verificação de entrada: Parte 01 APROVADA; checklist da seção 13 de `PARTE-01.md` conferido; `npm test` → 148 passando
- Leitura: seções 0, 1, 2, 3.1, 3.2, 6, 7, 9 e 12 do prompt; `AGENTS.md` (seções 1 a 3, 5 a 8), `tokens.json` e `client-components/AGENTS.md` do pacote; protótipos `AppHeader`, `CDCase`, `Selecao` (cabeçalho, wallpaper), `Perfil` (switch, confirmação), `Busca`, `Main` e as barras de abas do celular
- Etapa 1: `fluxo/bundles.md` atualizado; `fluxo/sistema-de-design.md`, `atividade/aparencia.md` e `atividade/comparacao-visual.md` criados (todos PROPOSTO); índice `docs/diagramas/README.md` atualizado
- Etapa 2: sintaxe validada com `mermaid-cli` 12.2.0 (5 blocos). Depois disso, ajustes ainda sem nova validação: `sistema-de-design.md` (invólucro `.field`, `pointerdown`, cursor desenhado pelo CSS), `aparencia.md` e `comparacao-visual.md` (parte comum e máscaras)
- Etapa 3: 34 suítes (486 testes) em `frontend/src/tests/`, mais helpers e `setup.ts`. No rascunho: tipos sem erro contra os contratos; 481 falham contra módulos vazios (os 5 de arquitetura dependem das pastas ainda inexistentes); 98 passam com implementação descartável (módulos puros e `shared/ui`). Ainda não rodado `npm test` no projeto

## Próximo passo exato

Esperar a aprovação da transição. Proposta: atualizar o `PLANO.md` para os blocos e partes da seção 9.8 (com registro no histórico); a parte atual passa a ser a 02-a (Bundles e rotas); `fluxo/sistema-de-design.md` dividido por parte; os testes de 02-b a 02-f guardados em `docs/rascunhos/parte-02/testes/` (fora do Jest), voltando na engenharia de cada parte; depois fechar a engenharia da 02-a (`npm test`, `PARTE-02-a-engenharia.md`, este arquivo e a mensagem 9.6.1).

## Comandos de verificação

- `npm test` → 148 testes anteriores passando (back-end 133, front 15); as suítes novas da Parte 02 falham até a implementação
- Sintaxe dos diagramas: `npx -y @mermaid-js/mermaid-cli -i docs/diagramas/<pasta>/<arquivo>.md -o /tmp/saida.md`
