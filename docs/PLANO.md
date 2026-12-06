# Plano de partes · aysere.player

Plano de execução do projeto, criado na Parte 00 a partir de `prompt-aysere-player.md` (o "prompt") e do pacote de design em `AltaFidelidade/aysere-player-handoff/`. Este arquivo só muda com aprovação do usuário, registrada em "Histórico de alterações".

## Fontes lidas na Parte 00

| Fonte | Leitura |
|---|---|
| `prompt-aysere-player.md` | inteiro (seções 0 a 12 e "Como começar") |
| `AltaFidelidade/aysere-player-handoff/README.md`, `AGENTS.md`, `REACT-BITS.md`, `tokens.json` | inteiros |
| `AltaFidelidade/aysere-player-handoff/client-components/AGENTS.md` | inteiro |
| `prototype/{desktop,tablet,celular,components}/*.dc.html` | inventário (11 telas × 3 versões + 4 componentes); leitura detalhada de cada tela fica para a parte que a implementa (seção 9.7) |
| Repositório do autor `github.com/andrey-seg/POO` (`Exer023/event-ticketing/`, `Exer022/`) | lido em 2026-12-05 com `git clone --depth 1` fora do projeto: models, repositories, services e testes. Confirmado o estilo da seção 5.0 (`private __campo`, `getX()`, `GenerateCustomId(this)`, `return new Promise((resolve) => {...})`, testes com `// ARRANGE`/`// ACT`/`// ASSERT`) e os vícios da lista "Não repita" (`custumer`, `alredy`, `IRespository`, `splice(i)` sem `1`, `save` que recusa existente, `as any` no construtor do service, `catch` sem `code`) |
| `AltaFidelidade/aysere-player-svg/svg/` (adicionada pelo usuário na aprovação da Parte 00) | `README.md` inteiro; os 34 ícones de `icones/` lidos um a um e comparados com os ícones embutidos nos `.dc.html`; inventário de `kit/` (5 pranchas) e de `telas/` (33 telas: desktop, tablet e celular). A imagem 2x embutida em cada tela de desktop e celular é **idêntica, byte a byte**, à PNG correspondente de `reference/` |

## Divergências do pacote encontradas na Parte 00

| Item | Prompt diz | Encontrado no repositório | Encaminhamento |
|---|---|---|---|
| Ícones | `AltaFidelidade/aysere-player-svg/svg/icones/*.svg` (34 ícones) | pasta ausente na Parte 00; **adicionada pelo usuário em 2026-12-05** | Resolvido: `shared/icons/` é gerado dos 34 arquivos (D6). Detalhes na Parte 02 |
| Ícone de engrenagem | todos os ícones vêm de `icones/` (D6) | o protótipo usa uma engrenagem (menu "Configurações da conta", 3 ocorrências) que não está entre os 34 | Parte 02: componente `SettingsIcon` com o `path` copiado do protótipo (`Selecao.dc.html`), registrado como a única exceção |
| `arrow-back` e `chevron-left` | ícones distintos | os dois arquivos têm o mesmo `path` (`M15 18l-6-6 6-6`) | Parte 02: os dois componentes existem (nomes de uso diferentes), com o mesmo desenho |
| Espessura do traço | `stroke-width` 1.9 nos 34 arquivos | o protótipo usa 1.8, 2, 2.2 ou 2.4 conforme o lugar (ex.: `check` com 2.4, `close` com 2) | Parte 02: o componente mantém 1.9 do arquivo e cada uso ajusta por `className` com a propriedade CSS `stroke-width` (ex.: `[stroke-width:2.4]`), sem prop nova |
| Referências de tablet | `reference/tablet/NN-*.png` | não existe `reference/tablet/`, mas `aysere-player-svg/svg/telas/tablet/NN-*.svg` traz a PNG 2x (1668 px) embutida | Resolvido: a comparação visual do tablet decodifica em memória a PNG embutida no SVG (somente leitura); desktop e celular continuam usando `reference/` |
| `support.js` e miniaturas de wallpaper | os `.dc.html` carregam `./support.js` e usam blobs `wpt-*` (miniaturas) | nenhum dos dois está no pacote | Decisão de desenho: os `.dc.html` são lidos como código-fonte, não abertos no navegador; as miniaturas usam o próprio `.jpg` com `background-size: cover` |

## Convenções do plano

- Cada parte de 01 a 13 tem **fase de engenharia** (`PARTE-NN-engenharia.md`) e **fase de implementação** (`PARTE-NN.md`), com parada para revisão em cada uma (seções 9 e 12).
- **Partes divididas (aprovado em 2026-12-05):** 02, 04, 07, 08 e 12 passam de ~15 arquivos de código. Elas têm **uma fase de engenharia por parte** (cobre a parte inteira) e **implementação em duas subpartes** `NN-a` e `NN-b`, cada uma com relatório próprio (`PARTE-NN-a.md`, `PARTE-NN-b.md`) e revisão.
- Migrations numeradas na ordem em que as partes as criam (lista no fim).
- "Telas a comparar" usa a numeração do pacote: 01 login, 02 criar conta, 03 recuperar senha, 04 adicionar (biblioteca vazia), 05 adicionar músicas, 06 início, 07 tocando agora, 08 busca, 09 álbum, 10 playlists, 11 perfil. Versões: D = desktop 1440, T = tablet 834 (bundle desktop), C = celular 390.
- Meta visual: ≤ 1,5% de pixels diferentes por tela e versão (seção 7.4).
- `npm test` na raiz passa ao fim de toda fase de implementação; na fase de engenharia só falham os testes derivados listados como falhas esperadas.

---

## Parte 00 — Planejamento

- **Objetivo:** ler o prompt, o pacote de design e o repositório do autor; gerar este plano, `docs/ESTADO.md` e os diagramas de arquitetura.
- **Escopo:** somente `docs/`. Nenhum código nem teste.
- **Diagramas:** `fluxo/arquitetura.md`, `fluxo/bundles.md`, `diagramas/README.md`.
- **Arquivos previstos:** `docs/PLANO.md`, `docs/ESTADO.md`, `docs/diagramas/README.md`, `docs/diagramas/fluxo/arquitetura.md`, `docs/diagramas/fluxo/bundles.md`, `docs/relatorios/PARTE-00.md`.
- **Regras de negócio:** nenhuma implementada.
- **Testes previstos:** nenhum.
- **Telas a comparar:** nenhuma.
- **Critérios de aceite:** diagramas com sintaxe Mermaid válida (mermaid-cli); plano cobre as 13 partes com todos os campos da seção 9.2; pontos de orientação com proposta padrão.
- **Dependências:** nenhuma.
- **Revisão:** única (seção 9.8), com a mensagem da seção 9.6.2.

---

## Parte 01 — Fundação do back-end

- **Objetivo:** monorepo funcionando com os contratos base, configuração validada, `/api/health`, middlewares base, `helmet` com a CSP, criptografia e Jest configurado e passando nos dois workspaces.
- **Escopo:**
  - Monorepo npm workspaces (`backend/`, `frontend/`), `package.json` raiz com os scripts da seção 3.1, `engines.node` `"^20.19.0 || >=22.12.0"` (ponto 2 da engenharia da Parte 01), `.gitignore` (acrescenta `node_modules`, `dist`, `.env`, `coverage`, `frontend/visual/output`)
  - Back-end: contratos da seção 4 (`ErrorCode`, `IApiResponse`, `IRepository`, `IOwnedRepository`, `DomainError`, `ExternalServiceError`, `GenerateCustomId`, `sendResponse`), `config/env.ts` (`loadConfig`, `AppConfig`, fail fast listando todas as ausentes, padrões de dev com aviso), `common/crypto.ts` (`encrypt`/`decrypt` AES-256-GCM), middlewares `notFound` e `errorHandler`, `helmet` com a CSP da seção 3.8, `createHealthRouter`, `container.ts` mínimo (`buildDependencies` com `AppDeps` vazio de repositórios), `app.ts` (`createApp`, ordem da seção 5 e servir `frontend/dist` com cache), `server.ts`, `types/express.d.ts`, `tests/helpers/testConfig.ts`, `tests/helpers/testApp.ts` (acrescentado na engenharia da Parte 01, aprovado em 2026-12-05)
  - Front-end: configs mínimas para o Jest (`package.json`, `tsconfig.json`, `tsconfig.jest.json`, `jest.config.cjs`, `src/tests/setup.ts`), `shared/types/IApiResponse.ts` e `shared/api/httpClient.ts` (`request`, `requestBinary`)
  - Endpoints: `GET /api/health`
  - Migrations: nenhuma
- **Diagramas:** `fluxo/pipeline-requisicao.md` (ordem do `app.ts`), `sequencia/tratamento-de-erros.md` (service → `IApiResponse` → `sendResponse`; `errorHandler`; `notFound`), `sequencia/health.md`. Acrescentados na engenharia da Parte 01 (aprovados em 2026-12-05): `atividade/configuracao.md` (regras do `loadConfig`) e `atividade/criptografia.md` (formato `v1` do `encrypt`/`decrypt`).
- **Arquivos previstos:** `package.json`, `.gitignore`, `backend/{package.json,tsconfig.json,tsconfig.build.json,jest.config.js,.env.example}`, `backend/src/enums/ErrorCode.ts`, `backend/src/interfaces/{IApiResponse,IRepository,IOwnedRepository}.ts`, `backend/src/common/{DomainError,ExternalServiceError,generateId,sendResponse,crypto}.ts`, `backend/src/config/env.ts`, `backend/src/middlewares/{notFound,errorHandler}.ts` (a CSP do `helmet` é montada em `app.ts`), `backend/src/routes/healthRoutes.ts`, `backend/src/types/express.d.ts`, `backend/src/{container,app,server}.ts`, `frontend/{package.json,tsconfig.json,tsconfig.jest.json,jest.config.cjs}`, `frontend/src/tests/setup.ts`, `frontend/src/shared/types/IApiResponse.ts`, `frontend/src/shared/api/httpClient.ts`.
- **Regras de negócio:** mapa `ErrorCode` → status HTTP; `loadConfig` lança listando todas as variáveis obrigatórias ausentes em produção; `JWT_SECRET`/`ENCRYPTION_KEY` com padrão de dev; `/api/health` não toca no banco; rota `/api` inexistente → `404 NOT_FOUND`; JSON malformado e corpo grande → `400 VALIDATION`; erro inesperado → `500 INTERNAL`; `httpClient` nunca lança e dispara `auth:unauthorized` fora de `/auth/`.
- **Testes previstos:** `generateId`, `sendResponse` (cada código), `env.ts` (dev, produção completa, produção com várias ausentes), `crypto.ts` (ida e volta, texto adulterado), rotas: health `200`, `404` em `/api/x`, `400` JSON malformado, `400` payload grande, cabeçalho CSP, `Cache-Control` dos estáticos e `no-cache` do `index.html` (com `frontend/dist` temporário); front: `httpClient` (sucesso, erro, falha de rede, `auth:unauthorized`, `requestBinary`).
- **Telas a comparar:** nenhuma.
- **Critérios de aceite:** `npm install`, `npm test` e `npm run dev -w backend` funcionam sem passos manuais; `curl /api/health` → `200 { success: true, data: { status: "ok" } }`.
- **Dependências:** 00.

---

## Parte 02 — Sistema de design

- **Objetivo:** os dois bundles montando as rotas vazias com fontes, tokens, vidro ajustável, ícones, CDs do cliente, componentes de UI, cabeçalhos e a infraestrutura da comparação visual.
- **Escopo:**
  - `vite.config.ts`, `index.html`, `entry.tsx` com `chooseBundle`, `app/desktop/index.tsx` e `app/mobile/index.tsx` (`mount(root)`, `BrowserRouter`, `AppearanceProvider`, rotas da seção 11.6 com páginas provisórias "em construção" no estilo terminal)
  - `public/fonts` e `public/wallpapers` copiados do pacote; `@fontsource/space-grotesk` (700)
  - `styles/base.css`, `desktop.css`, `mobile.css` (seção 6.2)
  - `shared/appearance/` (`AppearanceContext`, `wallpapers.ts`), `shared/icons/` (D6: um componente por arquivo de `aysere-player-svg/svg/icones/`, 34 no total, mais `SettingsIcon` com o `path` da engrenagem copiado do protótipo; traço padrão 1.9 e ajuste por `className`, ver "Divergências do pacote"), `shared/cd/CDDisc.tsx` e `CDCase.tsx` (D5, com `open`, `onHover`, `cd-sticker` e movimento reduzido), `shared/ui/` (`TerminalPanel`, `TerminalField`, `Button`, `IconButton`, `Switch`, `Range`, `Alert`, `Spinner`, `EmptyState`, `ConfirmInline`)
  - Layout sem dados: `AppHeader` (desktop e celular), `TabBar`, `WallpaperPanel` (desktop e celular)
  - `/__kit` (vitrine só em dev)
  - `frontend/visual/` (`playwright.config.ts`, `visual.spec.ts`, `fixtures.ts`, `masks.ts`, `references.ts`) com as verificações extras da seção 7.4. `references.ts` resolve a imagem de referência de cada tela e versão: desktop e celular em `aysere-player-handoff/reference/<versão>/NN-*.png`; tablet decodificando em memória a PNG embutida em `aysere-player-svg/svg/telas/tablet/NN-*.svg` (nada é gravado em `AltaFidelidade/`)
- **Divisão (aprovada em 2026-12-05):** **02-a** configs, `index.html`, `entry.tsx`, bundles e rotas, CSS, fontes, `AppearanceContext`, ícones e CDs · **02-b** `shared/ui/`, `AppHeader`/`TabBar`/`WallpaperPanel`, `/__kit` e `visual/`.
- **Diagramas:** `fluxo/bundles.md` (atualizado com providers e CSS por bundle), `atividade/aparencia.md` (wallpaper, desfoque e escurecer em `localStorage` com `try/catch`, padrões por bundle, imagem enviada por `URL.createObjectURL` sem persistir, D15).
- **Arquivos previstos:** `frontend/vite.config.ts`, `frontend/index.html`, `frontend/src/entry.tsx`, `frontend/src/chooseBundle.ts`, `frontend/src/styles/base.css`, `frontend/src/app/{desktop,mobile}/{index.tsx,desktop.css|mobile.css}`, `frontend/src/app/{desktop,mobile}/layout/{AppHeader,TabBar,WallpaperPanel}.tsx`, `frontend/src/app/{desktop,mobile}/pages/KitPage.tsx`, `frontend/src/shared/appearance/{AppearanceContext.tsx,wallpapers.ts}`, `frontend/src/shared/icons/*.tsx` (gerados), `frontend/src/shared/cd/{CDDisc,CDCase}.tsx`, `frontend/src/shared/ui/*.tsx`, `frontend/visual/*`.
- **Regras:** `chooseBundle`; padrões desktop 18 px / 35% e celular 14 px / 20%; leitura e gravação de `aysere.wallpaper`, `aysere.blur`, `aysere.dim` à prova de `localStorage` indisponível; ícones com `size` 24 e `aria-hidden`; `CDCase` com `aria-pressed` e `aria-label`; `Switch` com `role="switch"`; reduced motion.
- **Testes previstos:** `chooseBundle` (`it.each`), `AppearanceContext` (padrões por bundle, persistência, `localStorage` lançando, imagem enviada não persiste), ícones (os 35 componentes renderizam o `path` do arquivo de origem, com `size` e `aria-hidden`), `references.ts` (tablet decodificado do SVG com 1668 px de largura), `CDCase`/`CDDisc` (props, `open`, `onHover`, reduced motion), cada componente de `shared/ui/`, `AppHeader`, `TabBar` e `WallpaperPanel` em cada bundle.
- **Telas a comparar:** nenhuma tela do pacote ainda; o `npm run visual` roda as verificações extras (fontes, sem Inter, `.tabbar` fora do CSS desktop, vidro mudando com desfoque e escurecer nos dois bundles).
- **Critérios de aceite:** `npm run dev` mostra o bundle certo para 1440, 834 e 390 px; `/__kit` mostra todos os componentes nas duas versões; `npm run build` gera chunks separados por bundle.
- **Dependências:** 01.

---

## Parte 03 — Banco

- **Objetivo:** persistência pronta para receber as entidades: pool, runner de migrations idempotente e `container.ts` escolhendo memória ou Postgres.
- **Escopo:** `db/pool.ts` (`max: 5`, `idleTimeoutMillis: 10_000`), `db/migrate.ts` (`schema_migrations`, transação por migration, ordem por nome, idempotente, caminho `../../migrations`), scripts `migrate` e `migrate:dev`, `container.ts` com `createMemoryRepositories()`/`createPostgresRepositories(pool)` (ainda sem repositórios de entidade), aviso no log sem `DATABASE_URL` fora de produção, erro em produção. Migrations: nenhuma de entidade (o runner cria só `schema_migrations`).
- **Diagramas:** `fluxo/persistencia.md`, `atividade/migrations.md`.
- **Arquivos previstos:** `backend/src/db/{pool,migrate}.ts`, `backend/src/container.ts` (alterado), `backend/src/tests/db/migrate.test.ts`, `backend/src/tests/helpers/describeDb.ts`.
- **Regras:** migration aplicada não roda de novo; falha numa migration desfaz só ela e interrompe as seguintes; nenhum SQL concatenado.
- **Testes previstos:** runner com `pg` mockado (sem pendentes, duas pendentes em ordem, falha com `ROLLBACK`, segunda execução sem efeito), `container` (memória sem `DATABASE_URL` em dev, erro em produção), teste real condicional com `TEST_DATABASE_URL` (`describeDb`).
- **Telas a comparar:** nenhuma.
- **Critérios de aceite:** `npm run migrate:dev -w backend` com uma URL da Neon cria `schema_migrations` e é idempotente.
- **Dependências:** 01.

---

## Parte 04 — Contas

- **Objetivo:** cadastro, login, sessão, logout e recuperação de senha de ponta a ponta, com as telas 01, 02 e 03 nos dois bundles.
- **Escopo:**
  - Back-end: `User`, `PasswordResetToken`, `UserDto`, repositórios (memória e Postgres), `AuthService` (`register`, `login`, `me`, `forgotPassword`, `resetPassword`), `AuthController`, `createAuthRouter`, `authenticate` (JWT `{ sub, tv }`), `rateLimiters`, `IEmailProvider`, `SmtpEmailProvider`, `ConsoleEmailProvider`, `common/text.ts` (`normalizeKey`, `isValidEmail`), `scripts/seedUser.ts`, `tests/helpers/loginAgent.ts`
  - Endpoints: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/password/forgot`, `POST /api/auth/password/reset`
  - Migrations: `001_create_users.sql`, `002_create_password_reset_tokens.sql`
  - Front-end: `shared/api/authApi.ts`, `shared/auth/` (`AuthContext`, `useAuth`, `RequireAuth`), `shared/lib/errorMessages.ts`, `shared/lib/passwordStrength.ts`, `shared/effects/HoloMosaic.tsx` e `ParticleLogo.tsx` (D1, portados do `Main.dc.html`), páginas Login, Cadastro e RecuperarSenha nos dois bundles
- **Divisão (aprovada em 2026-12-05):** **04-a** back-end inteiro (models, repositórios, migrations, e-mail, service, controller, rotas, middlewares, seed) · **04-b** front-end (api, auth, efeitos e as 3 telas × 2 bundles).
- **Diagramas:** `sequencia/cadastro.md` (com `SIGNUP_ENABLED` desligado), `sequencia/login.md`, `sequencia/sessao.md` (`me`, `logout`, `authenticate` com `tv`), `sequencia/recuperar-senha.md` (`forgot` e `reset`), `atividade/recuperar-senha.md`, `atividade/sessao-front.md` (`AuthContext`, `RequireAuth`, `auth:unauthorized`).
- **Arquivos previstos (back):** `enums`: nenhum novo; `dtos/UserDto.ts`; `models/{User,PasswordResetToken}.ts`; `interfaces/{IUserRepository,IPasswordResetTokenRepository,IEmailProvider}.ts`; `repositories/{memory,postgres}/{UserRepository,PasswordResetTokenRepository}.ts`; `migrations/001_create_users.sql`, `002_create_password_reset_tokens.sql`; `integrations/email/{SmtpEmailProvider,ConsoleEmailProvider}.ts`; `services/AuthService.ts`; `controllers/AuthController.ts`; `routes/authRoutes.ts`; `middlewares/{authenticate,rateLimiters}.ts`; `common/text.ts`; `scripts/seedUser.ts`.
- **Arquivos previstos (front):** `shared/types/UserDto.ts`, `shared/api/authApi.ts`, `shared/auth/{AuthContext.tsx,RequireAuth.tsx}`, `shared/lib/{errorMessages,passwordStrength}.ts`, `shared/effects/{HoloMosaic,ParticleLogo}.tsx`, `app/{desktop,mobile}/pages/{LoginPage,SignupPage,RecoverPasswordPage}.tsx`.
- **Regras:** e-mail em minúsculas e único; senha ≥ 8; nome 1–80; bcrypt custo 12; mesma mensagem para e-mail inexistente e senha errada; cookie `httpOnly`/`lax`/`secure` em produção; `tv` desatualizado → `401`; `forgot` sempre `200 { sent: true }`; token de 32 bytes, só o SHA-256 salvo, 1 h de validade, novo pedido invalida os anteriores; `reset` marca usado e incrementa `tokenVersion`, sem login automático; rate limits 5/15 min, 5/h, 3/15 min; seed idempotente; `passwordHash` nunca em DTO nem log; front volta à rota de origem após login e vai para `/adicionar` após cadastro.
- **Testes previstos:** models `User` e `PasswordResetToken` (incl. `restore`); `AuthService` (cada ramo, incl. repositório rejeitando → `INTERNAL`); `authenticate` (sem cookie, inválido, válido, `tv` antigo); rate limiters (sexta tentativa `429`); `SmtpEmailProvider` com transporte mockado; rotas de auth (201, 200, 400, 401, 422, 429); repositórios Postgres condicionais; front: `authApi`, `AuthContext`, `RequireAuth`, `errorMessages`, `passwordStrength` (`it.each`), páginas Login/Cadastro/RecuperarSenha em cada bundle (erro, cadastro desativado, link enviado e contador de 60 s, modo `?token`).
- **Telas a comparar:** 01, 02, 03 em D, T, C (mosaico e partículas mascarados).
- **Critérios de aceite:** criar conta (com `SIGNUP_ENABLED=true`), sair, entrar e recuperar senha pelo link do log em `npm run dev`; trocar a senha derruba outra sessão.
- **Dependências:** 02, 03.

---

## Parte 05 — Deploy

- **Objetivo:** o app sobe na Render com o banco na Neon, as migrations rodam no start e o login funciona em produção.
- **Escopo:** `render.yaml` (opcional, blueprint do Web Service), `README.md` com o passo a passo da Neon (projeto, string com `-pooler` e `sslmode=require`, branch de testes), da Render (Build `npm ci --include=dev && npm run build`, Start `npm run migrate && npm start`, Health `/api/health`, variáveis incluindo `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`) e do primeiro usuário (`npm run seed:user` no shell da Render ou `SIGNUP_ENABLED`); ajuste de caminhos de produção se necessário. Endpoints e migrations: nenhum novo.
- **Diagramas:** `fluxo/deploy.md`, `atividade/deploy.md` (passos do usuário na Render e na Neon).
- **Arquivos previstos:** `render.yaml`, `README.md`, eventuais ajustes em `backend/src/app.ts`/`server.ts`.
- **Regras:** nenhum ping de manutenção; nenhuma tarefa agendada; `NODE_ENV=production` exige todas as variáveis obrigatórias.
- **Testes previstos:** teste do build de produção (`npm run build` gera `backend/dist/server.js`, `backend/dist/db/migrate.js` e `frontend/dist/index.html`), teste de `loadConfig` com o conjunto de variáveis do `render.yaml`.
- **Telas a comparar:** nenhuma nova (reexecuta 01–03 no build de produção).
- **Critérios de aceite:** URL da Render respondendo `/api/health`; login com o usuário do seed em produção (feito pelo usuário e registrado no relatório).
- **Dependências:** 04.

---

## Parte 06 — Google Drive

- **Objetivo:** cada usuário conecta, desconecta e reconecta o próprio Google Drive; o servidor entrega access tokens curtos ao navegador e informa a cota.
- **Escopo:**
  - Back-end: `DriveConnectionStatus`, `DriveConnection`, `DriveConnectionDto`, repositórios, `IGoogleOAuthClient`, `IGoogleDriveClient`, `GoogleOAuthClient`, `GoogleDriveClient`, `FakeGoogleDriveClient`, `stateSigner` (JWT de 10 min com `purpose` e `returnTo`), `DriveConnectionService` (`getConnectUrl`, `handleCallback`, `findMine`, `disconnect`, `getAccessToken` com cache em memória até 5 min antes de expirar, `getQuota`), `DriveConnectionController`, `createGoogleDriveIntegrationRouter`, `createDriveRouter`
  - Endpoints: `GET /api/integrations/google-drive/connect`, `GET /api/integrations/google-drive/callback`, `GET /api/drive/connection`, `DELETE /api/drive/connection`, `GET /api/drive/access-token`
  - Migrations: `003_create_drive_connections.sql`
  - Front-end: `shared/types/DriveConnectionDto.ts`, `shared/api/driveApi.ts`, `shared/hooks/useDriveConnection.ts` (inclui o reaproveitamento do token enquanto faltar mais de 1 min), componente do bloco de conexão nos dois bundles (usado depois em Perfil e Adicionar), Alerts de `?drive=connected|error`
  - `README.md`: passo a passo do Google Cloud (projeto, API do Drive, tela de consentimento "Em produção" com escopo `drive.file`, OAuth Client Web, URI de redirecionamento)
- **Diagramas:** `sequencia/conectar-google-drive.md`, `sequencia/desconectar-google-drive.md`, `sequencia/access-token.md`, `atividade/conexao-drive.md` (`invalid_grant` → `EXPIRED`, pasta apagada → recriar).
- **Arquivos previstos:** `enums/DriveConnectionStatus.ts`, `dtos/DriveConnectionDto.ts`, `models/DriveConnection.ts`, `interfaces/{IDriveConnectionRepository,IGoogleOAuthClient,IGoogleDriveClient,IEncryptor,IStateSigner}.ts`, `repositories/{memory,postgres}/DriveConnectionRepository.ts`, `migrations/003_create_drive_connections.sql`, `integrations/googleDrive/{GoogleOAuthClient,GoogleDriveClient,FakeGoogleDriveClient}.ts`, `common/stateSigner.ts`, `services/DriveConnectionService.ts`, `controllers/DriveConnectionController.ts`, `routes/{googleDriveIntegrationRoutes,driveRoutes}.ts`; front: `shared/types/DriveConnectionDto.ts`, `shared/api/driveApi.ts`, `shared/hooks/useDriveConnection.ts`, `app/{desktop,mobile}/components/DriveConnectionBlock.tsx`.
- **Regras:** escopo único `drive.file`; `access_type=offline`, `prompt=consent`; `returnTo` só `/perfil` ou `/adicionar`; sem `refresh_token` → `drive=error`; refresh token criptografado e nunca no DTO; reconectar reaproveita a entidade; `invalid_grant` → `EXPIRED` + `422`; `404` na pasta → recriar; revogação que falha não impede desconectar; timeout de 10 s e `ExternalServiceError` → `502`.
- **Testes previstos:** model `DriveConnection`; `DriveConnectionService` (cada ramo); `GoogleOAuthClient`/`GoogleDriveClient` com `fetch` mockado (URL, cabeçalhos, corpo, `invalid_grant`, `404`, erro HTTP, timeout); `stateSigner` (válido, expirado, adulterado, `returnTo` inválido); rotas (302, 401, 422, 502); front: `driveApi`, `useDriveConnection`, bloco de conexão nos dois bundles.
- **Telas a comparar:** nenhuma tela completa nova (o bloco aparece nas telas 05 e 11, comparadas nas partes 07 e 12).
- **Critérios de aceite:** em dev sem credenciais, o `FakeGoogleDriveClient` conecta e devolve `"dev-fake"`; com credenciais reais, conectar cria a pasta `aysere.player` no Drive do usuário.
- **Dependências:** 04 (05 recomendada antes, para testar o OAuth com a URL pública).

---

## Parte 07 — Adicionar músicas

- **Objetivo:** enviar arquivos do navegador direto ao Drive, salvar as faixas com metadados conferidos no servidor, editar e excluir faixas; telas 04 e 05 nos dois bundles, incluindo o modo de edição.
- **Escopo:**
  - Back-end: `Album`, `Track`, `AlbumDto`, `TrackDto`, `SPINE_SWATCHES`, repositórios de álbum, faixa e capa, `TrackService` (`create`, `findAll`, `findById`, `editDetails`, `setCover`, `removeCover`, `delete`), regra de álbum (acha ou cria por `normalizedKey`, apaga álbum vazio), `rawImage`, `TrackController`, `createTrackRouter`
  - Endpoints: `GET /api/tracks`, `POST /api/tracks`, `GET /api/tracks/:id`, `DELETE /api/tracks/:id`, `PATCH /api/tracks/:id/details`, `PUT|DELETE|GET /api/tracks/:id/cover`
  - Migrations: `004_create_albums.sql`, `005_create_tracks.sql`, `006_create_track_covers.sql`
  - Front-end: `shared/api/{driveUploadClient,trackApi}.ts`, `shared/audio/{analyzeAudio,imageResize}.ts`, `shared/lib/{deterministicPeaks,coverGradient,titleFromFileName,format}.ts`, `shared/hooks/useAddMusic.ts`, páginas Adicionar (04 e 05, com `?faixa=<id>`) nos dois bundles
- **Divisão (aprovada em 2026-12-05):** **07-a** back-end (models, repositórios, migrations, `TrackService`, `rawImage`, controller e rotas) · **07-b** front-end (upload, análise, imagens, hook e telas 04/05 × 2).
- **Diagramas:** `sequencia/enviar-musica.md` (upload resumível direto ao Drive, renovação em `401`), `sequencia/salvar-faixa.md` (`POST /api/tracks` com conferência no Drive e regra de álbum), `sequencia/editar-excluir-faixa.md` (D9, D10), `atividade/adicionar-musicas.md` (fila, validação, envio, cancelar), `atividade/analise-de-audio.md` (limite de 60 MB, picos, `gainDb`).
- **Arquivos previstos:** `common/spineSwatches.ts`, `dtos/{AlbumDto,TrackDto}.ts`, `models/{Album,Track}.ts`, `interfaces/{IAlbumRepository,ITrackRepository,ICoverRepository}.ts`, `repositories/{memory,postgres}/{AlbumRepository,TrackRepository,CoverRepository}.ts`, três migrations, `services/TrackService.ts`, `controllers/TrackController.ts`, `routes/trackRoutes.ts`, `middlewares/rawImage.ts`; front: `shared/types/{TrackDto,AlbumDto}.ts`, os arquivos de `shared/api`, `shared/audio`, `shared/lib` e `shared/hooks` acima, `app/{desktop,mobile}/pages/AddMusicPage.tsx` e componentes da fila e do painel de detalhes.
- **Regras:** validações do `Track` e do `Album` (seção 11.3); conexão utilizável obrigatória; `files.get` confere existência, lixeira, pasta, tipo e ≤ 200 MB, com tamanho/tipo/nome vindos do Drive; `"Track already saved"`; capa ≤ 200 KB (`rawImage`), imagem com `Cache-Control: private, max-age=31536000, immutable`; excluir apaga no Drive antes (404 = sucesso, outra falha = nada apagado); front valida extensão/MIME e 200 MB, título a partir do nome, análise até 60 MB, capa 600 × 600 WebP 0,82 ≤ 200 KB, cancelar apaga do Drive os enviados não salvos, "Tentar de novo".
- **Testes previstos:** models `Album` e `Track`; `TrackService` (cada ramo, incl. Drive expirado e álbum vazio); `rawImage`; rotas de faixa (201, 400, 401, 404, 422, 502, `Cache-Control`); repositórios Postgres condicionais; front: `driveUploadClient` (progresso, `401`, cancelamento, `"dev-fake"`), `trackApi`, `analyzeAudio`, `imageResize`, `deterministicPeaks`, `titleFromFileName`, `format`, `coverGradient`, `useAddMusic`, páginas 04/05 e modo de edição em cada bundle.
- **Telas a comparar:** 04 e 05 em D, T, C.
- **Critérios de aceite:** em dev (fake) e com Drive real, enviar 3 músicas com capa, cor e letra; elas aparecem em `GET /api/tracks`; excluir uma remove o arquivo do Drive.
- **Dependências:** 06.

---

## Parte 08 — Player

- **Objetivo:** tocar a biblioteca a partir do Drive com fila, repetir, aleatório, fade, normalização, Media Session e registro de audição; MiniPlayer e tela 07.
- **Escopo:**
  - Back-end: `TrackService.favorite`, `unfavorite`, `registerPlay`; endpoints `PATCH /api/tracks/:id/favorite`, `PATCH /api/tracks/:id/unfavorite`, `POST /api/tracks/:id/plays`. Migrations: nenhuma
  - Front-end: `shared/api/driveMediaClient.ts`, `shared/player/{queue,fade,mediaSession}.ts`, `PlayerContext`, `PlayerProgressContext`, `usePlayer`, `usePlayerProgress`, `shared/lib/lrc.ts`, `shared/effects/Waveform.tsx` (D4), `MiniPlayer` nos dois bundles, página TocandoAgora (fila e letra) nos dois bundles
- **Divisão (aprovada em 2026-12-05):** **08-a** back-end + núcleo do player (`driveMediaClient`, `queue`, `fade`, `mediaSession`, contexts, `lrc`) · **08-b** interface (`Waveform`, `MiniPlayer` × 2, tela 07 × 2).
- **Diagramas:** `sequencia/tocar-faixa.md` (`PlayerContext` → access token → `driveMediaClient` → `<audio>`, pré-carga a 50%), `sequencia/registrar-audicao.md`, `atividade/reproducao.md` (fila, anterior, fim de faixa, repetir, aleatório, fade, normalização).
- **Arquivos previstos:** `services/TrackService.ts`, `controllers/TrackController.ts`, `routes/trackRoutes.ts` (alterados); front: `shared/api/driveMediaClient.ts`, `shared/player/{PlayerContext.tsx,PlayerProgressContext.tsx,queue.ts,fade.ts,mediaSession.ts}`, `shared/lib/lrc.ts`, `shared/effects/Waveform.tsx`, `app/{desktop,mobile}/layout/MiniPlayer.tsx`, `app/{desktop,mobile}/pages/NowPlayingPage.tsx`.
- **Regras:** um único `<audio>`; no máximo atual + próxima em memória, `revokeObjectURL` ao descartar; `401` renova o token e tenta uma vez; "Anterior" volta ao início se `currentTime > 3`; repetir 0/1/2; aleatório mantém a atual em primeiro; fim de faixa conforme `autoNext`; registro de audição aos 30 s ou 50%, uma vez por reprodução; volume efetivo `volume × min(1, 10^(gainDb/20))`; fade de 0 a 12 s; preferências em `aysere.playback`; Media Session; erros de conexão com link para `/perfil`; `/tocando` sem faixa → `/`.
- **Testes previstos:** `TrackService` (favoritar, registrar audição); rotas novas; front: `driveMediaClient` (`401`, `404`, timeout, `"dev-fake"`), `queue` e `fade` (`it.each`), `lrc`, `PlayerContext` (fila, próxima/anterior, repetir, aleatório, fim, audição única, renovação de token), `mediaSession`, `Waveform` (slider, teclado, `aria-valuetext`), `MiniPlayer` e tela 07 em cada bundle.
- **Telas a comparar:** 07 em D, T, C (onda e disco mascarados).
- **Critérios de aceite:** tocar uma faixa do Drive em poucos segundos sem tráfego de áudio na Render; trocar de página não interrompe; controles da tela de bloqueio do celular funcionam.
- **Dependências:** 07.

---

## Parte 09 — Início

- **Objetivo:** tela 06 completa nos dois bundles.
- **Escopo:** back-end `TrackService.findRecentlyPlayed` e `GET /api/tracks/recently-played` (registrada antes de `/:id`); front `shared/effects/CDCoverflow.tsx` (fórmulas do `AGENTS.md`, régua, roda, arrasto, teclado), `shared/hooks/useLibrary.ts`, painel "Tocando agora", "Sua coleção" (grade e lista, ordenação, `aysere.collection`), `UserMenu` e `WallpaperPanel` funcionais; página Início nos dois bundles. Migrations: nenhuma.
- **Diagramas:** `sequencia/carregar-inicio.md` (`findRecentlyPlayed` e `findAll`), `atividade/inicio.md` (complemento das recentes, "Tocando agora" sem reprodução na sessão, lado A/B, coleção vazia).
- **Arquivos previstos:** `services/TrackService.ts`, `controllers/TrackController.ts`, `routes/trackRoutes.ts` (alterados); front: `shared/effects/CDCoverflow.tsx`, `shared/lib/coverflow.ts` (fórmula pura), `shared/hooks/useLibrary.ts`, `app/desktop/layout/UserMenu.tsx`, `app/{desktop,mobile}/pages/HomePage.tsx`, componentes de coleção e "Tocando agora" em cada bundle.
- **Regras:** recentes por `lastPlayedAt` desc com complemento por `createdAt` quando houver menos de 3 tocadas, limite 12; "Tocando agora" mostra a última tocada pausada em 0:00; lado B quando `trackNumber` passa da metade das faixas do álbum; clicar num CD toca a coleção a partir dele na ordem exibida; biblioteca vazia mostra "Nenhum disco ainda" (nunca a tela 04); embaralhar o carrossel; reduced motion sem rotação 3D.
- **Testes previstos:** `TrackService.findRecentlyPlayed` (com e sem complemento); rota (ordem antes de `/:id`); front: fórmula do coverflow (`it.each` com os números do `AGENTS.md`), `CDCoverflow` (teclado, clique lateral vs. central, arrasto não é clique), `useLibrary`, ordenação, Início em cada bundle (carregando, erro, vazio, com dados).
- **Telas a comparar:** 06 em D, T, C.
- **Critérios de aceite:** as faixas enviadas aparecem como CDs no Início e tocam a partir do carrossel e da coleção.
- **Dependências:** 08.

---

## Parte 10 — Busca e álbum

- **Objetivo:** telas 08 e 09 nos dois bundles, com edição e favorito de álbum e o seletor "+ playlist".
- **Escopo:**
  - Back-end de álbum: `AlbumService` (`findAll`, `findById` com faixas ordenadas, `editDetails` com `"Album already exists"`, `favorite`, `unfavorite`), `AlbumController`, `createAlbumRouter`; endpoints `GET /api/albums`, `GET /api/albums/:id`, `PATCH /api/albums/:id/details`, `PATCH /api/albums/:id/favorite`, `PATCH /api/albums/:id/unfavorite`
  - **Back-end mínimo de playlist** (adiantado da Parte 11, aprovado em 2026-12-05): `Playlist` (construtor, validações e `addTracks`), `PlaylistDto`, `IPlaylistRepository`, repositórios em memória e Postgres (playlist e posições na mesma transação), `PlaylistService` (`findAll`, `create`, `addTracks`), `PlaylistController`, `createPlaylistRouter`; endpoints `GET /api/playlists`, `POST /api/playlists`, `PATCH /api/playlists/:id/add-tracks`
  - Migrations: `007_create_playlists.sql` (`playlists` + `playlist_tracks`)
  - Front `shared/lib/normalize.ts`, `shared/hooks/{useSearch,useAlbum}.ts`, `shared/api/{albumApi,playlistApi}.ts` (`playlistApi` com `findAll`, `create`, `addTracks`), páginas Busca e Álbum nos dois bundles, `PlaylistPicker` (popover, usado nas telas 07 e 09)
- **Diagramas:** `atividade/busca.md` (normalização, filtros, buscas recentes), `sequencia/editar-album.md` (com `"Album already exists"`), `sequencia/adicionar-a-playlist.md` (seletor das telas 07 e 09, incluindo "+ Nova playlist" com `POST /api/playlists` e a transação de posições no Postgres).
- **Arquivos previstos:** `services/AlbumService.ts`, `controllers/AlbumController.ts`, `routes/albumRoutes.ts`, `dtos/PlaylistDto.ts`, `models/Playlist.ts`, `interfaces/IPlaylistRepository.ts`, `repositories/{memory,postgres}/PlaylistRepository.ts`, `migrations/007_create_playlists.sql`, `services/PlaylistService.ts`, `controllers/PlaylistController.ts`, `routes/playlistRoutes.ts`; front: `shared/types/PlaylistDto.ts`, `shared/api/{albumApi,playlistApi}.ts`, `shared/lib/normalize.ts`, `shared/hooks/{useSearch,useAlbum}.ts`, `app/{desktop,mobile}/pages/{SearchPage,AlbumPage}.tsx`, `app/{desktop,mobile}/components/PlaylistPicker.tsx`.
- **Regras:** busca no cliente com NFD sem acento e sem caixa; filtros Tudo/Músicas/Artistas/Álbuns/Playlists; `?filtro=albuns` (D11); buscas recentes em `aysere.recentSearches` (máx. 8); `AlbumDto` com `trackCount`, `totalDurationSec`, `coverTrackId`; álbum de outro usuário → "Álbum não encontrado"; "+ playlist" adiciona todas as faixas do álbum (tela 09) ou a faixa atual (tela 07) e mostra "Adicionada a <nome> ✓"; playlist com nome 1–100 e descrição ≤ 300; `addTracks` ignora repetidas, mantém a ordem e acrescenta no fim, limite 1000, todas as faixas do mesmo usuário (senão `NOT_FOUND` `"Cannot find track."` sem alterar nada).
- **Testes previstos:** `AlbumService` (cada ramo, incl. outro usuário e chave duplicada); model `Playlist` (construtor, `addTracks`, `restore`); `PlaylistService` (`findAll`, `create`, `addTracks`, incl. faixa de outro usuário e limite); rotas de álbum e as três de playlist (incl. `401` sem cookie); repositório Postgres de playlist condicional; front: `normalize` (`it.each`), `useSearch`, `useAlbum`, `playlistApi`, `PlaylistPicker`, Busca e Álbum em cada bundle.
- **Telas a comparar:** 08 e 09 em D, T, C.
- **Critérios de aceite:** buscar "orbita" encontra "Órbita Baixa"; editar um álbum para o nome de outro existente mostra o erro.
- **Dependências:** 09.

---

## Parte 11 — Playlists

- **Objetivo:** CRUD de playlists e gestão das faixas; tela 10 nos dois bundles.
- **Escopo:** completa o back-end de playlist iniciado na Parte 10: `Playlist` (`editDetails`, `removeTrack`, `reorder`), `PlaylistService` (`findById`, `editDetails`, `removeTrack`, `reorder`, `delete`), endpoints `GET|DELETE /api/playlists/:id`, `PATCH /api/playlists/:id/{details,remove-track,reorder}` (os de listar, criar e `add-tracks` já existem); repositório Postgres renumerando as posições ao ler. Migrations: nenhuma (a `007_create_playlists.sql` é da Parte 10). Front `shared/api/playlistApi.ts` (completa), `shared/hooks/usePlaylists.ts`, página Playlists nos dois bundles.
- **Diagramas:** `sequencia/playlists.md` (criar, editar, excluir), `sequencia/faixas-da-playlist.md` (adicionar, remover, reordenar, transação no Postgres), `atividade/reordenar-playlist.md`.
- **Arquivos previstos:** `models/Playlist.ts`, `repositories/{memory,postgres}/PlaylistRepository.ts`, `services/PlaylistService.ts`, `controllers/PlaylistController.ts`, `routes/playlistRoutes.ts` (alterados); front: `shared/api/playlistApi.ts` (alterado), `shared/hooks/usePlaylists.ts`, `app/{desktop,mobile}/pages/PlaylistsPage.tsx`.
- **Regras:** nome 1–100, descrição ≤ 300; `addTracks` ignora repetidas, mantém a ordem e acrescenta no fim, limite 1000, todas as faixas do mesmo usuário (senão `NOT_FOUND` sem alterar nada); `removeTrack` ausente → `DomainError`; `reorder` só com permutação exata; excluir faixa a tira das playlists (cascade); `coverTrackIds` até 4; `?id=` seleciona; sem playlists: "Crie sua primeira playlist"; confirmação "As músicas continuam na sua coleção".
- **Testes previstos:** model `Playlist`; `PlaylistService` (cada ramo); rotas; repositório Postgres condicional (posições e transação); front: `playlistApi`, `usePlaylists`, Playlists em cada bundle.
- **Telas a comparar:** 10 em D, T, C.
- **Critérios de aceite:** criar, renomear, reordenar com ↑ ↓, remover e excluir uma playlist; excluir uma faixa a tira das playlists.
- **Dependências:** 10.

---

## Parte 12 — Perfil

- **Objetivo:** tela 11 completa nos dois bundles.
- **Escopo:** back-end `ProfileService` (`updateProfile`, `changePassword`, `setAvatar`, `removeAvatar`, `deleteAccount`), `TrackService.getStats` e `exportLibrary`, `ProfileController`, `LibraryController`, `createProfileRouter`, `createLibraryRouter`; endpoints `PATCH /api/me/profile`, `PATCH /api/me/password`, `PUT|DELETE|GET /api/me/avatar`, `DELETE /api/me`, `GET /api/library/stats`, `GET /api/library/export`; migration `008_create_user_avatars.sql`. Front `shared/api/{profileApi,libraryApi}.ts`, `shared/hooks/useProfile.ts`, página Perfil nos dois bundles (perfil e avatar, segurança, conta, aparência, reprodução D12/D13, armazenamento D14, exportar), "Trocar foto" do `UserMenu`.
- **Divisão (aprovada em 2026-12-05):** **12-a** back-end (service, controllers, rotas, migration, `getStats`, `exportLibrary`) · **12-b** front-end (api, hook, tela 11 × 2, `UserMenu`).
- **Diagramas:** `sequencia/alterar-senha.md`, `sequencia/avatar.md`, `sequencia/excluir-conta.md` (lixeira do Drive, revogação, cascade), `sequencia/exportar-biblioteca.md`, `atividade/armazenamento.md` (D14).
- **Arquivos previstos:** `interfaces/IAvatarRepository.ts`, `repositories/{memory,postgres}/AvatarRepository.ts`, `migrations/008_create_user_avatars.sql`, `services/ProfileService.ts`, `services/TrackService.ts` (alterado), `controllers/{ProfileController,LibraryController}.ts`, `routes/{profileRoutes,libraryRoutes}.ts`; front: `shared/api/{profileApi,libraryApi}.ts`, `shared/hooks/useProfile.ts`, `app/{desktop,mobile}/pages/ProfilePage.tsx`, `app/desktop/layout/UserMenu.tsx` (alterado).
- **Regras:** nome 1–80, e-mail válido e único; senha atual errada → `"Current password is incorrect"`; trocar senha incrementa `tokenVersion` e grava cookie novo; avatar 256 × 256 WebP ≤ 60 KB, foto de até 5 MB antes de reduzir; excluir conta manda a pasta para a lixeira (30 dias), revoga o token, falhas do Drive não impedem, cascade e cookie limpo; "Salvo ✓" por 1,8 s; armazenamento = soma de `sizeBytes` / `storageQuota.limit` (D14); qualidade só "Sem perda" habilitada (D12); exportação versão 1 sem segredos com `Content-Disposition`.
- **Testes previstos:** model `User` (perfil, senha, avatar); `ProfileService` e `TrackService.getStats`/`exportLibrary` (cada ramo); rotas (incl. `rawImage` 60 KB, `Cache-Control` do avatar); front: `profileApi`, `useProfile`, Perfil em cada bundle (salvar, trocar senha, excluir com confirmação, aparência, reprodução, armazenamento com e sem Drive).
- **Telas a comparar:** 11 em D, T, C.
- **Critérios de aceite:** trocar a foto, o nome e a senha; exportar o JSON; excluir a conta manda a pasta para a lixeira do Drive.
- **Dependências:** 11.

---

## Parte 13 — Final

- **Objetivo:** fechar o projeto: segurança revisada, passada visual completa, teste manual em produção e `README` completo.
- **Escopo:** revisão de segurança (lista da seção 10), passada visual nas 33 combinações (11 telas × 3 versões), roteiro de teste manual de ponta a ponta em produção (critérios da seção 11.7) no relatório, `README` completo (como rodar, Google Cloud, Neon, Render, SMTP do Gmail com senha de app, licença da Pixelout D16, conversão com `ffmpeg` para Opus ou AAC). Endpoints e migrations: nenhum novo.
- **Diagramas:** `fluxo/seguranca.md` (fronteiras de confiança, segredos, CSP, cookies) e revisão de todos os diagramas contra o código final.
- **Arquivos previstos:** `README.md`, `docs/diagramas/fluxo/seguranca.md`, correções pontuais encontradas na revisão.
- **Regras:** todas as da seção 10.
- **Testes previstos:** testes que faltarem para fechar a cobertura (≥ 80% de linhas em models, services, `queue.ts` e `shared/lib/`); teste de que nenhuma rota devolve campo `__`, `passwordHash` ou token.
- **Telas a comparar:** 01 a 11 em D, T, C.
- **Critérios de aceite:** todos os da seção 11.7.
- **Dependências:** 12.

---

## Migrations previstas

| Arquivo | Parte | Tabelas |
|---|---|---|
| `001_create_users.sql` | 04 | `users` |
| `002_create_password_reset_tokens.sql` | 04 | `password_reset_tokens` |
| `003_create_drive_connections.sql` | 06 | `drive_connections` |
| `004_create_albums.sql` | 07 | `albums` |
| `005_create_tracks.sql` | 07 | `tracks` |
| `006_create_track_covers.sql` | 07 | `track_covers` |
| `007_create_playlists.sql` | 10 | `playlists`, `playlist_tracks` |
| `008_create_user_avatars.sql` | 12 | `user_avatars` |

## Histórico de alterações

| Data | Alteração | Aprovação |
|---|---|---|
| 2026-12-05 | Criação na Parte 00, com as propostas de divisão (02, 04, 07, 08, 12) e de adiantar o back-end mínimo de playlist para a Parte 10 | aprovado pelo usuário em 2026-12-05 ("aprovado") |
| 2026-12-05 | Revisão 1 da Parte 00: pasta `aysere-player-svg/` adicionada pelo usuário (ícones resolvidos; referência de tablet tirada das telas SVG); engrenagem do protótipo como `SettingsIcon`; divisões e Parte 10 confirmadas; migration `007` movida para a Parte 10 | aprovado junto com a Parte 00 (as propostas padrão dos pontos 2 a 4 valem porque o usuário aprovou sem pedir mudança) |
| 2026-12-05 | Engenharia da Parte 01: diagramas `atividade/configuracao.md` e `atividade/criptografia.md` e o helper `backend/src/tests/helpers/testApp.ts` acrescentados à Parte 01 | aprovado pelo usuário em 2026-12-05 ("aprovado", engenharia da Parte 01) |
| 2026-12-05 | Ponto 2 da engenharia da Parte 01: `engines.node` passa de `">=20"` para `"^20.19.0 || >=22.12.0"`, a faixa exigida pelo Vite 8 e pelo `@vitejs/plugin-react` 6 (Parte 02) | aprovado junto com a engenharia da Parte 01 (proposta padrão, sem objeção do usuário) |
