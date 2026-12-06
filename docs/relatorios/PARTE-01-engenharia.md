# Parte 01 — Fundação do back-end · Engenharia

- **Status:** APROVADA (2026-12-05)
- **Data:** 2026-12-05
- **Parte anterior:** 00 — status verificado: APROVADA (2026-12-05)

## 1. Verificação de entrada

| Item verificado | Resultado |
|---|---|
| Status da parte anterior | Parte 00 APROVADA em 2026-12-05 (o usuário escreveu "aprovado"); Revisão 1 registrada em `PARTE-00.md` |
| Arquivos do relatório anterior presentes | os 6: `docs/PLANO.md`, `docs/ESTADO.md`, `docs/diagramas/README.md`, `docs/diagramas/fluxo/arquitetura.md`, `docs/diagramas/fluxo/bundles.md`, `docs/relatorios/PARTE-00.md` |
| Diagramas da parte anterior | `fluxo/arquitetura.md` e `fluxo/bundles.md` existem com status APROVADO (no índice e no próprio arquivo) |
| Checklist da parte anterior (item a item) | `PLANO.md` com as Partes 00 a 13 e o histórico ✓; `ESTADO.md` com a Parte 00 aprovada ✓; os 2 diagramas APROVADO ✓; `PARTE-00.md` APROVADA com data ✓; respostas aos pontos 1 a 4 registradas na Revisão 1 e no histórico do plano ✓; ainda não há `package.json` na raiz ✓ |
| `npm test` | não se aplica: o `package.json` é criado na implementação desta parte. Total anterior de testes: **0** |
| Engenharia desta parte | esta fase |
| Pendências do relatório anterior | ícones e referência de tablet resolvidos pela pasta `aysere-player-svg/`; divisão das partes grandes e back-end mínimo de playlist na Parte 10 aprovados (Revisão 1 da Parte 00) |
| Divergências encontradas e corrigidas | nenhuma |

## 2. Escopo coberto

| Item do `PLANO.md` (Parte 01) | Diagrama |
|---|---|
| Ordem do `app.ts` (`trust proxy` → `helmet` → `express.json` → `cookie-parser` → rotas → `notFound` → estáticos → `errorHandler`) | `fluxo/pipeline-requisicao.md` |
| `helmet` com a CSP da seção 3.8 | `fluxo/pipeline-requisicao.md` |
| Estáticos do `frontend/dist`, fallback SPA e `Cache-Control` | `fluxo/pipeline-requisicao.md` |
| Contratos base (`ErrorCode`, `IApiResponse`, `DomainError`, `ExternalServiceError`, `sendResponse`) | `sequencia/tratamento-de-erros.md` |
| `notFound` e `errorHandler` (JSON malformado, corpo grande, erro inesperado) | `sequencia/tratamento-de-erros.md` |
| `httpClient` do front (`request`, `requestBinary`, `auth:unauthorized`) | `sequencia/tratamento-de-erros.md` |
| `GET /api/health` (único endpoint da parte) | `sequencia/health.md` |
| `config/env.ts` (`loadConfig`, `AppConfig`, fail fast, padrões de dev) e `server.ts` | `atividade/configuracao.md` |
| `common/crypto.ts` (`encrypt`/`decrypt` AES-256-GCM) | `atividade/criptografia.md` |
| `container.ts` mínimo (`buildDependencies`) | `atividade/configuracao.md` (raia `server.ts`) e `fluxo/pipeline-requisicao.md` |
| Jest do back-end e do front configurados | não é regra de negócio; verificado pelos próprios testes derivados (seção 5) |

`GenerateCustomId` e `types/express.d.ts` são contratos fixos da seção 4 e da seção 3.5, sem processo a desenhar; ganham testes complementares na implementação.

## 3. Diagramas

| Arquivo | Tipo | Criado/alterado | O que mostra | Status |
|---|---|---|---|---|
| `fluxo/pipeline-requisicao.md` | fluxo | criado | ordem de montagem do Express, rotas públicas e protegidas, `notFound`, estáticos com cache e fallback SPA, `errorHandler` | PROPOSTO |
| `sequencia/tratamento-de-erros.md` | sequência | criado | do `httpClient` ao `sendResponse`: erros do `express.json`, `notFound`, `authenticate`/`rateLimiters` (Parte 04), validação no controller, `catch` padrão do service, `errorHandler` com e sem `headersSent`, `auth:unauthorized` | PROPOSTO |
| `sequencia/health.md` | sequência | criado | `GET`/`HEAD /api/health` sem tocar no banco; outro método → `404` | PROPOSTO |
| `atividade/configuracao.md` | atividade | criado (acrescentado ao mínimo da seção 12.2) | `server.ts` e cada decisão do `loadConfig` por variável, erros reunidos numa única exceção | PROPOSTO |
| `atividade/criptografia.md` | atividade | criado (acrescentado ao mínimo da seção 12.2) | `encrypt`/`decrypt` com AES-256-GCM e o formato persistido `v1.<iv>.<tag>.<ciphertext>` | PROPOSTO |
| `fluxo/arquitetura.md`, `fluxo/bundles.md` | fluxo | sem alteração | conferidos: os nomes (`loadConfig`, `buildDependencies`, `createApp`, `request`, `requestBinary`) batem | APROVADO |

Os dois diagramas de atividade não estão no mínimo da seção 12.2, mas a seção permite acrescentar diagramas quando a parte traz um processo que não cabe nos existentes: o `loadConfig` tem 15 decisões, e o formato da criptografia fica gravado no banco.

## 4. Verificação da engenharia

| Item verificado (seção 12.4, etapa 2) | Resultado |
|---|---|
| Sintaxe Mermaid | os 5 diagramas novos geram SVG sem erro com `npx -y @mermaid-js/mermaid-cli` 12.2.0; o PNG de `pipeline-requisicao`, `tratamento-de-erros` e `configuracao` foi inspecionado visualmente |
| Endpoints e corpos da seção 11.5 | a parte só tem `GET /api/health`, com a resposta da seção 3.6 (`{ success: true, data: { status: "ok" } }`) |
| Regras das seções 3 e 4 | CSP idêntica à seção 3.8; `trust proxy` 1 (3.5); `express.json` com 256kb (5); cache `public, max-age=31536000, immutable` e `no-cache` (3.1); `STATUS_BY_CODE` igual à seção 4; mensagem `"Não foi possível conectar ao servidor."` igual à seção 4; todas as variáveis da tabela 3.3 aparecem no `loadConfig`, com os padrões `PORT` 3000, `JWT_EXPIRES_IN` 7d, `APP_URL` de dev e `SIGNUP_ENABLED` falso |
| Estrutura (seção 2) e nomes (seção 8) | caminhos `config/env.ts`, `common/crypto.ts`, `common/sendResponse.ts`, `middlewares/notFound.ts`, `middlewares/errorHandler.ts`, `routes/healthRoutes.ts` (`createHealthRouter`), `container.ts`, `app.ts`, `server.ts`, `shared/api/httpClient.ts` |
| Decisões D1 a D18 | nenhuma se aplica a esta parte |
| Coerência com a Parte 00 | `fluxo/arquitetura.md` já mostra `server.ts: loadConfig() → buildDependencies() → createApp() → listen()` e `httpClient.ts request() · requestBinary()`, iguais aos novos diagramas |
| Coerência entre os novos | `frontendDistPath` aparece no `configuracao` (origem) e no `pipeline` (uso); `errorHandler` e `notFound` com as mesmas mensagens no `pipeline`, no `tratamento-de-erros` e no `health` |
| Toda regra e endpoint do escopo em um diagrama | sim (tabela da seção 2) |
| Caminhos sem fim, decisões sem saída, erros sem tratamento | nenhum. **Corrigido nesta etapa:** a primeira versão de `configuracao.md` tinha, na raia `server.ts`, uma decisão "loadConfig lançou?" que só seria testável importando o `server.ts` (que carrega o `dotenv` e chama `listen`, proibidos nos testes). A raia passou a mostrar um fluxo de exceção sem `try/catch`: o Node imprime a mensagem e encerra com código 1. Todas as decisões restantes têm teste |

## 5. Testes derivados

| Diagrama | Arquivo de teste | Testes | Ramos cobertos |
|---|---|---|---|
| `atividade/configuracao.md` | `backend/src/tests/config/env.test.ts` | 58 | as duas saídas de cada uma das 15 decisões do `loadConfig` (PORT, DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, ENCRYPTION_KEY, APP_URL, SIGNUP_ENABLED, Google, SMTP, `erros.length`), `NODE_ENV`, `frontendDistPath`, erros reunidos e nenhum segredo em erro ou aviso |
| `atividade/configuracao.md` (contrato do `AppConfig`) | `backend/src/tests/helpers/testConfig.ts` | helper | `buildTestConfig(overrides)`: o `AppConfig` montado à mão (seção 3.3) |
| `fluxo/pipeline-requisicao.md` | `backend/src/tests/helpers/testApp.ts` | helper | `buildTestDeps(overrides)`: `AppDeps` de teste para o `createApp` |
| `atividade/criptografia.md` | `backend/src/tests/common/crypto.test.ts` | 17 | chave ≠ 32 bytes (nas duas raias), formato `v1`, IV aleatório, ida e volta (inclusive texto vazio e Unicode), formato inválido (5 casos), adulteração de iv, tag e ciphertext, outra chave, mensagem sem o payload |
| `sequencia/tratamento-de-erros.md` | `backend/src/tests/common/sendResponse.test.ts` | 11 | `result.success` (200 e 201), cada código de `STATUS_BY_CODE`, falha ignorando `successStatus`, falha sem `code` → 500 |
| `sequencia/tratamento-de-erros.md` | `backend/src/tests/middlewares/notFound.test.ts` | 2 | ramo "nenhuma rota /api atende" (GET e POST) |
| `sequencia/tratamento-de-erros.md` | `backend/src/tests/middlewares/errorHandler.test.ts` | 6 | JSON malformado, corpo acima de 256kb, outro 4xx do corpo, exceção síncrona, rejeição assíncrona (Express 5), resposta já começou (o mesmo erro segue para o próximo handler) |
| `sequencia/health.md` | `backend/src/tests/routes/healthRoutes.test.ts` | 5 | GET → 200, sem banco configurado, sem cookie, HEAD → 200 sem corpo, outro método → 404 |
| `fluxo/pipeline-requisicao.md` | `backend/src/tests/routes/pipeline.test.ts` | 22 | `trust proxy`, CSP diretiva a diretiva, padrões do `helmet`, `express.json` aceitando e recusando, `notFound` sem sessão (3 caminhos), cada saída das decisões de estáticos (pasta existe, arquivo existe, pasta do arquivo, método GET/HEAD) e `/api` nunca caindo no fallback |
| `sequencia/tratamento-de-erros.md` | `frontend/src/tests/api/httpClient.test.ts` | 15 | `request`: URL e opções, mescla de cabeçalhos, sucesso, erro da API intacto, `auth:unauthorized` fora de `/auth/`, sem evento em `/auth/` (3 caminhos), falha de rede, corpo que não é JSON; `requestBinary`: `Blob` com o próprio `Content-Type` e PUT padrão, outro método, corpo, `auth:unauthorized`, falha de rede |
| (seção 7.1) | `frontend/src/tests/setup.ts` | setup | `jest-dom`, `TextEncoder`/`TextDecoder`, `play`/`pause`/`load`, `createObjectURL`/`revokeObjectURL`, `matchMedia`, `getContext` → `null` |

Cada arquivo começa com `// diagrama: <arquivo de origem>`, e cada teste de ramo traz um comentário com o ramo ou a decisão do diagrama.

Os ramos de `authenticate`, `rateLimiters`, controller e service do `tratamento-de-erros.md` são testados a partir da Parte 04, em cada recurso, com este diagrama como origem (registrado no próprio diagrama). O ramo "Render não recebe 200" do `health.md` é comportamento da Render e é conferido no deploy (Parte 05).

### Como os testes foram executados

A fase de engenharia não pode criar arquivos fora de `docs/` e das pastas de teste (seção 12.4), e o `package.json`, o `jest.config` e os `tsconfig` desta parte só nascem na implementação. Por isso montei um **ambiente de Jest temporário fora do repositório** (`/tmp/claude-1000/s/368097010214/scratchpad/harness`, que o sistema pode apagar), com as versões que a implementação vai fixar: `jest` 30.5.2, `ts-jest` 29.4.15, `typescript` 5.9.3, `express` 5.3.0, `helmet` 8.3.0, `supertest` 7.3.2, `jest-environment-jsdom` 30.5.2 e `@testing-library/jest-dom` 8.0.0. Ele aponta o `rootDir` para `backend/` e `frontend/` do projeto e não grava nada no repositório.

| Verificação | Comando (no ambiente temporário) | Resultado |
|---|---|---|
| Falhas pelo motivo esperado | `npx jest -c jest.backend.config.js` e `npx jest -c jest.frontend.config.js` | **8 suítes falham, todas com `Cannot find module`** do módulo de produção ainda inexistente; nenhum erro no próprio teste. O `setup.ts` do front roda sem erro |
| Tipos dos testes contra os contratos dos diagramas | `npx tsc --noEmit` com declarações temporárias (`.d.ts`) dos contratos (`AppConfig`, `loadConfig`, `encrypt`/`decrypt`, `sendResponse`, `ErrorCode`, `notFound`, `errorHandler`, `AppDeps`, `createApp`, `request`/`requestBinary`) | **0 erros** no back-end e no front-end (com `"node"` nos `types` do front, ver decisão 7) |
| Nenhum teste passa sem a implementação | as mesmas suítes com um módulo vazio no lugar do código ausente (só para contar e conferir) | **136 testes, 136 falhando**. Na primeira rodada, 2 testes do `errorHandler` passavam sem implementação: um foi removido (testava só o `express.json`, já coberto em `pipeline.test.ts`) e o outro foi reescrito para exigir que o mesmo erro passe pelo `errorHandler` |
| Testes de partes anteriores | não existem | total anterior: 0 (não diminuiu) |

### Lista de falhas esperadas

Na verificação de entrada da implementação, os únicos testes que podem falhar antes do código são estes: **8 suítes, 136 testes** (121 do back-end + 15 do front-end), todos pelo mesmo motivo: o módulo de produção importado ainda não existe (`Cannot find module '../../config/env'`, `'../../common/crypto'`, `'../../common/sendResponse'`, `'../../middlewares/notFound'`, `'../../middlewares/errorHandler'`, `'../../app'` e `'../../shared/api/httpClient'`).

<details><summary><code>backend/src/tests/config/env.test.ts</code> — 58 testes · motivo: <code>Cannot find module '../../config/env'</code></summary>

- env › loadConfig › NODE_ENV › should mark the config as production when NODE_ENV is production
- env › loadConfig › NODE_ENV › should follow the development rules when NODE_ENV is test
- env › loadConfig › NODE_ENV › should default nodeEnv to development when NODE_ENV is not set
- env › loadConfig › PORT › should use port 3000 when PORT is not set
- env › loadConfig › PORT › should use PORT when it is an integer between 1 and 65535
- env › loadConfig › PORT › should report an error when PORT is abc
- env › loadConfig › PORT › should report an error when PORT is 0
- env › loadConfig › PORT › should report an error when PORT is 70000
- env › loadConfig › PORT › should report an error when PORT is 80.5
- env › loadConfig › DATABASE_URL › should keep DATABASE_URL when it is set
- env › loadConfig › DATABASE_URL › should report an error when DATABASE_URL is missing in production
- env › loadConfig › DATABASE_URL › should use null when DATABASE_URL is missing outside production
- env › loadConfig › DATABASE_URL › should treat a blank DATABASE_URL as not set
- env › loadConfig › JWT_SECRET › should report an error when JWT_SECRET is missing in production
- env › loadConfig › JWT_SECRET › should use DEV_JWT_SECRET with a warning when JWT_SECRET is missing outside production
- env › loadConfig › JWT_SECRET › should keep JWT_SECRET when it has 32 characters or more
- env › loadConfig › JWT_SECRET › should report an error when JWT_SECRET is shorter than 32 characters in production
- env › loadConfig › JWT_SECRET › should keep a short JWT_SECRET with a warning outside production
- env › loadConfig › JWT_EXPIRES_IN › should default to 7d and a session of 7 days when JWT_EXPIRES_IN is not set
- env › loadConfig › JWT_EXPIRES_IN › should keep 3600s and convert it to 3600000 ms
- env › loadConfig › JWT_EXPIRES_IN › should keep 30m and convert it to 1800000 ms
- env › loadConfig › JWT_EXPIRES_IN › should keep 12h and convert it to 43200000 ms
- env › loadConfig › JWT_EXPIRES_IN › should keep 1d and convert it to 86400000 ms
- env › loadConfig › JWT_EXPIRES_IN › should report an error when JWT_EXPIRES_IN is 7
- env › loadConfig › JWT_EXPIRES_IN › should report an error when JWT_EXPIRES_IN is 7 days
- env › loadConfig › JWT_EXPIRES_IN › should report an error when JWT_EXPIRES_IN is 1w
- env › loadConfig › JWT_EXPIRES_IN › should report an error when JWT_EXPIRES_IN is -1d
- env › loadConfig › ENCRYPTION_KEY › should report an error when ENCRYPTION_KEY is missing in production
- env › loadConfig › ENCRYPTION_KEY › should use DEV_ENCRYPTION_KEY with a warning when ENCRYPTION_KEY is missing outside production
- env › loadConfig › ENCRYPTION_KEY › should decode a base64 ENCRYPTION_KEY of 32 bytes
- env › loadConfig › ENCRYPTION_KEY › should report an error when ENCRYPTION_KEY has 16 bytes
- env › loadConfig › ENCRYPTION_KEY › should report an error when ENCRYPTION_KEY has 33 bytes
- env › loadConfig › ENCRYPTION_KEY › should report an error when ENCRYPTION_KEY has texto que não é base64
- env › loadConfig › APP_URL › should report an error when APP_URL is missing in production
- env › loadConfig › APP_URL › should default to the Vite address outside production
- env › loadConfig › APP_URL › should keep https://aysere-player.onrender.com without trailing slashes
- env › loadConfig › APP_URL › should keep https://aysere-player.onrender.com/ without trailing slashes
- env › loadConfig › APP_URL › should keep http://localhost:3000// without trailing slashes
- env › loadConfig › APP_URL › should report an error when APP_URL is ftp://aysere.player
- env › loadConfig › APP_URL › should report an error when APP_URL is aysere-player.onrender.com
- env › loadConfig › SIGNUP_ENABLED › should turn SIGNUP_ENABLED=true into true
- env › loadConfig › SIGNUP_ENABLED › should turn SIGNUP_ENABLED= TRUE  into true
- env › loadConfig › SIGNUP_ENABLED › should turn SIGNUP_ENABLED=false into false
- env › loadConfig › SIGNUP_ENABLED › should turn SIGNUP_ENABLED=yes into false
- env › loadConfig › SIGNUP_ENABLED › should turn SIGNUP_ENABLED=undefined into false
- env › loadConfig › GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET › should build the google config when both variables are set
- env › loadConfig › GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET › should report one error for each missing Google variable in production
- env › loadConfig › GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET › should report only the missing Google variable in production
- env › loadConfig › GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET › should use null without warnings when no Google variable is set outside production
- env › loadConfig › GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET › should use null with a warning naming the missing variable when only one is set outside production
- env › loadConfig › SMTP_* › should build the smtp config when the five variables are set
- env › loadConfig › SMTP_* › should report an error when SMTP_PORT is not a valid port
- env › loadConfig › SMTP_* › should use null without warnings when no SMTP variable is set
- env › loadConfig › SMTP_* › should use null with a warning naming the missing variables when only some are set
- env › loadConfig › frontendDistPath › should resolve frontendDistPath to frontend/dist at the root of the repository
- env › loadConfig › erros reunidos › should list every missing required variable in a single error in production
- env › loadConfig › erros reunidos › should return the complete config for a valid production environment
- env › loadConfig › erros reunidos › should never include secret values in errors or warnings

</details>

<details><summary><code>backend/src/tests/common/crypto.test.ts</code> — 17 testes · motivo: <code>Cannot find module '../../common/crypto'</code></summary>

- crypto › encrypt › should throw when the key does not have 32 bytes
- crypto › encrypt › should return a v1 payload with iv, tag and ciphertext in base64url
- crypto › encrypt › should return different payloads for the same text because the iv is random
- crypto › decrypt › should return the original text after a round trip ("1//0refresh-token")
- crypto › decrypt › should return the original text after a round trip ("texto com acentuação: ação, ñ, 日本")
- crypto › decrypt › should return the original text after a round trip ("")
- crypto › decrypt › should throw when the key does not have 32 bytes
- crypto › decrypt › should throw Invalid encrypted payload for an empty payload
- crypto › decrypt › should throw Invalid encrypted payload for three parts
- crypto › decrypt › should throw Invalid encrypted payload for another version
- crypto › decrypt › should throw Invalid encrypted payload for an iv with 8 bytes
- crypto › decrypt › should throw Invalid encrypted payload for a tag with 8 bytes
- crypto › decrypt › should throw Invalid encrypted payload when the iv was tampered
- crypto › decrypt › should throw Invalid encrypted payload when the tag was tampered
- crypto › decrypt › should throw Invalid encrypted payload when the ciphertext was tampered
- crypto › decrypt › should throw Invalid encrypted payload when the key is another one
- crypto › decrypt › should not include the payload in the error message

</details>

<details><summary><code>backend/src/tests/common/sendResponse.test.ts</code> — 11 testes · motivo: <code>Cannot find module '../../common/sendResponse'</code></summary>

- sendResponse › sendResponse › should answer 200 with the result when the result is a success
- sendResponse › sendResponse › should answer the given successStatus when the result is a success
- sendResponse › sendResponse › should answer undefined with status 400
- sendResponse › sendResponse › should answer undefined with status 401
- sendResponse › sendResponse › should answer undefined with status 404
- sendResponse › sendResponse › should answer undefined with status 422
- sendResponse › sendResponse › should answer undefined with status 429
- sendResponse › sendResponse › should answer undefined with status 500
- sendResponse › sendResponse › should answer undefined with status 502
- sendResponse › sendResponse › should ignore successStatus when the result is a failure
- sendResponse › sendResponse › should answer 500 when a failure has no code

</details>

<details><summary><code>backend/src/tests/middlewares/notFound.test.ts</code> — 2 testes · motivo: <code>Cannot find module '../../middlewares/notFound'</code></summary>

- notFound › notFound › should answer 404 with the standard body for an unknown GET
- notFound › notFound › should answer 404 with the standard body for an unknown POST

</details>

<details><summary><code>backend/src/tests/middlewares/errorHandler.test.ts</code> — 6 testes · motivo: <code>Cannot find module '../../middlewares/errorHandler'</code></summary>

- errorHandler › errorHandler › should answer 400 VALIDATION Malformed JSON when the body is not valid JSON
- errorHandler › errorHandler › should answer 400 VALIDATION Payload too large when the body passes 256kb
- errorHandler › errorHandler › should answer 400 VALIDATION Invalid request body for other client errors of the body parser
- errorHandler › errorHandler › should log and answer 500 INTERNAL without exposing the error
- errorHandler › errorHandler › should answer 500 INTERNAL when an async handler rejects
- errorHandler › errorHandler › should pass the same error to the next error handler when the response already started

</details>

<details><summary><code>backend/src/tests/routes/healthRoutes.test.ts</code> — 5 testes · motivo: <code>Cannot find module '../../app'</code></summary>

- healthRoutes › GET /api/health › should answer 200 with status ok
- healthRoutes › GET /api/health › should answer 200 when no database is configured
- healthRoutes › GET /api/health › should not require a session cookie
- healthRoutes › GET /api/health › should answer HEAD with 200 and no body
- healthRoutes › GET /api/health › should answer 404 NOT_FOUND for other methods

</details>

<details><summary><code>backend/src/tests/routes/pipeline.test.ts</code> — 22 testes · motivo: <code>Cannot find module '../../app'</code></summary>

- createApp › pipeline › should trust the first proxy (Render)
- createApp › pipeline › should send the Content-Security-Policy of section 3.8
- createApp › pipeline › should keep the other helmet defaults
- createApp › pipeline › should parse JSON bodies under 256kb and keep going through the pipeline
- createApp › pipeline › should answer 400 Malformed JSON before any route
- createApp › pipeline › should answer 400 Payload too large for bodies over 256kb
- createApp › pipeline › should answer 404 NOT_FOUND for /api without a session
- createApp › pipeline › should answer 404 NOT_FOUND for /api/rota-que-nao-existe without a session
- createApp › pipeline › should answer 404 NOT_FOUND for /api/recurso/inexistente/123 without a session
- createApp › frontend estático › should serve /assets/index-abc123.js with the immutable cache
- createApp › frontend estático › should serve /fonts/Roboto-Regular.woff2 with the immutable cache
- createApp › frontend estático › should serve /wallpapers/cromado.jpg with the immutable cache
- createApp › frontend estático › should serve index.html with no-cache when it is requested by name
- createApp › frontend estático › should keep the default cache of express.static for other files
- createApp › frontend estático › should answer / with index.html and no-cache
- createApp › frontend estático › should answer /busca with index.html and no-cache
- createApp › frontend estático › should answer /album/album-123 with index.html and no-cache
- createApp › frontend estático › should answer /recuperar-senha with index.html and no-cache
- createApp › frontend estático › should answer HEAD on a SPA route with 200
- createApp › frontend estático › should not fall back to index.html for methods other than GET and HEAD
- createApp › frontend estático › should answer unknown /api routes with the JSON notFound even with the frontend built
- createApp › frontend estático › should not serve the frontend when frontendDistPath does not exist

</details>

<details><summary><code>frontend/src/tests/api/httpClient.test.ts</code> — 15 testes · motivo: <code>Cannot find module '../../shared/api/httpClient'</code></summary>

- httpClient › request › should call fetch on /api + path with same-origin credentials and JSON content type
- httpClient › request › should keep the given method and body and merge extra headers
- httpClient › request › should return the body of a successful response
- httpClient › request › should return the error body of the API unchanged
- httpClient › request › should dispatch auth:unauthorized when a path outside /auth/ answers UNAUTHORIZED
- httpClient › request › should not dispatch auth:unauthorized for /auth/me
- httpClient › request › should not dispatch auth:unauthorized for /auth/login
- httpClient › request › should not dispatch auth:unauthorized for /auth/password/reset
- httpClient › request › should return INTERNAL with the connection message when fetch rejects
- httpClient › request › should return INTERNAL with the connection message when the body is not JSON
- httpClient › requestBinary › should send the blob with its own content type using PUT by default
- httpClient › requestBinary › should use the given method
- httpClient › requestBinary › should return the body of the response
- httpClient › requestBinary › should dispatch auth:unauthorized when the API answers UNAUTHORIZED
- httpClient › requestBinary › should return INTERNAL with the connection message when fetch rejects

</details>

## 6. Decisões de desenho

1. **`authenticate` aplicado por router e por rota protegida** (proposta padrão do ponto 1). Mantém os nomes `createAuthRouter` e `createGoogleDriveIntegrationRouter` da seção 5, que misturam rotas públicas e protegidas, sem dividi-los. Descartado: o portão único `app.use("/api", authenticate)` depois das rotas públicas, que obrigaria a dividir esses routers e faria uma rota inexistente responder `401` sem sessão.
2. **`frontendDistPath` no `AppConfig`.** O `loadConfig` calcula `path.resolve(__dirname, "../../../frontend/dist")` (o `config/env.ts` fica três níveis abaixo da raiz em `src/` e em `dist/`), e o `app.ts` usa `config.frontendDistPath`. Assim o `app.ts` não lê `process.env` e os testes apontam para uma pasta temporária. Descartado: calcular o caminho dentro do `app.ts` (seção 3.1), que impediria testar os estáticos sem escrever no `frontend/dist` real.
3. **Mensagens do `errorHandler`:** `"Malformed JSON"`, `"Payload too large"` (fixada pela seção 5) e `"Invalid request body"` para os demais erros 4xx do leitor de corpo (ex.: charset não suportado), que de outro modo virariam `500`. Todas com `400 VALIDATION`. Com `res.headersSent`, o erro segue para o `next(error)` do Express, que encerra a conexão.
4. **Validações do `loadConfig` além das ausências:** `PORT` e `SMTP_PORT` inteiros de 1 a 65535; `JWT_SECRET` com 32 caracteres ou mais (erro em produção, aviso em dev, seção 3.3); `JWT_EXPIRES_IN` no formato `<n>s|m|h|d` (vira `sessionMaxAgeMs` para o `maxAge` do cookie, seção 3.5); `ENCRYPTION_KEY` precisa decodificar para 32 bytes; `APP_URL` com `http(s)://`, sem barra final. SMTP parcial cai no `ConsoleEmailProvider` como a seção 3.9 manda, mas com aviso listando as ausentes. Os avisos de "sem banco", "sem Google" e "sem SMTP" ficam com o `container.ts`, que é quem escolhe a implementação.
5. **Formato da criptografia `v1.<iv>.<tag>.<ciphertext>` em base64url**, com IV de 12 bytes e tag de 16. A versão permite trocar o algoritmo sem invalidar os registros já gravados. Os erros são `Error` comum (viram `INTERNAL` num service).
6. **Versões fixadas para a implementação** (verificadas no npm em 2026-12-05):
   - **TypeScript `~5.9.3`** nos dois workspaces. O `ts-jest` 29.4.15 só aceita `typescript >=4.3 <7`, e o TypeScript 6.0.3 recusa o `"moduleResolution": "node"` que a seção 7.1 exige no `tsconfig.jest.json` (erro TS5107, reproduzido). A versão mais recente, 7.0.2, não é aceita pelo `ts-jest`.
   - `jest` 30, `jest-environment-jsdom` 30, `ts-jest` 29.4; `express` 5; `helmet` 8; `concurrently` `^9` (como a seção 3.1, embora a 10 exista); React **18.3** na Parte 02 (seção 1; a 19 existe, mas o prompt fixa a 18).
   - O `ts-jest` declara obsoleta a opção `isolatedModules` dele: os testes do projeto rodam no modo padrão, com checagem de tipos.
7. **`"node"` nos `types` do `frontend/tsconfig.jest.json`** (acréscimo à lista da seção 7.1). A própria seção 7.1 pede o polyfill de `TextEncoder` vindo de `util`, e a 7.3 pede `global.fetch = jest.fn()`. Os dois só compilam com os tipos do Node (verificado: sem `"node"`, `tsc` acusa TS2307 em `util` e TS2304 em `global`). O `tsconfig.json` do app continua sem `node`, então o código do front não enxerga APIs do Node.
8. **`server.ts` sem `try/catch` no `loadConfig`.** O erro sobe, o Node imprime a mensagem com todas as variáveis e sai com código 1. O fail fast fica sem código extra e sem uma decisão impossível de testar (o `server.ts` não é importado em teste).

## 7. Pontos para sua orientação

1. **Onde o `authenticate` entra no pipeline (afeta o `404` de rota inexistente).** A seção 5 diz "rotas públicas → authenticate → rotas protegidas", mas `createAuthRouter` mistura rotas públicas (`login`, `register`, `password/*`) e protegidas (`me`, `logout`), e o mesmo vale para a integração do Google (`callback` público, `connect` protegido).
   - **Proposta padrão:** aplicar o `authenticate` na montagem de cada router protegido e nas rotas protegidas dos routers mistos. Uma rota `/api` inexistente responde sempre `404 NOT_FOUND`. Impacto: nenhum router precisa ser dividido. O risco de esquecer o `authenticate` numa rota nova fica coberto pelo teste obrigatório de `401` sem cookie em toda rota protegida (seção 7.2) e pela revisão de segurança da Parte 13.
   - Alternativa: um portão único `app.use("/api", authenticate)` depois das rotas públicas. Impacto: protegido por padrão, mas exige dividir `createAuthRouter` e `createGoogleDriveIntegrationRouter` em duas partes. Uma rota inexistente passa a responder `401` sem sessão, e o teste de `404` desta parte muda.
2. **`engines.node` do `package.json` raiz.** A seção 1 fixa `">=20"`. O prompt não fixa a versão do Vite, e as versões atuais que a Parte 02 vai usar, Vite 8.4 e `@vitejs/plugin-react` 6.3, declaram `"node": "^20.19.0 || >=22.12.0"` (conferido no npm em 2026-12-05). Além disso, o Node 20 saiu de suporte em 30/04/2026.
   - **Proposta padrão:** `"engines": { "node": "^20.19.0 || >=22.12.0" }`. Na Parte 05, a versão do Node da Render fica fixada (variável `NODE_VERSION`) numa LTS dentro dessa faixa. Impacto: com Node 20.0 a 20.18, o `npm install` avisa logo, em vez de o build do front quebrar depois. Esta máquina usa Node 26.13.1, que atende.
   - Alternativa A: manter `">=20"` e usar o Vite 8 assim mesmo. Impacto: nenhuma mudança de texto, mas o `engines` promete o que não cumpre, porque o build do front falha com Node 20 anterior a 20.19.
   - Alternativa B: manter `">=20"` e fixar o Vite 6.4 com o `@vitejs/plugin-react` 4.7, que aceitam Node 20.0 (o `@tailwindcss/vite` 4.3 aceita Vite 5 a 8). Impacto: o `engines` fica correto, mas o front nasce duas versões maiores atrás do Vite atual.

## 8. Como revisar

Ordem de leitura sugerida:

1. `docs/diagramas/fluxo/pipeline-requisicao.md`: a ordem de montagem (tabela "Contrato de montagem"), as diretivas da CSP e as regras de cache. Decida o ponto 1.
2. `docs/diagramas/sequencia/tratamento-de-erros.md`: as mensagens e os códigos de cada ramo; o `httpClient` nunca lança.
3. `docs/diagramas/sequencia/health.md`: resposta e ausência de acesso ao banco.
4. `docs/diagramas/atividade/configuracao.md`: a tabela do `AppConfig` e as regras de cada variável. Confira se os padrões de dev e as validações extras (decisão 4) fazem sentido para você.
5. `docs/diagramas/atividade/criptografia.md`: o formato `v1`, que vai ficar gravado no banco na Parte 06.
6. Os testes em `backend/src/tests/` e `frontend/src/tests/`. Cada arquivo indica o diagrama de origem na primeira linha.

## 9. Checklist para a fase de implementação

- [ ] Os 5 diagramas desta parte com status APROVADO no índice e no próprio arquivo
- [ ] Ponto 1 (`authenticate`) e ponto 2 (`engines.node`) decididos e registrados em "Revisões" deste relatório
- [ ] Os 11 arquivos de teste existem: `backend/src/tests/{config/env,common/crypto,common/sendResponse,middlewares/notFound,middlewares/errorHandler,routes/healthRoutes,routes/pipeline}.test.ts`, `backend/src/tests/helpers/{testConfig,testApp}.ts`, `frontend/src/tests/{setup.ts,api/httpClient.test.ts}`
- [ ] Antes do código, `npm test` (depois de criar só as configs) falha apenas pelos 136 testes da lista de falhas esperadas, todos com `Cannot find module`
- [ ] `typescript` fixado em `~5.9.3` nos dois workspaces; `ts-jest` 29.4.x; `jest` e `jest-environment-jsdom` 30
- [ ] `backend/tsconfig.json` com `esModuleInterop: true` (os testes usam `import express from "express"`, `import request from "supertest"`, `import path from "path"`)
- [ ] `frontend/tsconfig.jest.json` com `"types": ["jest", "@testing-library/jest-dom", "node"]` e `@types/node` nas `devDependencies` do front
- [ ] `config/env.ts` exporta `loadConfig`, `AppConfig`, `DEV_JWT_SECRET` (≥ 32 caracteres) e `DEV_ENCRYPTION_KEY` (32 bytes)
- [ ] `container.ts` exporta `AppDeps`, `AppRepositories`, `AppIntegrations` e `buildDependencies`; `app.ts` exporta `createApp(deps): Express`
- [ ] Testes complementares escritos junto com o código: `GenerateCustomId` (instância e classe), `buildDependencies`
- [ ] `npm test` na raiz → 136 testes derivados passando + os complementares, com cobertura registrada no `PARTE-01.md`

## Revisões

### Revisão 1 — aprovação (2026-12-05)

- O usuário respondeu "aprovado" sem comentar os pontos de orientação. Valem as propostas padrão:
  - **Ponto 1:** o `authenticate` é aplicado na montagem de cada router protegido e em cada rota protegida dos routers mistos. Os diagramas e os testes já mostravam isso, então nada mudou neles.
  - **Ponto 2:** o `package.json` raiz terá `"engines": { "node": "^20.19.0 || >=22.12.0" }`. O `PLANO.md` (Parte 01) foi atualizado, com uma linha no histórico. Nenhum diagrama ou teste muda.
- Os 5 diagramas passaram para APROVADO, no índice e no próprio arquivo. No `PLANO.md`, os acréscimos da engenharia (`atividade/configuracao.md`, `atividade/criptografia.md` e `tests/helpers/testApp.ts`) foram marcados como aprovados.
