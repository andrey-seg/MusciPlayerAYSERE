# Comparação visual (`npm run visual`)

Mostra o processo do `npm run visual`: o build, o `vite preview`, a interceptação da API e do Google, as verificações extras que rodam em toda versão, e a comparação de cada tela com a imagem de referência do pacote, incluindo como o tablet tira a referência do SVG sem gravar nada em `AltaFidelidade/`. Na Parte 02 a lista de telas está vazia: rodam só as verificações extras. Cada parte com tela acrescenta as suas.

- **Cobre:** 7.4, 3.1 (script `visual`), 0.1 e 0.2 (pacote somente leitura); `AGENTS.md` do pacote, seção 7; divergência "Referências de tablet" do `PLANO.md`
- **Parte:** criado na 02
- **Status:** PROPOSTO

```mermaid
flowchart TD
    start((Início))

    subgraph Script["npm run visual (frontend/package.json)"]
        build["vite build"]
        run["playwright test -c visual/playwright.config.ts"]
    end

    subgraph Config["playwright.config.ts"]
        server["webServer: vite preview do build"]
        versions["projetos desktop 1440 · tablet 834 · celular 390 com user-agent móvel<br/>deviceScaleFactor 2 · reducedMotion reduce · Chromium"]
    end

    subgraph Spec["visual.spec.ts (para cada versão)"]
        intercept["page.route: /api/* e origens do Google"]
        isGoogle{"requisição ao Google?"}
        abort["route.abort()"]
        extras["verificações extras em /"]
        bundleOk{"html data-bundle certo?<br/>desktop e tablet: desktop · celular: mobile"}
        fontsOk{"Pixelout e Roboto carregadas?<br/>document.fonts.ready + check"}
        interOk{"Inter em alguma font-family computada?"}
        cssOk{"CSS carregado respeita o bundle?<br/>desktop: sem .tabbar<br/>celular: sem @media min-width ou width >="}
        glassOk{"vidro muda?<br/>Trocar wallpaper › Desfoque 30 e Escurecer 60<br/>.terminal com blur(30px) · .wallpaper-dim com 0.6"}
        failExtra["falha com a mensagem da verificação"]
        screens{"há tela na lista para esta versão?"}
        shot["abre a rota, espera as fontes<br/>screenshot da página inteira"]
        boxes["caixas das máscaras de masks.ts<br/>(mosaico, logo em partículas, discos, onda)"]
        save["grava a captura e a diferença em visual/output/versão/"]
        goal{"compareImages: withinGoal?"}
        passScreen["tela aprovada: registra o percentual"]
        failScreen["falha com o percentual"]
    end

    subgraph Fixtures["fixtures.ts"]
        resolve["resolveApiFixture(method, url, fixtures)"]
        hasFixture{"há fixture para MÉTODO + caminho?"}
        fixture["responde status e corpo da fixture"]
        notFound["responde 404 NOT_FOUND no formato IApiResponse"]
    end

    subgraph References["references.ts (somente leitura)"]
        load["loadReference(screen, version, repoRoot)"]
        isTablet{"versão é tablet?"}
        png["lê reference/desktop ou reference/celular/tela.png"]
        svg["lê aysere-player-svg/svg/telas/tablet/tela.svg"]
        hasPng{"o SVG tem PNG em base64?"}
        decode["decodeEmbeddedPng: decodifica em memória (1668 px de largura)"]
        noPng["lança Embedded PNG not found in SVG"]
    end

    subgraph Compare["compare.ts"]
        sameSize{"captura e referência do mesmo tamanho?"}
        pad["compara só a parte comum<br/>e conta como diferente todo pixel<br/>do resultado fora dela"]
        hasMasks{"há caixas de máscara?"}
        paint["pinta as caixas × deviceScaleFactor<br/>de preto em cópias das duas imagens<br/>(cortadas na parte comum)"]
        count["conta os pixels diferentes<br/>pixelmatch, threshold 0.1"]
        ratio["ratio = diferentes ÷ (maior largura × maior altura)<br/>withinGoal = ratio ≤ 0,015"]
    end

    finish(((Fim)))

    start --> build --> run --> server --> versions --> intercept --> isGoogle
    isGoogle -- "sim" --> abort --> extras
    isGoogle -- "não: /api/*" --> resolve --> hasFixture
    hasFixture -- "sim" --> fixture --> extras
    hasFixture -- "não" --> notFound --> extras
    extras --> bundleOk
    bundleOk -- "não" --> failExtra
    bundleOk -- "sim" --> fontsOk
    fontsOk -- "não" --> failExtra
    fontsOk -- "sim" --> interOk
    interOk -- "sim" --> failExtra
    interOk -- "não" --> cssOk
    cssOk -- "não" --> failExtra
    cssOk -- "sim" --> glassOk
    glassOk -- "não" --> failExtra
    glassOk -- "sim" --> screens
    failExtra --> finish
    screens -- "não (Parte 02)" --> finish
    screens -- "sim" --> shot --> load --> isTablet
    isTablet -- "não" --> png --> sameSize
    isTablet -- "sim" --> svg --> hasPng
    hasPng -- "não" --> noPng --> failScreen
    hasPng -- "sim" --> decode --> sameSize
    sameSize -- "não" --> pad --> boxes
    sameSize -- "sim" --> boxes
    boxes --> hasMasks
    hasMasks -- "sim" --> paint --> count
    hasMasks -- "não" --> count
    count --> ratio --> save --> goal
    goal -- "sim" --> passScreen --> screens
    goal -- "não" --> failScreen --> screens
```

As setas da interceptação mostram uma requisição só; o `page.route` trata cada requisição da página do mesmo jeito, durante toda a execução.

## Contrato

| Arquivo | Exporta | Regras |
|---|---|---|
| `visual/references.ts` | `VisualVersion` (`"desktop" \| "tablet" \| "celular"`), `SCREENS` (os 11 nomes do pacote, de `01-login` a `11-perfil`), `ScreenName`, `referencePath(screen, version, repoRoot)`, `decodeEmbeddedPng(svg)` e `loadReference(screen, version, repoRoot)` | quem chama passa a raiz do repositório (`repoRoot`): o `visual.spec.ts` roda como ESM no Playwright (o `frontend/package.json` tem `"type": "module"`, sem `__dirname`) e o teste roda como CommonJS no Jest, então o módulo não calcula caminho a partir de si mesmo. Desktop e celular: `AltaFidelidade/aysere-player-handoff/reference/<versão>/<tela>.png`; tablet: `AltaFidelidade/aysere-player-svg/svg/telas/tablet/<tela>.svg`, com a PNG 2x decodificada em memória (`pngjs`). Só leitura: nenhum arquivo é gravado em `AltaFidelidade/` |
| `visual/compare.ts` | `PIXELMATCH_THRESHOLD` (0.1), `MAX_DIFF_RATIO` (0.015), `RgbaImage` (`{ width, height, data }`, RGBA 8 bits, como o `PNG` do `pngjs`), `MaskBox` (`x`, `y`, `width`, `height` em px CSS), `CountDiff` (a assinatura do `pixelmatch`: `(actual, reference, diff, width, height, { threshold }) => pixels diferentes`) e `compareImages(actual, reference, masks, scale, countDiff)` → `{ width, height, diffPixels, ratio, withinGoal, diff }` | `width` e `height` do resultado são a maior largura e a maior altura das duas imagens. A função de contagem recebe só a parte comum (o canto superior esquerdo, do mesmo tamanho nas duas, já com as máscaras pintadas) e `{ threshold: PIXELMATCH_THRESHOLD }`; todo pixel do resultado fora da parte comum entra em `diffPixels`, inclusive o canto que nenhuma das duas tem quando largura e altura diferem ao mesmo tempo. `diff` é a imagem de diferenças no tamanho do resultado, com as marcas da função de contagem na parte comum. As máscaras são pintadas em cópias (as imagens recebidas não mudam) e uma caixa que passa da parte comum é cortada nela. Recebe a função que conta os pixels: o `visual.spec.ts` passa o `pixelmatch`. Assim o `compare.ts` não importa o `pixelmatch` (que é só ESM) e é testado no Jest com um contador simples |
| `visual/masks.ts` | `MASKS`: seletores por tela (`Partial<Record<ScreenName, string[]>>`) | vazio na Parte 02; as Partes 04, 08 e 09 acrescentam o mosaico, o logo em partículas, os discos e a onda |
| `visual/fixtures.ts` | `ApiFixture` (`{ status, body }`), `ApiFixtures` (mapa `"MÉTODO /caminho"` → `ApiFixture`) e `resolveApiFixture(method, url, fixtures)` | a chave usa só o caminho da URL (absoluta ou relativa), sem a query string; sem fixture → `404` com `{ success: false, error: "Route not found", code: "NOT_FOUND" }`, igual ao `notFound` do back-end. Os dados de demonstração da seção 5 do `AGENTS.md` do pacote (faixas, álbum "Órbita Baixa", playlists) entram aqui com as telas que os usam, a partir da Parte 04, já com os tipos de `shared/types/`; nunca existem no app |
| `visual/visual.spec.ts` | — | as verificações extras e a lista `SCREENS_TO_COMPARE` (vazia na Parte 02). Captura com `fullPage`, `document.fonts.ready` e `prefers-reduced-motion: reduce` |
| `visual/playwright.config.ts` | — | `webServer` com `vite preview`; projetos `desktop` (1440), `tablet` (834) e `celular` (390, user-agent de iPhone); `deviceScaleFactor: 2`; saída em `visual/output/` (fora do git) |

## Regras que o diagrama fixa

- O `npm run visual` roda fora do `npm test`, no fim de toda parte que cria ou altera tela, e na Parte 02 para as verificações extras.
- Meta: no máximo 1,5% de pixels diferentes por tela e versão. Tela acima da meta reprova a execução e vai para as pendências do relatório da parte.
- As verificações extras (bundle certo, fontes, sem Inter, CSS por bundle e vidro ajustável) são conferidas pelo próprio `visual.spec.ts`, em toda versão. Uma falha encerra a versão com a mensagem da verificação.
- Tamanho diferente nunca é ignorado: a área que falta conta como diferente. Assim, uma página mais curta ou mais comprida que a referência pesa no percentual.
- Máscaras pintam a mesma região nas duas imagens, na escala da captura (`deviceScaleFactor` 2). Só os efeitos animados ou aleatórios são mascarados.
- A API e o Google são sempre interceptados: a comparação nunca depende de rede, de banco ou de conta do Google.
