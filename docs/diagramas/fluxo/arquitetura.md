# Arquitetura do aysere.player

Mostra os componentes do sistema em produção (navegador, Express na Render, Neon, Google e SMTP) e o que trafega entre eles. O ponto central é a fronteira do áudio: os bytes de música vão do navegador direto ao Google Drive e do Drive direto ao navegador, **nunca passando pela Render**. O refresh token do Google fica só no servidor, criptografado no banco.

- **Cobre:** 1 (stack), 3.1 (scripts e estáticos), 3.3, 3.4, 3.5, 3.6 (banda de saída e disco efêmero), 3.7, 3.8, 3.9, 5 (`container.ts`/`app.ts`/`server.ts`), 11.1
- **Parte:** criado na 00
- **Status:** APROVADO (2026-12-05)

```mermaid
flowchart LR
    actor_user(["Usuário"])

    subgraph Navegador["Navegador (desktop, tablet ou celular)"]
        direction TB
        entry["entry.tsx<br/>chooseBundle()"]
        bundle["app/desktop ou app/mobile<br/>páginas finas"]
        hooks["shared/hooks<br/>AuthContext · PlayerContext · AppearanceContext"]
        httpClient["shared/api/httpClient.ts<br/>request() · requestBinary()"]
        uploadClient["shared/api/driveUploadClient.ts<br/>uploadFile() · deleteFile()"]
        mediaClient["shared/api/driveMediaClient.ts<br/>downloadTrack()"]
        audioEl["&lt;audio&gt; único<br/>blob: URL"]
        localStorage[("localStorage<br/>aysere.*")]
        entry --> bundle --> hooks
        hooks --> httpClient
        hooks --> uploadClient
        hooks --> mediaClient
        mediaClient -- "Blob" --> audioEl
        hooks <--> localStorage
    end

    subgraph Render["Render · Web Service gratuito · 1 processo Node"]
        direction TB
        server["server.ts<br/>loadConfig() → buildDependencies() → createApp() → listen()"]
        app["app.ts · Express 5<br/>helmet(CSP) · express.json · cookie-parser<br/>rotas /api · authenticate · errorHandler"]
        static["express.static(frontend/dist)<br/>fallback SPA · cache immutable"]
        services["services<br/>AuthService · ProfileService · DriveConnectionService<br/>TrackService · AlbumService · PlaylistService"]
        repos["repositories/postgres<br/>(repositories/memory em dev e testes)"]
        integrations["integrations<br/>GoogleOAuthClient · GoogleDriveClient<br/>SmtpEmailProvider"]
        server --> app
        app --> static
        app --> services
        services --> repos
        services --> integrations
    end

    subgraph Neon["Neon · PostgreSQL gratuito"]
        db[("users · password_reset_tokens<br/>drive_connections (refresh token AES-256-GCM)<br/>albums · tracks · track_covers<br/>playlists · playlist_tracks · user_avatars<br/>schema_migrations")]
    end

    subgraph Google["Google (conta do próprio usuário)"]
        oauth["accounts.google.com<br/>oauth2.googleapis.com"]
        driveApi["www.googleapis.com/drive/v3<br/>pasta aysere.player<br/>escopo drive.file"]
    end

    smtp["SMTP (Gmail com senha de app)<br/>ou ConsoleEmailProvider"]

    actor_user --> Navegador

    httpClient -- "JSON /api/* + cookie httpOnly token<br/>imagens reduzidas (capa ≤ 200 KB, avatar ≤ 60 KB)" --> app
    static -- "index.html, /assets, /fonts, /wallpapers" --> entry

    repos -- "SQL parametrizado · Pool max 5 · host -pooler" --> db

    integrations -- "troca de code, refresh, revoke" --> oauth
    integrations -- "files.get · files.create (pasta) · files.delete<br/>files.update (lixeira) · about.get (cota)<br/>só metadados, nunca áudio" --> driveApi
    integrations -- "e-mail de redefinição de senha" --> smtp

    app -. "GET /api/drive/access-token<br/>{ accessToken, expiresAt, folderId }<br/>(refresh token nunca sai do servidor)" .-> hooks

    uploadClient == "ÁUDIO: upload resumível (POST + PUT XHR)<br/>Authorization: Bearer accessToken" ==> driveApi
    driveApi == "ÁUDIO: files/{id}?alt=media" ==> mediaClient

    classDef audio stroke:#E0857A,stroke-width:3px;
    class uploadClient,mediaClient,driveApi audio
```

## Leitura

| Fronteira | O que passa | O que **não** passa |
|---|---|---|
| Navegador ↔ Render | JSON da API, cookie `token` (`httpOnly`, `sameSite: lax`, `secure` em produção), capas e avatar já reduzidos, estáticos com cache longo | bytes de áudio; refresh token do Google; `passwordHash` |
| Navegador ↔ Google Drive | áudio (envio e reprodução), com access token de curta duração e escopo `drive.file` | refresh token; qualquer chamada a outro domínio (CSP `connect-src 'self' https://www.googleapis.com`) |
| Render ↔ Google | OAuth (code, refresh, revoke) e metadados do Drive (`files.get`, pasta, lixeira, cota) | bytes de áudio |
| Render ↔ Neon | metadados, hashes e imagens pequenas | arquivos de música |
| Render ↔ SMTP | e-mail de redefinição de senha | segredos no log (só o `ConsoleEmailProvider` loga o link, em dev) |

- Sem `DATABASE_URL` em desenvolvimento, `container.ts` usa `repositories/memory`; sem as variáveis do Google, usa `FakeGoogleDriveClient` e o front recebe `accessToken: "dev-fake"` (seção 3.8).
- Nada é gravado em disco no servidor; não há tarefas agendadas nem pings de manutenção (seção 3.6).
