# Health check (`GET /api/health`)

Mostra a verificação de saúde usada pela Render (Health Check Path) e por quem quiser saber se a API está de pé. A rota é pública, responde sempre no formato `IApiResponse` e **não toca no banco**, em repositórios nem em integrações: o serviço precisa ser considerado saudável mesmo com a Neon fora do ar ou sem `DATABASE_URL` em desenvolvimento.

- **Cobre:** 3.5 (rota pública), 3.6 (Health Check Path), 5 (`createHealthRouter`, `sendResponse`), 11.5 (rotas `/api`)
- **Parte:** criado na 01
- **Status:** IMPLEMENTADO (2026-12-05)

```mermaid
sequenceDiagram
    actor Render as Render (health check) ou navegador
    participant App as Express (createApp)
    participant Helmet as helmet (CSP)
    participant Health as createHealthRouter()
    participant Send as sendResponse()
    participant NF as notFound

    Render->>App: requisição em /api/health
    activate App
    App->>Helmet: aplica os cabeçalhos de segurança
    Helmet-->>App: Content-Security-Policy e padrões do helmet na resposta

    alt GET /api/health
        App->>Health: router.get("/")
        activate Health
        Note over Health: não acessa banco, repositórios nem integrações
        Health->>Send: sendResponse(res, { success: true, data: { status: "ok" } })
        Send-->>Render: 200 { success: true, data: { status: "ok" } }
        deactivate Health
    else HEAD /api/health
        App->>Health: o Express atende HEAD com a rota GET
        Health-->>Render: 200 sem corpo
    else outro método (ex.: POST /api/health)
        App->>NF: nenhuma rota atende
        NF-->>Render: 404 { success: false, error: "Route not found", code: "NOT_FOUND" }
    end
    deactivate App

    alt Render recebe 200
        Note over Render: serviço saudável, deploy segue
    else Render não recebe 200 (processo caído ou sem resposta)
        Note over Render: a Render marca o deploy como falho e mantém a versão anterior
    end
```

## Contrato

| Item | Valor |
|---|---|
| Rota | `GET /api/health` (e `HEAD`, automático no Express) |
| Autenticação | nenhuma (rota pública, seção 3.5) |
| Resposta | `200 { success: true, data: { status: "ok" } }` |
| Factory | `createHealthRouter(): Router`, sem dependências |
| Erros | método diferente → `404 NOT_FOUND` pelo `notFound`; exceção inesperada segue `sequencia/tratamento-de-erros.md` |
