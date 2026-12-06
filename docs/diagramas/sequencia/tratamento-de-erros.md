# Tratamento de erros de ponta a ponta

Mostra como qualquer chamada da API chega a um `IApiResponse<T>` e a um status HTTP: o `httpClient` do front (que nunca lança), o Express com o `errorHandler` e o `notFound`, e o padrão controller → service → repositório, em que o service nunca lança e o controller responde só por `sendResponse`. Os participantes `XController`, `XService` e `IXRepository` representam qualquer recurso (ex.: `TrackController`, `TrackService`, `ITrackRepository`).

- **Cobre:** 4 (contratos base: `ErrorCode`, `IApiResponse`, `DomainError`, `ExternalServiceError`, `sendResponse`, `httpClient`), 5 (services, controllers, middlewares `notFound` e `errorHandler`), 6.3 (camada `api/`), 3.5 (`authenticate` e `rateLimiters`, Parte 04)
- **Parte:** criado na 01
- **Status:** IMPLEMENTADO (2026-12-05)

```mermaid
sequenceDiagram
    participant Hook as Hook ou AuthContext (front)
    participant Http as httpClient.request() / requestBinary()
    participant Win as window
    participant App as Express (createApp)
    participant Mw as authenticate · rateLimiters (Parte 04)
    participant Ctrl as XController
    participant Svc as XService
    participant Repo as IXRepository / integração
    participant Send as sendResponse()
    participant NF as notFound
    participant EH as errorHandler

    Hook->>Http: request<T>(path, options)
    activate Http
    Http->>App: fetch("/api" + path, { credentials: "same-origin", "Content-Type": "application/json" })
    activate App

    alt express.json falha: JSON malformado
        App->>EH: next(erro type "entity.parse.failed")
        EH-->>Http: 400 { success: false, error: "Malformed JSON", code: "VALIDATION" }
    else express.json falha: corpo acima de 256kb
        App->>EH: next(erro type "entity.too.large")
        EH-->>Http: 400 { success: false, error: "Payload too large", code: "VALIDATION" }
    else express.json falha: outro erro 4xx do corpo (ex.: charset não suportado)
        App->>EH: next(erro com status 4xx)
        EH-->>Http: 400 { success: false, error: "Invalid request body", code: "VALIDATION" }
    else nenhuma rota /api atende
        App->>NF: notFound(req, res)
        NF-->>Http: 404 { success: false, error: "Route not found", code: "NOT_FOUND" }
    else rota protegida sem sessão válida (Parte 04)
        App->>Mw: authenticate(req, res, next)
        Mw-->>Http: 401 { success: false, error, code: "UNAUTHORIZED" }
    else excesso de tentativas em login, cadastro ou esqueci a senha (Parte 04)
        App->>Mw: rateLimiters
        Mw-->>Http: 429 { success: false, error, code: "RATE_LIMITED" }
    else rota existente
        App->>Ctrl: handler(req, res)
        activate Ctrl
        alt req.userId ausente em rota protegida (defesa extra)
            Ctrl->>Send: sendResponse(res, { success: false, error, code: UNAUTHORIZED })
            Send-->>Http: 401
        else formato inválido (campo obrigatório ausente ou tipo primitivo errado)
            Ctrl->>Send: sendResponse(res, { success: false, error, code: VALIDATION })
            Send-->>Http: 400 (o service não é chamado)
        else formato válido
            Ctrl->>Svc: metodo(userId, input)
            activate Svc
            Svc->>Repo: findById(id) / save(entidade) / chamada externa
            activate Repo
            Repo-->>Svc: entidade, null, lista ou erro
            deactivate Repo
            alt entidade ausente ou de outro usuário
                Svc-->>Ctrl: { success: false, error: "Cannot find <entity>.", code: NOT_FOUND }
            else regra do model violada (DomainError)
                Svc-->>Ctrl: { success: false, error: error.message, code: BUSINESS_RULE }
            else integração falhou (ExternalServiceError)
                Svc-->>Ctrl: { success: false, error: error.message, code: EXTERNAL_SERVICE }
            else erro inesperado (ex.: repositório rejeita)
                Svc->>Svc: console.error(error)
                Svc-->>Ctrl: { success: false, error: "Internal server error", code: INTERNAL }
            else sucesso
                Svc-->>Ctrl: { success: true, data }
            end
            deactivate Svc
            Ctrl->>Send: sendResponse(res, result, 201 na criação ou 200)
            alt result.success
                Send-->>Http: successStatus (200 ou 201) + result
            else falha com code
                Send-->>Http: STATUS_BY_CODE[code]: 400, 401, 404, 422, 429, 500 ou 502 + result
            else falha sem code
                Send-->>Http: 500 + result
            end
        end
        deactivate Ctrl
    else exceção inesperada fora do service (bug em controller ou middleware)
        App->>EH: Express 5 encaminha a exceção ou a rejeição
        alt resposta ainda não começou
            EH->>EH: console.error(error)
            EH-->>Http: 500 { success: false, error: "Internal server error", code: "INTERNAL" }
        else resposta já começou (res.headersSent)
            EH->>App: next(error): o Express encerra a conexão
        end
    end
    deactivate App

    alt resposta recebida com corpo JSON
        Http->>Http: body = await response.json()
        alt body.code === "UNAUTHORIZED" e path não começa com "/auth/"
            Http->>Win: dispatchEvent(new Event("auth:unauthorized"))
        else outro código, sucesso ou rota /auth/
            Note over Http: nenhum evento
        end
        Http-->>Hook: body (IApiResponse<T>)
    else falha de rede ou corpo que não é JSON
        Http-->>Hook: { success: false, error: "Não foi possível conectar ao servidor.", code: "INTERNAL" }
    end
    deactivate Http
```

## Regras que o diagrama fixa

| Regra | Onde |
|---|---|
| `STATUS_BY_CODE`: `VALIDATION` 400, `UNAUTHORIZED` 401, `NOT_FOUND` 404, `BUSINESS_RULE` 422, `RATE_LIMITED` 429, `INTERNAL` 500, `EXTERNAL_SERVICE` 502; falha sem `code` → 500 | `common/sendResponse.ts` |
| O service nunca lança; o `catch` padrão converte `DomainError`, `ExternalServiceError` e o resto, nessa ordem | todo service (testado em cada recurso, Partes 04+) |
| O controller não tem `try/catch` nem regra de negócio; responde só por `sendResponse` | todo controller (Partes 04+) |
| `errorHandler` nunca expõe a mensagem nem a pilha do erro inesperado; loga com `console.error` | `middlewares/errorHandler.ts` |
| `notFound` responde só para caminhos `/api` | `middlewares/notFound.ts`, montado com `app.use("/api", notFound)` |
| `request` e `requestBinary` nunca lançam; só `request`/`requestBinary` disparam `auth:unauthorized`, e nunca para caminhos `/auth/` | `frontend/src/shared/api/httpClient.ts` |
| `requestBinary(path, body: Blob, method = "PUT")` envia o `Blob` com `Content-Type` igual a `body.type` | `frontend/src/shared/api/httpClient.ts` |

**Cobertura por parte:** na Parte 01 são testados os ramos do `express.json`, o `notFound`, a exceção inesperada (com e sem `res.headersSent`), o `sendResponse` e o `httpClient` inteiro. Os ramos de `authenticate` e `rateLimiters` são testados na Parte 04; os ramos de controller e service, nos testes de cada recurso (Partes 04 em diante), sempre com este diagrama como origem.
