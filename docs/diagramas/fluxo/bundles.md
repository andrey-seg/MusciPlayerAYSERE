# Escolha do bundle (desktop ou celular)

Mostra como o `entry.tsx` decide, uma única vez no carregamento, qual bundle importar; o que cada bundle monta no `mount(root)` (`BrowserRouter`, providers e rotas); o CSS de cada bundle; os chunks do build; e as regras de dependência entre `shared/`, `app/desktop` e `app/mobile`. Tablet (834 px) usa o bundle desktop.

- **Cobre:** 6.1, 6.2 (CSS por bundle), 2 (estrutura `frontend/src`), 3.2 (`cssCodeSplit`), 11.6 (rotas), D17, D18
- **Parte:** criado na 00; atualizado na 02 (providers, CSS, rotas provisórias, `AppLayout`, `/__kit` e chunks)
- **Status:** PROPOSTO (atualização da Parte 02; a versão da Parte 00 foi APROVADA em 2026-12-05)

```mermaid
flowchart LR
    html["index.html<br/>div id=root + script /src/entry.tsx"] --> entry["entry.tsx"]
    entry --> choose{"chooseBundle(window.innerWidth, navigator.userAgent)<br/>width ≤ 700 (o mesmo que matchMedia('(max-width: 700px)'))<br/>OU /Android|iPhone|iPad|iPod|Mobile/i"}
    choose -- "'mobile'" --> mobileImport["import('./app/mobile')"]
    choose -- "'desktop'<br/>(desktop 1440 e tablet 834)" --> desktopImport["import('./app/desktop')"]
    mobileImport --> mMount
    desktopImport --> dMount

    subgraph Desktop["app/desktop (chunk próprio + desktop.css)"]
        dMount["mount(root): Root<br/>html data-bundle='desktop'<br/>StrictMode › BrowserRouter ›<br/>AppearanceProvider bundle='desktop' ›<br/>DesktopRoutes kitEnabled=isDevelopmentBuild()"]
        dCss["desktop.css<br/>tailwindcss source(none) · @source ./ e ../../shared/<br/>base.css · classes do terminal com varredura e brilho<br/>:root --gblur 18px · --gdim .35"]
        dRoutes["DesktopRoutes<br/>AppLayout › PlaceholderPage (10 rotas)<br/>/__kit › KitPage (lazy, só com kitEnabled)<br/>* › Navigate para /"]
        dLayout["layout/ AppLayout · AppHeader · WallpaperPanel<br/>(UserMenu na 09, MiniPlayer na 08)"]
    end

    subgraph Mobile["app/mobile (chunk próprio + mobile.css)"]
        mMount["mount(root): Root<br/>html data-bundle='mobile'<br/>StrictMode › BrowserRouter ›<br/>AppearanceProvider bundle='mobile' ›<br/>MobileRoutes kitEnabled=isDevelopmentBuild()"]
        mCss["mobile.css<br/>tailwindcss source(none) · @source ./ e ../../shared/<br/>base.css · vidro sem varredura, sem brilho<br/>:root --gblur 14px · --gdim .2"]
        mRoutes["MobileRoutes<br/>AppLayout › PlaceholderPage (10 rotas)<br/>/__kit › KitPage (lazy, só com kitEnabled)<br/>* › Navigate para /"]
        mLayout["layout/ AppLayout · AppHeader · TabBar · WallpaperPanel<br/>(MiniPlayer na 08)"]
    end

    subgraph Shared["shared/ (usado pelos dois, não importa de app/)"]
        sAppearance["appearance/ AppearanceProvider · useAppearance<br/>WallpaperBackdrop · usePrefersReducedMotion · wallpapers.ts"]
        sVisual["ui/ · icons/ · cd/ (effects/ na 04)"]
        sLib["lib/ isDevelopmentBuild · getLayoutChrome · getInitials"]
        sLater["types · api (01) · auth (04) · player (08)<br/>audio · hooks"]
    end

    later["providers das próximas partes, dentro do BrowserRouter:<br/>AuthProvider (Parte 04) · PlayerProvider (Parte 08)"]

    dMount --> dRoutes --> dLayout
    mMount --> mRoutes --> mLayout
    dMount -.-> dCss
    mMount -.-> mCss
    dMount -.-> later
    mMount -.-> later
    dLayout --> Shared
    mLayout --> Shared
    dRoutes --> Shared
    mRoutes --> Shared

    routes["Rotas iguais nos dois bundles (11.6):<br/>/login · /cadastro · /recuperar-senha · /<br/>/tocando · /busca · /album/:id<br/>/playlists · /adicionar · /perfil<br/>+ /__kit só em desenvolvimento"]
    dRoutes -.-> routes
    mRoutes -.-> routes

    build["vite build (cssCodeSplit)<br/>chunk de entrada: entry + chooseBundle<br/>chunk desktop + CSS desktop<br/>chunk mobile + CSS mobile<br/>chunk KitPage: nunca carregado em produção"]
    entry -.-> build
```

## Rotas da Parte 02

Até as partes de cada tela, toda rota mostra a `PlaceholderPage` (`shared/ui/PlaceholderPage.tsx`, usada pelos dois bundles): um `TerminalPanel` com a seção na barra, o comando num `<h1>` que dá nome ao painel e a linha `> em construção` com o cursor. As páginas reais substituem cada linha da tabela nas partes indicadas.

| Rota | `section` (barra do terminal) | Comando exibido | Tela real |
|---|---|---|---|
| `/login` | `login` | `$ aysere.player --login` | Parte 04 |
| `/cadastro` | `criar conta` | `$ aysere.player --cadastro` | Parte 04 |
| `/recuperar-senha` | `recuperar senha` | `$ aysere.player --recuperar-senha` | Parte 04 |
| `/` | `início` | `$ aysere.player --inicio` | Parte 09 |
| `/tocando` | `tocando agora` | `$ aysere.player --tocando` | Parte 08 |
| `/busca` | `buscar` | `$ aysere.player --busca` | Parte 10 |
| `/album/:id` | `álbum` | `$ aysere.player --album` | Parte 10 |
| `/playlists` | `playlists` | `$ aysere.player --playlists` | Parte 11 |
| `/adicionar` | `adicionar músicas` | `$ aysere.player --adicionar` | Parte 07 |
| `/perfil` | `perfil` | `$ aysere.player --perfil` | Parte 12 |
| `/__kit` | — | `KitPage`, só com `kitEnabled` | Parte 02 |
| qualquer outra | — | `Navigate` para `/` (com `replace`) | — |

Todas as rotas ficam dentro do `AppLayout` do bundle. O que ele desenha em volta da página vem de `getLayoutChrome(pathname)`, em `shared/lib/layoutChrome.ts`:

| `pathname` | `backdrop` (wallpaper + escurecer) | `header` (`AppHeader`; no celular também a `TabBar`) |
|---|---|---|
| `/login`, `/cadastro`, `/recuperar-senha` | não (fundo preto; o mosaico entra na Parte 04) | não |
| `/tocando`, `/__kit` | sim | não |
| `/`, `/busca`, `/album/:id`, `/playlists`, `/adicionar`, `/perfil` e qualquer outro caminho (o `Navigate` leva para `/` logo em seguida) | sim | sim |

## Regras que o diagrama fixa

- `chooseBundle(width, userAgent)` é uma função pura em `src/chooseBundle.ts`, testada com tabela (`it.each`). Devolve `"mobile"` quando `width <= 700` **ou** o user-agent bate com `/Android|iPhone|iPad|iPod|Mobile/i`; senão, `"desktop"`. O `entry.tsx` passa `window.innerWidth`, que é a largura que o `matchMedia('(max-width: 700px)')` avalia.
- O `entry.tsx` é só cola, como o `server.ts` do back-end: escolhe, importa e chama `mount(document.getElementById("root"))`. Sem o `#root`, ele lança `Root element #root not found` e a página fica vazia (falha imediata; o `index.html` do projeto sempre tem o `#root`). Por isso não tem teste unitário próprio: a decisão é testada no `chooseBundle`, o `mount` de cada bundle é testado e o `npm run visual` confere que cada versão carregou o bundle certo (`html[data-bundle]`).
- Cada bundle exporta `mount(root: HTMLElement): Root` e o componente de rotas (`DesktopRoutes` ou `MobileRoutes`, prop opcional `kitEnabled`, padrão `false`). O `mount` marca `<html data-bundle="desktop|mobile">` e monta `StrictMode › BrowserRouter › AppearanceProvider › rotas`. `AuthProvider` (Parte 04) e `PlayerProvider` (Parte 08) entram entre o `BrowserRouter` e as rotas.
- `/__kit` só existe com `kitEnabled = isDevelopmentBuild()`, que lê `process.env.NODE_ENV` (o Vite troca a expressão pelo modo: `"development"` no `npm run dev`, `"production"` no build; no Jest vale `"test"`). O front não usa `import.meta.env` (seção 1). A `KitPage` é carregada com `lazy(() => import(...))`, então o build de produção nunca a carrega.
- Um bundle nunca importa do outro; `shared/` nunca importa de `app/`. O `chooseBundle.ts` fica fora dos dois bundles, na raiz de `src/`.
- O CSS do desktop não contém `.tabbar`; o CSS do celular não tem `@media` de largura mínima (`min-width` ou `width >=`). Para isso, `shared/` não usa variantes responsivas do Tailwind (`sm:`, `md:`...) nem a classe `tabbar`. O `npm run visual` confere as duas regras no CSS carregado (`atividade/comparacao-visual.md`).
- As páginas são finas: dados e ações ficam nos hooks de `shared/hooks/`, nunca duplicados entre bundles.
