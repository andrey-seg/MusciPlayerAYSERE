# Parte 00 — Planejamento

- **Status:** APROVADA (2026-12-05)
- **Data:** 2026-12-05
- **Parte anterior:** nenhuma (primeira parte)

## 1. Verificação de entrada

| Item verificado | Resultado |
|---|---|
| `docs/ESTADO.md` existente | não existia: projeto começa pela Parte 00 |
| Status da parte anterior | não se aplica |
| Arquivos do relatório anterior presentes | não se aplica |
| Checklist da parte anterior | não se aplica |
| `npm test` | não se aplica: ainda não há `package.json` (a Parte 00 não cria código) |
| Pacote de design (`AltaFidelidade/aysere-player-handoff/`) | presente: `AGENTS.md`, `REACT-BITS.md`, `tokens.json`, `README.md`, `client-components/` (`CDDisc.jsx`, `CDCase.jsx`, `MusicPlayer.jsx`, `AGENTS.md`, `README.md`), `assets/fonts` (Pixelout, Roboto 400/500/700), `assets/wallpapers` (4 jpg), `prototype/` (11 telas × desktop, tablet e celular + 4 componentes), `reference/desktop` e `reference/celular` (11 PNG cada, 2x) |
| `AltaFidelidade/aysere-player-svg/` (ícones e kit) | **ausente** (ponto de orientação 1) |
| `reference/tablet/` | **ausente** (ponto de orientação 2) |
| `prototype/*/support.js` e miniaturas `wpt-*` dos wallpapers | ausentes; os `.dc.html` não abrem sozinhos no navegador (decisão 2) |
| Ambiente local | Node 26.13.1, npm 12.2.3 (atende `>= 20`); acesso à rede disponível |
| Divergências encontradas e corrigidas | nenhuma correção necessária; as ausências acima estão encaminhadas |

## 2. Objetivo

Ler o prompt, o pacote de design e o repositório de estilo do autor e produzir o plano de partes, o estado do projeto e os diagramas de arquitetura, sem nenhum código nem teste.

## 3. Arquivos

| Caminho | Ação | Conteúdo principal |
|---|---|---|
| `docs/PLANO.md` | criado | Partes 00 a 13 com objetivo, escopo, diagramas, arquivos, regras, testes, telas, critérios de aceite e dependências; divergências do pacote; migrations previstas; histórico |
| `docs/ESTADO.md` | criado | Parte 00 aguardando revisão; próximo passo |
| `docs/diagramas/README.md` | criado | índice com status e lista de diagramas previstos por parte |
| `docs/diagramas/fluxo/arquitetura.md` | criado | arquitetura de produção e fronteiras de dados |
| `docs/diagramas/fluxo/bundles.md` | criado | `chooseBundle` e regras de importação entre bundles |
| `docs/relatorios/PARTE-00.md` | criado | este relatório |

## 4. Regras de negócio

Nenhuma implementada nesta parte. As regras estão distribuídas por parte no `PLANO.md`.

## 5. Endpoints

Nenhum nesta parte. Todos os endpoints da seção 11.5 estão atribuídos a uma parte no `PLANO.md`.

## 6. Banco

Nenhuma migration. Previstas 8 (`001` a `008`), listadas no `PLANO.md`.

## 7. Variáveis de ambiente novas

Nenhuma nesta parte.

## 8. Testes

Não se aplica (a Parte 00 não cria código nem testes, seção 9.8).

## 9. Fidelidade visual

Não se aplica.

## 10. Decisões assumidas

1. **Repositório do autor lido.** `github.com/andrey-seg/POO` foi clonado com `--depth 1` num diretório temporário fora do projeto. As pastas `Exer023/event-ticketing/` e `Exer022/` confirmam o estilo da seção 5.0 e os vícios da lista "Não repita". Nada dele foi copiado para o projeto.
2. **Protótipos como código-fonte.** Os `.dc.html` dependem de `./support.js` e de blobs de miniatura (`wpt-*`) que não vieram no pacote. Eles são lidos como fonte de valores (medidas, cores, lógica do coverflow, dos efeitos e da onda), e as imagens de `reference/` são a referência visual. As miniaturas de wallpaper usam o próprio `.jpg` reduzido por CSS.
3. **Validação dos diagramas com mermaid-cli.** O `chrome-headless-shell` do Puppeteer foi instalado no cache do usuário (`~/.cache/puppeteer`), fora do repositório. Nada entrou em `package.json`.
4. **Partes grandes divididas na implementação.** Proposta registrada no `PLANO.md` e no ponto de orientação 3.

## 11. Pendências e débitos técnicos

- Pasta de ícones `aysere-player-svg/` ausente (ponto 1).
- Referências de tablet ausentes (ponto 2).
- O seletor de playlist da Parte 10 depende de endpoints da Parte 11 (ponto 4).

## 12. Como revisar

1. Leia `docs/diagramas/fluxo/arquitetura.md`: confira as fronteiras (o áudio nunca passa pela Render; o refresh token nunca sai do servidor) e os nomes de services, integrações e tabelas.
2. Leia `docs/diagramas/fluxo/bundles.md`: confira a regra de escolha, os nomes `mount(root)` e as rotas.
3. Leia `docs/PLANO.md`, principalmente as divergências do pacote, as divisões propostas (02, 04, 07, 08, 12), a nota da Parte 10 e a tabela de migrations.
4. Responda os pontos de orientação abaixo (ou aceite as propostas padrão).

Os diagramas renderizam direto no GitHub ou em qualquer visualizador de Markdown com Mermaid.

## 13. Checklist para a próxima sessão

- [ ] `docs/PLANO.md` existe, com as Partes 00 a 13 e "Histórico de alterações"
- [ ] `docs/ESTADO.md` indica Parte 00 APROVADA e próxima fase "Parte 01 · engenharia"
- [ ] `docs/diagramas/fluxo/arquitetura.md` e `docs/diagramas/fluxo/bundles.md` existem com status APROVADO no índice
- [ ] `docs/relatorios/PARTE-00.md` com status APROVADA e a data
- [ ] Respostas aos pontos de orientação 1 a 4 registradas na seção "Revisões" deste relatório e, se mudarem o plano, no histórico do `PLANO.md`
- [ ] Ainda não há `package.json` na raiz (a Parte 01 cria)

## 14. Próxima parte

**Parte 01 — Fundação do back-end**, fase de engenharia. Primeiro arquivo: `docs/diagramas/fluxo/pipeline-requisicao.md`.

## Engenharia

| Diagrama | Testes derivados |
|---|---|
| `fluxo/arquitetura.md` | nenhum nesta parte (diagrama de arquitetura; os testes vêm dos diagramas de cada parte) |
| `fluxo/bundles.md` | nenhum nesta parte (`chooseBundle` ganha teste na Parte 02) |

**Verificação da engenharia (seção 12.4, etapa 2):**

| Item | Resultado |
|---|---|
| Sintaxe Mermaid | válida nos dois arquivos, conferida com `npx -y @mermaid-js/mermaid-cli` (gerou SVG sem erro) e inspeção visual do PNG da arquitetura |
| Aderência ao prompt | componentes e integrações das seções 1, 3.1–3.9 e 5; nomes de services da 11.4; tabelas da 3.4/3.5/3.9/11.3; rotas do front da 11.6 (D18); regra de bundle da 6.1; CSP `connect-src` da 3.8 |
| Coerência entre diagramas | `chooseBundle`, `app/desktop`, `app/mobile`, `shared/api/*` com os mesmos nomes nos dois |
| Fronteiras explícitas (12.3) | o áudio aparece só nas arestas navegador ↔ `www.googleapis.com`, destacadas; a aresta do access token anota que o refresh token não sai do servidor |
| Caminhos sem fim e decisões | a decisão de `chooseBundle` tem as duas saídas; não há caminhos sem destino |

**Conferência final:** não se aplica (sem código). Os dois diagramas ficam PROPOSTO até a aprovação desta parte, quando passam a APROVADO.

**Voltas à engenharia:** nenhuma.

## Pontos para sua orientação

1. **Ícones ausentes.** O prompt manda gerar `shared/icons/` a partir de `AltaFidelidade/aysere-player-svg/svg/icones/` (34 ícones), mas a pasta não está no repositório.
   - **Proposta padrão:** extrair os ícones de traço 24 × 24 que estão embutidos nos `.dc.html` (contei 33 desenhos distintos), nomear cada um pelo uso no protótipo e gerar um componente por ícone. Impacto: nenhuma dependência nova; o ícone fica idêntico ao do protótipo; pode faltar 1 ícone que só existia no kit.
   - Alternativa: você adiciona a pasta `aysere-player-svg/` ao repositório antes da Parte 02. Impacto: fidelidade garantida ao kit; depende de você ter o arquivo.
2. **Sem imagens de referência do tablet.** A comparação visual pede 834 px contra `reference/tablet/`, que não existe.
   - **Proposta padrão:** se puder, exporte do seu editor de design as 11 telas de tablet a 834 px em 2x e coloque-as em `AltaFidelidade/aysere-player-handoff/reference/tablet/` com os mesmos nomes. Enquanto não existirem, a coluna Tablet do relatório fica "sem referência" e o tablet é conferido pelo `.dc.html` do tablet e por capturas para revisão manual. Impacto: as 33 combinações da Parte 13 viram 22 com meta numérica + 11 manuais.
   - Alternativa: comparar o tablet contra a referência desktop recortada. Impacto: números sem sentido (layouts diferentes); não recomendo.
3. **Divisão das partes grandes.** 02, 04, 07, 08 e 12 passam bem do limite de ~15 arquivos de código por sessão.
   - **Proposta padrão:** uma fase de engenharia por parte e a implementação em `NN-a` (back-end ou base) e `NN-b` (front-end e telas), cada subparte com relatório e revisão próprios, como descrito no `PLANO.md`. Impacto: mais paradas de revisão, mas cada uma cabe numa sessão e o código fica revisável.
   - Alternativa: manter a divisão original e interromper por limite de contexto quando necessário (seção 9.7). Impacto: menos paradas, mas relatórios parciais e retomadas no meio da parte.
4. **Seletor de playlist antes das playlists.** A Parte 10 inclui o "+ playlist" das telas 07 e 09, que precisa de `POST /api/playlists` e `PATCH /api/playlists/:id/add-tracks`, previstos só na Parte 11.
   - **Proposta padrão:** adiantar para a Parte 10 o back-end mínimo de playlist (`Playlist`, repositórios, `007_create_playlists.sql`, `PlaylistService.findAll`, `create`, `addTracks` e as três rotas). A Parte 11 completa o restante e faz a tela 10. Impacto: a Parte 10 cresce um pouco, mas fica testável de ponta a ponta.
   - Alternativa: deixar o seletor na Parte 11 (a Parte 10 entrega as telas 08 e 09 sem o botão funcionando). Impacto: a Parte 10 entrega um botão inativo e a Parte 11 mexe de novo nas telas 07 e 09.

## Revisões

### Revisão 1 — aprovação e pendências resolvidas (2026-12-05)

**O que o usuário respondeu:** adicionou a pasta `AltaFidelidade/aysere-player-svg/` ao repositório e escreveu "aprovado", pedindo para ler a pasta, resolver o que estava pendente e continuar.

**Pasta `aysere-player-svg/svg/` lida:**

| Conteúdo | Leitura |
|---|---|
| `README.md` | 33 telas com a imagem 2x embutida, 5 pranchas de kit e 34 ícones 24 × 24 (traço 1.9; `play`, `pause`, `prev` e `next` preenchidos) |
| `icones/*.svg` (34) | cada arquivo tem um único `path`. Comparados com os 33 desenhos embutidos nos `.dc.html`: 30 batem exatamente com um ícone do kit; `eye`, `camera` e `wallpaper` aparecem no protótipo montados com `circle`/`rect`, mas com o mesmo desenho do kit; `music` não é usado no protótipo; **a engrenagem de "Configurações da conta" (3 usos) não está no kit**; `arrow-back` e `chevron-left` têm o mesmo `path` |
| `telas/{desktop,tablet,celular}/*.svg` (33) | cada SVG embute uma PNG 2x. As 22 de desktop e celular são **idênticas byte a byte** às PNG de `aysere-player-handoff/reference/`. As 11 de tablet têm 1668 px de largura (834 px em 2x) e são a referência que faltava |
| `kit/*.svg` (5) | `paleta`, `tipografia`, `logo`, `componentes` e `icones` (pranchas vetoriais com a Pixelout embutida); consulta visual na Parte 02 |

**Pontos de orientação, como ficaram:**

| Ponto | Resultado |
|---|---|
| 1. Ícones | **Resolvido pela pasta.** `shared/icons/` terá um componente por arquivo de `icones/` (34) e, como única exceção, `SettingsIcon` com o `path` da engrenagem copiado do protótipo. O traço fica em 1.9 como no arquivo; onde o protótipo usa outra espessura (1.8 a 2.4), o uso ajusta pela propriedade CSS `stroke-width` via `className`, sem prop nova (D6 mantido) |
| 2. Referências de tablet | **Resolvido pela pasta.** O `frontend/visual/references.ts` (Parte 02) decodifica em memória a PNG embutida em `telas/tablet/NN-*.svg`; nada é gravado em `AltaFidelidade/`. As 33 combinações têm meta numérica |
| 3. Divisão das partes grandes | proposta padrão aprovada: engenharia única e implementação em `NN-a`/`NN-b` para 02, 04, 07, 08 e 12 |
| 4. Seletor de playlist | proposta padrão aprovada: back-end mínimo de playlist (`findAll`, `create`, `addTracks`, migration `007`) adiantado para a Parte 10 |

**Arquivos alterados nesta revisão:** `docs/PLANO.md` (fontes lidas, divergências, Partes 02, 10 e 11, tabela de migrations, histórico), `docs/diagramas/README.md` (diagramas da Parte 00 → APROVADO), `docs/ESTADO.md` e este relatório. Nenhum diagrama mudou de conteúdo: a pasta nova não altera a arquitetura nem a escolha de bundle.

**Testes afetados:** nenhum (a Parte 00 não tem código).
