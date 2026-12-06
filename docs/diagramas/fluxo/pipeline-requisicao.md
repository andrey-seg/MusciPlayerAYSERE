# Pipeline de requisição do Express (`createApp`)

Mostra a ordem em que `createApp(deps)` monta o Express e o caminho de uma requisição até a resposta: cabeçalhos de segurança, leitura do corpo, rotas públicas, rotas protegidas, `notFound` da API, estáticos do front com a política de cache e, por último, o `errorHandler`. As etapas marcadas com a parte entram no pipeline quando aquela parte for implementada; a posição delas já fica fixada aqui.

- **Cobre:** 3.1 (estáticos e cache), 3.5 (`trust proxy`, rotas públicas), 3.6 (banda de saída), 3.8 (CSP do `helmet`), 5 (ordem em `app.ts`, middlewares `notFound` e `errorHandler`, `container.ts`/`app.ts`/`server.ts`)
- **Parte:** criado na 01
- **Status:** IMPLEMENTADO (2026-12-05)

```mermaid
flowchart LR
    req(["Requisição HTTP"]) --> trust["app.set('trust proxy', 1)<br/>IP real atrás do proxy da Render"]
    trust --> helmet["helmet(contentSecurityPolicy)<br/>CSP da seção 3.8 + padrões do helmet"]
    helmet --> json["express.json({ limit: '256kb' })"]
    json -- "corpo inválido<br/>next(erro)" --> errorHandler
    json --> cookies["cookieParser()"]
    cookies --> publicRoutes

    subgraph publicRoutes["Rotas públicas (sem authenticate)"]
        direction TB
        health["/api/health<br/>createHealthRouter()<br/>(Parte 01)"]
        authPublic["/api/auth/login · /register · /password/*<br/>createAuthRouter() (Parte 04)"]
        callback["/api/integrations/google-drive/callback<br/>createGoogleDriveIntegrationRouter() (Parte 06)"]
    end

    publicRoutes -- "nenhuma rota pública atendeu" --> protectedRoutes

    subgraph protectedRoutes["Rotas protegidas: authenticate antes do handler (Partes 04+)"]
        direction TB
        authGate{"authenticate:<br/>cookie token válido<br/>e tv igual?"}
        handlers["/api/auth/me · /logout · /api/me/* · /api/drive/*<br/>/api/integrations/google-drive/connect<br/>/api/library/* · /api/tracks/* · /api/albums/* · /api/playlists/*"]
        authGate -- "sim: req.userId" --> handlers
    end

    authGate -- "não" --> unauthorized["401 UNAUTHORIZED<br/>formato IApiResponse"]

    protectedRoutes -- "nenhuma rota /api atendeu" --> notFound["app.use('/api', notFound)<br/>404 { success: false,<br/>error: 'Route not found',<br/>code: 'NOT_FOUND' }"]

    protectedRoutes -- "caminho fora de /api" --> hasDist{"config.frontendDistPath<br/>existe?<br/>(verificado uma vez<br/>em createApp)"}
    hasDist -- "não (dev: o Vite<br/>serve o front em :5173)" --> express404["404 padrão do Express"]
    hasDist -- "sim" --> isFile{"arquivo existe<br/>em frontend/dist?"}
    isFile -- "sim" --> cacheRule{"pasta do arquivo"}
    cacheRule -- "/assets/ · /fonts/ · /wallpapers/" --> immutable["200 + Cache-Control:<br/>public, max-age=31536000, immutable"]
    cacheRule -- "index.html" --> noCache["200 + Cache-Control: no-cache"]
    cacheRule -- "outro arquivo" --> defaultCache["200 com o cache padrão<br/>do express.static"]
    isFile -- "não" --> isGet{"método GET ou HEAD?"}
    isGet -- "sim (fallback SPA)" --> spa["200 index.html<br/>Cache-Control: no-cache"]
    isGet -- "não" --> express404

    health -. "erro inesperado" .-> errorHandler
    handlers -. "erro inesperado<br/>(Express 5 encaminha a rejeição)" .-> errorHandler
    errorHandler["errorHandler (último)<br/>ver sequencia/tratamento-de-erros.md"]
```

## Contrato de montagem

| Ordem | Chamada em `app.ts` | Parte |
|---|---|---|
| 1 | `app.set("trust proxy", 1)` | 01 |
| 2 | `app.use(helmet({ contentSecurityPolicy: { directives } }))` | 01 |
| 3 | `app.use(express.json({ limit: "256kb" }))` | 01 |
| 4 | `app.use(cookieParser())` | 01 |
| 5 | `app.use("/api/health", createHealthRouter())` | 01 |
| 6 | rotas públicas: `app.use("/api/auth", createAuthRouter(...))` (login, register, password/*), `app.use("/api/integrations/google-drive", createGoogleDriveIntegrationRouter(...))` (callback) | 04, 06 |
| 7 | rotas protegidas: `authenticate` aplicado na montagem de cada router protegido (`app.use("/api/tracks", authenticate, createTrackRouter(...))`) e em cada rota protegida de router misto (`/api/auth/me`, `/api/auth/logout`, `/api/integrations/google-drive/connect`) | 04+ |
| 8 | `app.use("/api", notFound)` | 01 |
| 9 | se `existsSync(config.frontendDistPath)`: `express.static(config.frontendDistPath, { index: false, setHeaders })` e o fallback SPA para `GET`/`HEAD` fora de `/api` | 01 |
| 10 | `app.use(errorHandler)` | 01 |

**Diretivas da CSP** (`helmet`, mantendo os demais padrões dele): `default-src 'self'`, `connect-src 'self' https://www.googleapis.com`, `media-src 'self' blob:`, `img-src 'self' data: blob:`, `font-src 'self'`, `form-action 'self' https://accounts.google.com`.

**`frontendDistPath`** vem do `AppConfig` (ver `atividade/configuracao.md`): `loadConfig` resolve `path.resolve(__dirname, "../../../frontend/dist")` a partir de `config/env.ts`, que fica três níveis abaixo da raiz tanto em `backend/src/` quanto em `backend/dist/`. Assim `app.ts` continua sem ler `process.env` e os testes apontam o caminho para uma pasta temporária.

**Posição do `authenticate`** (passo 7): decidida na aprovação da engenharia da Parte 01 (2026-12-05), pela proposta padrão do ponto de orientação 1. Ele é aplicado em cada router ou rota protegida, e uma rota `/api` inexistente responde sempre `404 NOT_FOUND`, com ou sem sessão.
