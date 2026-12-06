# Parte 01 — Fundação do back-end

- **Status:** APROVADA (2026-12-05)
- **Data:** 2026-12-05
- **Parte anterior:** 00 — status verificado: APROVADA (2026-12-05)

## 1. Verificação de entrada

| Item verificado | Resultado |
|---|---|
| Status da parte anterior | Parte 00 APROVADA em 2026-12-05 |
| Arquivos do relatório anterior presentes | relatório de engenharia da Parte 01: os 5 diagramas existem com status APROVADO (no índice e no arquivo); os 11 arquivos de teste existem (7 suítes e 2 helpers do back-end, `setup.ts` e `api/httpClient.test.ts` do front) |
| Checklist da parte anterior (item a item) | checklist da fase de implementação de `PARTE-01-engenharia.md`: diagramas APROVADO ✓; pontos 1 e 2 decididos e registrados na Revisão 1 ✓; 11 arquivos de teste ✓; falhas antes do código iguais à lista ✓ (linha abaixo); `typescript` `~5.9.3`, `ts-jest` 29.4.15 e `jest` 30.5.2 nos dois workspaces ✓; `esModuleInterop` no back-end ✓; `"node"` nos `types` do `tsconfig.jest.json` e `@types/node` no front ✓; exports de `env.ts`, `container.ts` e `app.ts` ✓ (seção 3); testes complementares de `GenerateCustomId` e `buildDependencies` ✓; cobertura registrada ✓ (seção 8) |
| `npm test` | antes desta fase não havia `package.json`. Com as configs criadas e antes de qualquer código de produção: back-end com 7 suítes falhando e frontend com 1 suíte falhando, sem nenhum teste executado |
| Engenharia desta parte | APROVADA em 2026-12-05 (`PARTE-01-engenharia.md`, Revisão 1: propostas padrão dos pontos 1 e 2) |
| Falhas antes do código | iguais à lista de falhas esperadas: as 8 suítes falham por módulo ausente (`../../config/env`, `../../common/crypto`, `../../common/sendResponse`, `../../middlewares/notFound`, `../../middlewares/errorHandler`, `../../app` e `../../shared/api/httpClient`). Com a checagem de tipos do ts-jest ligada, a mensagem chega como `TS2307: Cannot find module ... or its corresponding type declarations`. A suíte do `sendResponse` também lista `../../enums/ErrorCode` e `../../interfaces/IApiResponse`, que são o mesmo motivo |
| Divergências encontradas e corrigidas | nenhuma |

## 2. Objetivo

Deixar o monorepo funcionando, com:
- os contratos base da seção 4;
- a configuração validada com fail fast;
- `GET /api/health`;
- os middlewares `notFound` e `errorHandler`;
- o `helmet` com a CSP da seção 3.8;
- os estáticos do front com cache e fallback SPA;
- a criptografia AES-256-GCM;
- o `httpClient` do front;
- o Jest configurado e passando nos dois workspaces.

## 3. Arquivos

| Caminho | Ação | Conteúdo principal (exports) |
|---|---|---|
| `package.json` | criado | workspaces `backend` e `frontend`; scripts da seção 3.1; `engines.node` `"^20.19.0 \|\| >=22.12.0"` (ponto 2); `concurrently` `^9` |
| `package-lock.json` | criado | gerado pelo `npm install` |
| `.gitignore` | alterado | acrescenta `node_modules/`, `dist/`, `coverage/`, `frontend/visual/output/`, `.env` e `.env.*` (exceto `.env.example`) |
| `backend/package.json` | criado | scripts `dev`, `build`, `start` e `test`; dependências `express` 5.3, `helmet` 8.3, `cookie-parser` 1.4, `dotenv` 18 |
| `backend/tsconfig.json` | criado | `target ES2020`, `module commonjs`, `lib ES2022`, `strict`, `esModuleInterop`, `types: ["node", "jest"]`, `src/` inteiro |
| `backend/tsconfig.build.json` | criado | estende o anterior, exclui `src/tests` e usa só os tipos do Node |
| `backend/jest.config.js` | criado | igual à seção 7.1 |
| `backend/.env.example` | criado | todas as variáveis da seção 3.3, com exemplos fictícios |
| `backend/src/enums/ErrorCode.ts` | criado | `ErrorCode` (seção 4) |
| `backend/src/interfaces/IApiResponse.ts` | criado | `IApiResponse<T>` |
| `backend/src/interfaces/IRepository.ts` | criado | `IRepository<T>` |
| `backend/src/interfaces/IOwnedRepository.ts` | criado | `IOwnedRepository<T>` |
| `backend/src/common/DomainError.ts` | criado | `DomainError` |
| `backend/src/common/ExternalServiceError.ts` | criado | `ExternalServiceError` |
| `backend/src/common/generateId.ts` | criado | `GenerateCustomId(instance)` |
| `backend/src/common/sendResponse.ts` | criado | `sendResponse(res, result, successStatus = 200)` |
| `backend/src/common/crypto.ts` | criado | `encrypt(plainText, key)` e `decrypt(payload, key)` |
| `backend/src/config/env.ts` | criado | `loadConfig(env = process.env)`, `AppConfig`, `DEV_JWT_SECRET` (55 caracteres) e `DEV_ENCRYPTION_KEY` (32 bytes) |
| `backend/src/routes/healthRoutes.ts` | criado | `createHealthRouter()` |
| `backend/src/middlewares/notFound.ts` | criado | `notFound` |
| `backend/src/middlewares/errorHandler.ts` | criado | `errorHandler` |
| `backend/src/types/express.d.ts` | criado | `Request.userId?: string` (declaration merging) |
| `backend/src/container.ts` | criado | `AppDeps`, `AppRepositories`, `AppIntegrations` e `buildDependencies(config)` |
| `backend/src/app.ts` | criado | `createApp(deps): Express` |
| `backend/src/server.ts` | criado | `dotenv` → `loadConfig` → `buildDependencies` → `createApp` → `listen` |
| `backend/src/tests/common/generateId.test.ts` | criado | complementar: prefixo e UUID, ids diferentes, classe no lugar da instância |
| `backend/src/tests/common/errors.test.ts` | criado | complementar: `DomainError` e `ExternalServiceError` (`instanceof` e `name`) |
| `backend/src/tests/config/envEdgeCases.test.ts` | criado | complementar: espaços nas pontas, segredo só com espaços, chave em base64url |
| `backend/src/tests/middlewares/errorHandlerEdgeCases.test.ts` | criado | complementar: valor lançado que não é `Error`, e erro com `type` de corpo e status 5xx |
| `backend/src/tests/types/express.test.ts` | criado | complementar: `req.userId` tipado e visível entre middlewares |
| `backend/src/tests/container.test.ts` | criado | complementar: `buildDependencies` |
| `frontend/package.json` | criado | `"type": "module"`, script `test`, dependências de teste |
| `frontend/tsconfig.json` | criado | base do front (DOM, `bundler`, `strict`, `noEmit`, `types: []`, exclui `src/tests`) |
| `frontend/tsconfig.jest.json` | criado | overrides da seção 7.1, mais `"isolatedModules": false` e `"node"` nos `types` |
| `frontend/jest.config.cjs` | criado | igual à seção 7.1 |
| `frontend/src/shared/types/IApiResponse.ts` | criado | `ErrorCode` (union) e `IApiResponse<T>` |
| `frontend/src/shared/api/httpClient.ts` | criado | `request<T>(path, options)` e `requestBinary<T>(path, body, method = "PUT")` |
| `docs/diagramas/*` (os 5 da parte) e `docs/diagramas/README.md` | alterado | status IMPLEMENTADO depois da conferência final |
| `docs/PLANO.md`, `docs/ESTADO.md`, `docs/relatorios/PARTE-01-engenharia.md` | alterado | aprovação da engenharia, ponto 2 no plano e estado atual |

Os testes derivados, os helpers e o `setup.ts` foram escritos na engenharia e não mudaram nesta fase.

## 4. Regras de negócio

| Regra | Diagrama | Onde | Teste que cobre | Onde aparece na interface |
|---|---|---|---|---|
| Mapa `ErrorCode` → status HTTP; falha sem `code` → 500 | `sequencia/tratamento-de-erros.md` | `common/sendResponse.ts` | `sendResponse.test.ts` | código HTTP de toda resposta da API |
| `loadConfig` lança um único erro listando todas as variáveis ausentes ou inválidas | `atividade/configuracao.md` | `config/env.ts` | `env.test.ts` ("erros reunidos" e um teste por decisão) | log da inicialização na Render (Parte 05) |
| `JWT_SECRET` e `ENCRYPTION_KEY` com padrão de dev e aviso fora de produção | `atividade/configuracao.md` | `config/env.ts` | `env.test.ts`, `envEdgeCases.test.ts` | log do `npm run dev` |
| Nenhum segredo em erro ou aviso | `atividade/configuracao.md` | `config/env.ts` | `env.test.ts` ("should never include secret values...") | log |
| `/api/health` responde 200 sem tocar no banco | `sequencia/health.md` | `routes/healthRoutes.ts` | `healthRoutes.test.ts` | Health Check da Render (Parte 05) |
| Rota `/api` inexistente → `404 NOT_FOUND`, com ou sem sessão | `sequencia/tratamento-de-erros.md`, `fluxo/pipeline-requisicao.md` | `middlewares/notFound.ts`, `app.ts` | `notFound.test.ts`, `pipeline.test.ts` | — |
| JSON malformado, corpo acima de 256kb ou outro erro do corpo → `400 VALIDATION` | `sequencia/tratamento-de-erros.md` | `middlewares/errorHandler.ts` | `errorHandler.test.ts`, `pipeline.test.ts` | linha de erro dos formulários (Parte 04 em diante) |
| Erro inesperado → `500 INTERNAL` sem expor detalhes; resposta já iniciada → `next(error)` | `sequencia/tratamento-de-erros.md` | `middlewares/errorHandler.ts` | `errorHandler.test.ts`, `errorHandlerEdgeCases.test.ts` | — |
| CSP da seção 3.8 mais os demais padrões do `helmet` | `fluxo/pipeline-requisicao.md` | `app.ts` | `pipeline.test.ts` | navegador (Parte 02 em diante) |
| Cache `immutable` em `/assets/`, `/fonts/` e `/wallpapers/`, `no-cache` no `index.html` e fallback SPA só para GET/HEAD fora de `/api` | `fluxo/pipeline-requisicao.md` | `app.ts` | `pipeline.test.ts` | carregamento do front (Parte 02 em diante) |
| Segredo cifrado com AES-256-GCM no formato `v1`; adulteração → erro sem dados do payload | `atividade/criptografia.md` | `common/crypto.ts` | `crypto.test.ts` | — (refresh token do Google, Parte 06) |
| `httpClient` nunca lança e dispara `auth:unauthorized` fora de `/auth/` | `sequencia/tratamento-de-erros.md` | `shared/api/httpClient.ts` | `httpClient.test.ts` | sessão expirada leva ao login (Parte 04) |
| `GenerateCustomId` recebe a instância, nunca a classe | — (contrato da seção 4) | `common/generateId.ts` | `generateId.test.ts` | — |

## 5. Endpoints

| Método | Rota | Auth | Corpo | Respostas possíveis |
|---|---|---|---|---|
| `GET` e `HEAD` | `/api/health` | não | — | `200 { success: true, data: { status: "ok" } }` (`HEAD` sem corpo) |
| qualquer outro | `/api/health` | não | — | `404 { success: false, error: "Route not found", code: "NOT_FOUND" }` |
| qualquer | `/api/*` inexistente | não | — | `404 NOT_FOUND`; corpo JSON malformado → `400 "Malformed JSON"`; corpo acima de 256kb → `400 "Payload too large"` |
| `GET` e `HEAD` | fora de `/api`, com `frontend/dist` | não | — | arquivo estático, ou `index.html` com `no-cache` (fallback SPA) |

## 6. Banco

Nenhuma migration nem tabela nesta parte. `DATABASE_URL` já é lida e validada, mas o banco entra na Parte 03.

## 7. Variáveis de ambiente novas

Todas as variáveis da seção 3.3 passam a ser lidas pelo `loadConfig`, com as regras de `atividade/configuracao.md`. O `backend/.env.example` lista todas, inclusive `ADMIN_*`, que só o seed vai ler (Parte 04).

| Variável | Regra nesta parte |
|---|---|
| `PORT` | padrão 3000; inteiro de 1 a 65535 |
| `NODE_ENV` | `production` liga as regras de produção; qualquer outro valor segue as de desenvolvimento |
| `DATABASE_URL` | obrigatória em produção; `null` em dev |
| `JWT_SECRET` | obrigatória em produção, com 32 caracteres ou mais; em dev usa padrão com aviso |
| `JWT_EXPIRES_IN` | padrão `7d`; inteiro seguido de `s`, `m`, `h` ou `d`; vira `sessionMaxAgeMs` |
| `ENCRYPTION_KEY` | obrigatória em produção; base64 estrito de 32 bytes; em dev usa padrão com aviso |
| `APP_URL` | obrigatória em produção; `http(s)://`, sem barra final; padrão `http://localhost:5173` em dev |
| `SIGNUP_ENABLED` | só `true` (sem espaços nem diferença de caixa) libera |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | obrigatórias em produção; em dev, só uma definida gera aviso |
| `SMTP_*` | as cinco juntas ou nenhuma; algumas → `null` com aviso; `SMTP_PORT` validada |

## 8. Testes

Comando: `npm test` na raiz (`npm test -w backend && npm test -w frontend`).

| Workspace | Suítes | Testes | Resultado |
|---|---|---|---|
| backend | 13 | 133 (121 derivados + 12 complementares) | todos passando |
| frontend | 1 | 15 (derivados) | todos passando |
| **total** | **14** | **148** (136 derivados + 12 complementares) | **todos passando** |

Cobertura do código de produção (`npx jest --coverage`, sem os testes, os `.d.ts` e o `server.ts`):

| Workspace | Linhas | Ramos | Funções | Observação |
|---|---|---|---|---|
| backend | 100% | 98,4% | 100% | os ramos não cobertos são o padrão `env = process.env` do `loadConfig` e o caso em que só `GOOGLE_CLIENT_SECRET` está definido (`config/env.ts`, linhas 38 e 237). O caso simétrico, só `GOOGLE_CLIENT_ID` definido, tem teste |
| frontend | 100% | 100% | 100% | `shared/api/httpClient.ts` |

Ainda não há models nem services, então a meta de 80% da seção 7.1 começa a valer na Parte 03.

Verificações além do Jest:

| Verificação | Resultado |
|---|---|
| `npx tsc -p tsconfig.json --noEmit` (back-end, com testes) e `npx tsc -p tsconfig.json` (front) | sem erros |
| `npm run build -w backend` | gera `backend/dist/` sem os testes |
| `PORT=3917 node dist/server.js` (sem `.env`) | dois avisos de dev (`JWT_SECRET` e `ENCRYPTION_KEY`) e `aysere.player API listening on http://localhost:3917` |
| `curl` no servidor buildado | `GET /api/health` → `200 {"success":true,"data":{"status":"ok"}}` com a CSP da seção 3.8, `nosniff` e sem `X-Powered-By`; `HEAD` → 200; `/api/nada` → 404 `NOT_FOUND`; `POST /api/health` → 404; JSON malformado → 400 `Malformed JSON`; `GET /` sem `frontend/dist` → 404 |
| `NODE_ENV=production node dist/server.js` sem variáveis | sai com código 1 e a mensagem lista as 6 obrigatórias: `DATABASE_URL`, `JWT_SECRET`, `ENCRYPTION_KEY`, `APP_URL`, `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` |
| `npm run dev -w backend` (`tsx watch`) | sobe na porta pedida, e `GET /api/health` → 200 |

## 9. Fidelidade visual

Não se aplica: a parte não tem tela.

## 10. Decisões assumidas

1. **Scripts dos workspaces só com o que já funciona.** O `package.json` raiz tem todos os scripts da seção 3.1. O `backend/package.json` tem `dev`, `build`, `start` e `test`: `migrate` e `migrate:dev` entram na Parte 03 e `seed:user` e `seed:user:dev` na Parte 04. O `frontend/package.json` tem só `test`: `dev`, `build` e `visual` entram na Parte 02, com o Vite. Assim nenhum script aponta para um arquivo que ainda não existe.
2. **`"isolatedModules": false` no `frontend/tsconfig.jest.json`.** O `tsconfig.json` do front tem `isolatedModules: true`, que o Vite recomenda. Herdado, esse valor faz o ts-jest 29.4 só transpilar, sem checar tipos. Isso foi verificado: com o valor herdado, o erro de módulo ausente vira erro do resolver, e com o override vira `TS2307`. O override mantém os testes do front checando tipos, como os do back-end.
3. **Base do front com `verbatimModuleSyntax: false`, `types: []` e `exclude: ["src/tests"]`.** O `httpClient` da seção 4 importa o tipo `IApiResponse` sem `import type`, o que o `verbatimModuleSyntax` recusaria. `types: []` impede que os tipos do Node e do Jest, instalados na raiz pelos workspaces, vazem para o código do app.
4. **Back-end com `lib: ["ES2022"]`, mantendo `target: ES2020`, e `@types/node` 20.19.** O Node 20.19 já tem as APIs do ES2022. Os tipos do Node 20 impedem o uso de APIs que a versão mínima do `engines` não tem.
5. **`ENCRYPTION_KEY` em base64 estrito.** O `Buffer.from(..., "base64")` aceita lixo e base64url. Por isso a chave só vale se a volta para base64 reproduz o texto e o resultado tem 32 bytes, e a mensagem de erro é a mesma do diagrama. Todos os valores são lidos sem espaços nas pontas. Os dois casos têm teste complementar.
6. **Avisos do `loadConfig` em inglês, com o prefixo `[config]`.** Seguem o idioma das mensagens de erro e citam só o nome da variável.
7. **`app.listen` com callback de erro.** No Express 5, a falha do `listen` (ex.: porta em uso) chega no callback. O `server.ts` relança o erro, o que encerra o processo, em vez de logar "listening" por engano.
8. **`.env.example` com segredos, banco, Google e SMTP vazios** e o exemplo fictício no comentário. Assim, `cp backend/.env.example backend/.env` funciona em dev sem nenhuma conta externa. Os valores de exemplo não são segredos reais.
9. **Testes complementares em arquivos próprios** (`envEdgeCases`, `errorHandlerEdgeCases` etc.). Assim, os arquivos derivados continuam mapeando só os diagramas e a contagem de 136 derivados se mantém.
10. **npm 12 bloqueou os scripts de instalação** do `esbuild` (via `tsx`) e do `@parcel/watcher` (via `jest-haste-map`). Nenhum dos dois faz falta: os binários vêm dos pacotes opcionais da plataforma, e `tsx` e Jest rodaram normalmente. Por isso nada foi liberado em `allowScripts`.

## 11. Pendências e débitos técnicos

- `npm run dev` e `npm run build` na raiz dependem do Vite, que entra na Parte 02. Nesta parte valem `npm run dev -w backend` e `npm run build -w backend`. `npm run visual` também entra na Parte 02, `npm run migrate` na 03 e `npm run seed:user` na 04.
- O `npm install` mostra dois avisos de dependências antigas que vêm do próprio Jest: `glob@10` e `whatwg-encoding@3`. Não há o que fazer aqui; ficam para quando o Jest atualizar.
- Revisar na Parte 05 (deploy) se o npm da Render também bloqueia os scripts de instalação. O build do back-end não precisa deles.

## 12. Como revisar

- Comandos:
  - `npm install`
  - `npm test`
  - `npm run dev -w backend` e depois `curl -i http://localhost:3000/api/health`
  - `npm run build -w backend && npm start`
  - Para ver o fail fast: `NODE_ENV=production npm start`, sem variáveis. O processo sai com código 1 e lista as 6 obrigatórias.
- Ler primeiro:
  - `backend/src/app.ts`: a ordem do pipeline e o cache dos estáticos.
  - `backend/src/config/env.ts`: uma função por variável, na ordem do diagrama.
  - `backend/src/middlewares/errorHandler.ts` e `frontend/src/shared/api/httpClient.ts`.
- Pontos de atenção:
  - As decisões 1 (scripts), 2 (`isolatedModules`) e 5 (base64 estrito).
  - A mensagem de log do `server.ts`.
- Roteiro manual: o mesmo `curl` da seção 8. Ainda não há interface.

## 13. Checklist para a próxima sessão

- [ ] `npm test` → 148 testes passando (back-end: 13 suítes, 133 testes; front: 1 suíte, 15 testes)
- [ ] `backend/src/config/env.ts` exporta `loadConfig`, `AppConfig`, `DEV_JWT_SECRET` e `DEV_ENCRYPTION_KEY`
- [ ] `backend/src/common/` tem `crypto.ts` (`encrypt`, `decrypt`), `generateId.ts` (`GenerateCustomId`), `sendResponse.ts` (`sendResponse`), `DomainError.ts` e `ExternalServiceError.ts`
- [ ] `backend/src/interfaces/` tem `IApiResponse.ts`, `IRepository.ts` e `IOwnedRepository.ts`; `backend/src/enums/ErrorCode.ts` tem os 7 códigos
- [ ] `backend/src/container.ts` exporta `buildDependencies` e `AppDeps`; `backend/src/app.ts` exporta `createApp`; `backend/src/server.ts` é o único arquivo com `listen`
- [ ] `frontend/src/shared/api/httpClient.ts` exporta `request` e `requestBinary`; `frontend/src/shared/types/IApiResponse.ts` exporta `ErrorCode` e `IApiResponse`
- [ ] `npm run build -w backend` gera `backend/dist/server.js`
- [ ] Os 5 diagramas da Parte 01 têm status IMPLEMENTADO no índice e no arquivo
- [ ] `package.json` raiz com `"engines": { "node": "^20.19.0 || >=22.12.0" }`

## 14. Próxima parte

**02 — Sistema de design.** A parte começa pela fase de engenharia. O primeiro arquivo é `docs/diagramas/fluxo/bundles.md` (atualização), seguido de `docs/diagramas/atividade/aparencia.md`.

## Engenharia

| Diagrama | Testes derivados | Resultado |
|---|---|---|
| `fluxo/pipeline-requisicao.md` | `routes/pipeline.test.ts` (22) | todos passando |
| `sequencia/tratamento-de-erros.md` | `common/sendResponse.test.ts` (11), `middlewares/notFound.test.ts` (2), `middlewares/errorHandler.test.ts` (6), `frontend: api/httpClient.test.ts` (15) | todos passando |
| `sequencia/health.md` | `routes/healthRoutes.test.ts` (5) | todos passando |
| `atividade/configuracao.md` | `config/env.test.ts` (58) | todos passando |
| `atividade/criptografia.md` | `common/crypto.test.ts` (17) | todos passando |

Conferência final, diagrama contra código; os 5 passaram para IMPLEMENTADO:

- **`pipeline-requisicao.md`:** a montagem em `createApp` segue a tabela "Contrato de montagem":
  - passos 1–5 e 8–10 nesta ordem;
  - passos 6 e 7 reservados para as Partes 04+, com comentário no lugar;
  - CSP com as 6 diretivas;
  - `frontendDistPath` lido do `AppConfig`;
  - cache e fallback como nas decisões do diagrama.
- **`tratamento-de-erros.md`:** o `errorHandler` trata os três ramos do `express.json` antes da exceção inesperada, e dentro dela confere `res.headersSent`, como no diagrama.
  - As mensagens e os códigos são os mesmos.
  - `notFound` e `sendResponse` são iguais ao contrato.
  - O `httpClient` lê o corpo, dispara `auth:unauthorized` só fora de `/auth/` e nunca lança. A leitura comum aos dois métodos ficou no helper interno `readBody`, que não aparece no diagrama.
- **`health.md`:** `createHealthRouter()` sem dependências; `GET` responde com o corpo do contrato; `HEAD` vem do Express; outro método cai no `notFound`.
- **`configuracao.md`:**
  - O `loadConfig` percorre as variáveis na ordem do diagrama, com as mesmas mensagens de erro e os mesmos avisos.
  - Lança `Invalid environment configuration: ` seguido dos erros unidos por `; `.
  - O `server.ts` segue `dotenv` → `loadConfig()` → `buildDependencies` → `createApp` → `listen`, sem `try/catch`. O padrão do parâmetro é `process.env`, como no diagrama.
  - Detalhes que não mudam o desenho (decisão 5): valores lidos sem espaços nas pontas e base64 estrito.
- **`criptografia.md`:** `encrypt` e `decrypt` seguem as duas raias, com o mesmo formato `v1`, os tamanhos 12 e 16 e as mesmas mensagens. A checagem de formato ficou em dois `if`, antes e depois de decodificar o iv e a tag, com a mesma saída de erro.

Voltas à engenharia durante a implementação: nenhuma.

## Alterações em partes anteriores

- `docs/PLANO.md` (criado na Parte 00):
  - Parte 01 com `engines.node` `"^20.19.0 || >=22.12.0"` (ponto 2 da engenharia).
  - Acréscimos da engenharia marcados como aprovados.
  - Duas linhas novas no histórico.
- `docs/diagramas/README.md` (criado na Parte 00): linhas dos 5 diagramas da Parte 01, agora IMPLEMENTADO.
- `.gitignore` (anterior ao projeto): só acréscimos.
