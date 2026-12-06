# Diagramas do aysere.player

Engenharia antes do código (seção 12 do prompt). Cada diagrama é um contrato: os nomes aqui são os que o código vai usar. Formato Mermaid; o GitHub renderiza sem ferramenta extra.

- `fluxo/`: `flowchart LR` (arquitetura, componentes, dados, implantação)
- `atividade/`: `flowchart TD` com raias (processos e regras de negócio)
- `sequencia/`: `sequenceDiagram` (um caso de uso por arquivo)

**Status:** PROPOSTO (feito, aguardando revisão) → APROVADO (engenharia da parte aprovada) → IMPLEMENTADO (conferido contra o código pronto).

## Índice

| Arquivo | Tipo | O que mostra | Criado | Alterado | Status |
|---|---|---|---|---|---|
| [`fluxo/arquitetura.md`](fluxo/arquitetura.md) | fluxo | Navegador, Express na Render, Neon, Google (OAuth e Drive) e SMTP; o áudio vai do navegador ao Drive e volta sem passar pela Render; o refresh token não sai do servidor | 00 | | APROVADO (2026-12-05) |
| [`fluxo/bundles.md`](fluxo/bundles.md) | fluxo | `chooseBundle(width, userAgent)` → `app/desktop` ou `app/mobile`; `mount(root)` com `BrowserRouter`, `AppearanceProvider` e as rotas; CSS e chunk de cada bundle; rotas provisórias, `AppLayout` (`getLayoutChrome`) e `/__kit` só em desenvolvimento; regras de importação entre `shared/` e os bundles | 00 | 02 | PROPOSTO (atualização da 02; a versão da 00 foi APROVADA em 2026-12-05) |
| [`fluxo/sistema-de-design.md`](fluxo/sistema-de-design.md) | fluxo | Do pacote ao front: fontes e wallpapers copiados, `base.css` com os tokens, ícones (D6) e CDs (D5) portados; contrato de cada componente de `shared/ui/`, do layout dos bundles e da `KitPage`; classes que cada bundle desenha; movimento reduzido | 02 | | PROPOSTO |
| [`fluxo/pipeline-requisicao.md`](fluxo/pipeline-requisicao.md) | fluxo | Ordem de montagem do `createApp`: `trust proxy` → `helmet` com a CSP → `express.json` 256kb → `cookieParser` → rotas públicas → rotas protegidas com `authenticate` → `notFound` em `/api` → estáticos do `frontend/dist` com cache e fallback SPA → `errorHandler` | 01 | | IMPLEMENTADO (2026-12-05) |
| [`atividade/configuracao.md`](atividade/configuracao.md) | atividade | `server.ts` e `loadConfig(env)`: regra de cada variável, padrões de dev com aviso, erros reunidos numa única exceção (fail fast) e o contrato do `AppConfig` | 01 | | IMPLEMENTADO (2026-12-05) |
| [`atividade/criptografia.md`](atividade/criptografia.md) | atividade | `encrypt`/`decrypt` com AES-256-GCM, formato persistido `v1.<iv>.<tag>.<ciphertext>` em base64url e os erros | 01 | | IMPLEMENTADO (2026-12-05) |
| [`atividade/aparencia.md`](atividade/aparencia.md) | atividade | `AppearanceProvider`: leitura de `aysere.wallpaper`, `aysere.blur` e `aysere.dim` com `try/catch` e validação, padrões por bundle (18 px / 0,35 e 14 px / 0,20), `--gblur`/`--gdim` no `html`, `WallpaperBackdrop`; ações do `WallpaperPanel`, com a imagem enviada como URL temporária que não é gravada (D15) | 02 | | PROPOSTO |
| [`atividade/comparacao-visual.md`](atividade/comparacao-visual.md) | atividade | `npm run visual`: build, `vite preview`, interceptação da API e do Google, verificações extras (bundle, fontes, sem Inter, CSS por bundle, vidro), referência por versão (tablet decodificado do SVG) e `compareImages` com máscaras e a meta de 1,5% | 02 | | PROPOSTO |
| [`sequencia/tratamento-de-erros.md`](sequencia/tratamento-de-erros.md) | sequência | Do `httpClient` ao `sendResponse`: erros do `express.json`, `notFound`, `authenticate`/`rateLimiters` (Parte 04), validação no controller, `catch` padrão do service, `errorHandler` e o evento `auth:unauthorized` | 01 | | IMPLEMENTADO (2026-12-05) |
| [`sequencia/health.md`](sequencia/health.md) | sequência | `GET`/`HEAD /api/health` → `200 { success: true, data: { status: "ok" } }` sem tocar no banco; outro método → `404` | 01 | | IMPLEMENTADO (2026-12-05) |

## Diagramas previstos nas próximas partes

Lista mínima da seção 12.2, repetida no `docs/PLANO.md`. Entram no índice acima quando forem criados.

| Parte | Diagramas |
|---|---|
| 03 | `fluxo/persistencia.md`, `atividade/migrations.md` |
| 04 | `sequencia/cadastro.md`, `sequencia/login.md`, `sequencia/sessao.md`, `sequencia/recuperar-senha.md`, `atividade/recuperar-senha.md`, `atividade/sessao-front.md` |
| 05 | `fluxo/deploy.md`, `atividade/deploy.md` |
| 06 | `sequencia/conectar-google-drive.md`, `sequencia/desconectar-google-drive.md`, `sequencia/access-token.md`, `atividade/conexao-drive.md` |
| 07 | `sequencia/enviar-musica.md`, `sequencia/salvar-faixa.md`, `sequencia/editar-excluir-faixa.md`, `atividade/adicionar-musicas.md`, `atividade/analise-de-audio.md` |
| 08 | `sequencia/tocar-faixa.md`, `sequencia/registrar-audicao.md`, `atividade/reproducao.md` |
| 09 | `sequencia/carregar-inicio.md`, `atividade/inicio.md` |
| 10 | `atividade/busca.md`, `sequencia/editar-album.md`, `sequencia/adicionar-a-playlist.md` |
| 11 | `sequencia/playlists.md`, `sequencia/faixas-da-playlist.md`, `atividade/reordenar-playlist.md` |
| 12 | `sequencia/alterar-senha.md`, `sequencia/avatar.md`, `sequencia/excluir-conta.md`, `sequencia/exportar-biblioteca.md`, `atividade/armazenamento.md` |
| 13 | `fluxo/seguranca.md` e revisão de todos os diagramas contra o código final |

## Validação de sintaxe

`npx -y @mermaid-js/mermaid-cli -i <arquivo> -o /tmp/saida.md` (precisa do `chrome-headless-shell` do Puppeteer no cache do usuário; não entra no `package.json`).
