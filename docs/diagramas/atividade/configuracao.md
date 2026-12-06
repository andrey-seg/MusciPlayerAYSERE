# Configuração e inicialização (`loadConfig` e `server.ts`)

Mostra como `server.ts` sobe a API e como `loadConfig(env)` valida **todas** as variáveis de uma vez: em produção, cada variável obrigatória ausente ou inválida vira uma linha do mesmo erro (fail fast); em desenvolvimento, `JWT_SECRET` e `ENCRYPTION_KEY` ausentes recebem valores fixos de dev com aviso no log. `loadConfig` é o único lugar que lê variáveis de ambiente; os testes montam o `AppConfig` à mão.

- **Cobre:** 1 (`dotenv` só em `server.ts` e scripts), 3.1 (porta e caminho do `frontend/dist`), 3.3 (todas as variáveis), 3.5 (`JWT_EXPIRES_IN`, cookie com a mesma validade, `SIGNUP_ENABLED`), 3.7 (`ENCRYPTION_KEY`), 3.9 (`SMTP_*`), 5 (`server.ts`)
- **Parte:** criado na 01
- **Status:** IMPLEMENTADO (2026-12-05)

```mermaid
flowchart TD
    subgraph server["Raia: server.ts"]
        inicio((Início)) --> dotenv["import 'dotenv/config'"]
        dotenv --> chamar["config = loadConfig(process.env)"]
        encerra["exceção não capturada (sem try/catch):<br/>o Node imprime a mensagem com todas as variáveis<br/>e encerra com código 1; listen nunca é chamado"]
        encerra --> fimErro(((Fim: API não sobe)))
        deps["deps = buildDependencies(config)"]
        deps --> criar["app = createApp(deps)"]
        criar --> ouvir["app.listen(config.port)<br/>console.log da URL"]
        ouvir --> fimOk(((Fim: API no ar)))
    end

    subgraph load["Raia: loadConfig(env) em config/env.ts"]
        prod["isProduction = env.NODE_ENV === 'production'<br/>erros = lista vazia"]

        prod --> port{"PORT definido?"}
        port -- "não" --> port3000["port = 3000"]
        port -- "sim" --> portOk{"inteiro de 1 a 65535?"}
        portOk -- "sim" --> portSet["port = Number(PORT)"]
        portOk -- "não" --> portErr["erro: PORT must be an integer between 1 and 65535"]

        port3000 --> db
        portSet --> db
        portErr --> db
        db{"DATABASE_URL definido?"}
        db -- "sim" --> dbSet["databaseUrl = DATABASE_URL"]
        db -- "não" --> dbProd{"produção?"}
        dbProd -- "sim" --> dbErr["erro: DATABASE_URL is required in production"]
        dbProd -- "não" --> dbNull["databaseUrl = null<br/>(o container usa memória, Parte 03)"]

        dbSet --> jwt
        dbErr --> jwt
        dbNull --> jwt
        jwt{"JWT_SECRET definido?"}
        jwt -- "não" --> jwtProd{"produção?"}
        jwtProd -- "sim" --> jwtErr["erro: JWT_SECRET is required in production"]
        jwtProd -- "não" --> jwtDev["jwtSecret = DEV_JWT_SECRET<br/>console.warn"]
        jwt -- "sim" --> jwtLen{"32 caracteres ou mais?"}
        jwtLen -- "sim" --> jwtSet["jwtSecret = JWT_SECRET"]
        jwtLen -- "não" --> jwtLenProd{"produção?"}
        jwtLenProd -- "sim" --> jwtLenErr["erro: JWT_SECRET must have at least 32 characters"]
        jwtLenProd -- "não" --> jwtLenWarn["jwtSecret = JWT_SECRET<br/>console.warn"]

        jwtErr --> exp
        jwtDev --> exp
        jwtSet --> exp
        jwtLenErr --> exp
        jwtLenWarn --> exp
        exp{"JWT_EXPIRES_IN definido?"}
        exp -- "não" --> exp7d["jwtExpiresIn = '7d'"]
        exp -- "sim" --> expOk{"inteiro seguido de s, m, h ou d?"}
        expOk -- "sim" --> expSet["jwtExpiresIn = JWT_EXPIRES_IN"]
        expOk -- "não" --> expErr["erro: JWT_EXPIRES_IN must look like 7d, 12h, 30m or 3600s"]
        exp7d --> maxAge["sessionMaxAgeMs = duração em milissegundos"]
        expSet --> maxAge

        maxAge --> key
        expErr --> key
        key{"ENCRYPTION_KEY definido?"}
        key -- "não" --> keyProd{"produção?"}
        keyProd -- "sim" --> keyErr["erro: ENCRYPTION_KEY is required in production"]
        keyProd -- "não" --> keyDev["encryptionKey = DEV_ENCRYPTION_KEY<br/>console.warn"]
        key -- "sim" --> keyOk{"base64 que decodifica<br/>para exatamente 32 bytes?"}
        keyOk -- "sim" --> keySet["encryptionKey = Buffer de 32 bytes"]
        keyOk -- "não" --> keyBad["erro: ENCRYPTION_KEY must be 32 bytes encoded in base64"]

        keyErr --> url
        keyDev --> url
        keySet --> url
        keyBad --> url
        url{"APP_URL definido?"}
        url -- "não" --> urlProd{"produção?"}
        urlProd -- "sim" --> urlErr["erro: APP_URL is required in production"]
        urlProd -- "não" --> urlDev["appUrl = 'http://localhost:5173'"]
        url -- "sim" --> urlOk{"começa com http:// ou https://?"}
        urlOk -- "sim" --> urlSet["appUrl = APP_URL sem barras finais"]
        urlOk -- "não" --> urlBad["erro: APP_URL must start with http:// or https://"]

        urlErr --> signup
        urlDev --> signup
        urlSet --> signup
        urlBad --> signup
        signup{"SIGNUP_ENABLED, sem espaços<br/>e em minúsculas, é 'true'?"}
        signup -- "sim" --> signupOn["signupEnabled = true"]
        signup -- "não ou ausente" --> signupOff["signupEnabled = false"]

        signupOn --> google
        signupOff --> google
        google{"GOOGLE_CLIENT_ID e<br/>GOOGLE_CLIENT_SECRET definidos?"}
        google -- "os dois" --> googleSet["google = { clientId, clientSecret }"]
        google -- "nenhum ou só um" --> googleProd{"produção?"}
        googleProd -- "sim" --> googleErr["erro para cada ausente:<br/>GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET is required in production"]
        googleProd -- "não" --> googlePartial{"só um definido?"}
        googlePartial -- "sim" --> googleWarn["google = null<br/>console.warn com o nome do ausente"]
        googlePartial -- "não" --> googleNull["google = null<br/>(o container usa o FakeGoogleDriveClient, Parte 06)"]

        googleSet --> smtp
        googleErr --> smtp
        googleWarn --> smtp
        googleNull --> smtp
        smtp{"quantas das 5 variáveis<br/>SMTP_HOST, SMTP_PORT, SMTP_USER,<br/>SMTP_PASS, SMTP_FROM estão definidas?"}
        smtp -- "todas" --> smtpPort{"SMTP_PORT inteiro de 1 a 65535?"}
        smtpPort -- "sim" --> smtpSet["smtp = { host, port, user, pass, from }"]
        smtpPort -- "não" --> smtpErr["erro: SMTP_PORT must be an integer between 1 and 65535"]
        smtp -- "nenhuma" --> smtpNull["smtp = null<br/>(o container usa o ConsoleEmailProvider, Parte 04)"]
        smtp -- "algumas" --> smtpWarn["smtp = null<br/>console.warn com os nomes ausentes"]

        smtpSet --> dist
        smtpErr --> dist
        smtpNull --> dist
        smtpWarn --> dist
        dist["frontendDistPath =<br/>path.resolve(__dirname, '../../../frontend/dist')"]
        dist --> anyErr{"erros.length > 0?"}
        anyErr -- "sim" --> lanca["throw new Error('Invalid environment configuration: '<br/>+ erros.join('; '))"]
        anyErr -- "não" --> devolve["return AppConfig"]
    end

    chamar --> prod
    lanca -. "exceção" .-> encerra
    devolve -- "AppConfig" --> deps
```

## Contrato do `AppConfig`

| Campo | Tipo | Origem |
|---|---|---|
| `nodeEnv` | `string` | `NODE_ENV` ou `"development"` |
| `isProduction` | `boolean` | `NODE_ENV === "production"` |
| `port` | `number` | `PORT` ou `3000` |
| `databaseUrl` | `string \| null` | `DATABASE_URL` |
| `jwtSecret` | `string` | `JWT_SECRET` ou `DEV_JWT_SECRET` (dev) |
| `jwtExpiresIn` | `string` | `JWT_EXPIRES_IN` ou `"7d"` |
| `sessionMaxAgeMs` | `number` | `jwtExpiresIn` convertido (validade do cookie, seção 3.5) |
| `encryptionKey` | `Buffer` (32 bytes) | `ENCRYPTION_KEY` em base64 ou `DEV_ENCRYPTION_KEY` (dev) |
| `appUrl` | `string` | `APP_URL` sem barra final, ou `"http://localhost:5173"` (dev) |
| `signupEnabled` | `boolean` | `SIGNUP_ENABLED` |
| `google` | `{ clientId: string; clientSecret: string } \| null` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| `smtp` | `{ host: string; port: number; user: string; pass: string; from: string } \| null` | `SMTP_*` |
| `frontendDistPath` | `string` (absoluto) | calculado em `config/env.ts` |

- Exporta `loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig`, a interface `AppConfig` e as constantes `DEV_JWT_SECRET` e `DEV_ENCRYPTION_KEY`.
- "Definido" significa presente e não vazio depois de `trim()`.
- `NODE_ENV` diferente de `"production"` (inclusive `"test"` ou ausente) segue as regras de desenvolvimento.
- `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` não entram no `AppConfig`: só o seed os lê (Parte 04, por uma função própria em `config/env.ts`).
- Os avisos sem `DATABASE_URL`, sem Google e sem SMTP completos ficam com o `container.ts` (Partes 03, 06 e 04), que sabe qual implementação escolheu; o `loadConfig` só avisa sobre valores de dev e configurações parciais.
- Nenhum valor de segredo aparece em aviso ou erro: as mensagens citam só o nome da variável.
