# Sistema de design

Mostra de onde vem cada peça visual do front-end: o que é copiado ou portado do pacote de design (somente leitura), o que fica em `shared/` para os dois bundles e o que cada bundle acrescenta. As tabelas abaixo do diagrama são o contrato de cada componente: nomes, papéis de acessibilidade, props e estados que os testes conferem.

- **Cobre:** 0.3 (D5, D6), 2 (`shared/icons`, `shared/cd`, `shared/ui`, `app/*/layout`), 6.2, 6.7 (acessibilidade e movimento), 6.8; `AGENTS.md` do pacote, seções 2 e 3; `client-components/AGENTS.md`, seções 2, 3, 5 e 6
- **Parte:** criado na 02
- **Status:** PROPOSTO

```mermaid
flowchart LR
    subgraph Pacote["AltaFidelidade/ (somente leitura)"]
        tokens["tokens.json<br/>cores · fontes · raios · vidro · wallpapers"]
        fonts["assets/fonts<br/>Pixelout ttf · Roboto 400/500/700 woff2"]
        walls["assets/wallpapers<br/>cromado · floresta · neve · jardim"]
        svgIcons["aysere-player-svg/svg/icones<br/>34 SVG 24x24, um path cada"]
        gear["prototype/desktop/Selecao.dc.html<br/>engrenagem: circle + path"]
        client["client-components<br/>CDDisc.jsx · CDCase.jsx"]
        protoCase["prototype/components/CDCase.dc.html<br/>open · onHover · cd-sticker"]
    end

    subgraph Base["frontend: base visual"]
        pubFonts["public/fonts (cópia)"]
        pubWalls["public/wallpapers (cópia)"]
        baseCss["styles/base.css<br/>@font-face · tokens em @theme<br/>keyframes · bloco prefers-reduced-motion"]
        wallList["shared/appearance/wallpapers.ts<br/>WALLPAPERS: 5, Preto sem imagem"]
    end

    subgraph Shared["shared/ (os dois bundles)"]
        icons["icons/ 35 componentes + ICONS<br/>size 24 · className · aria-hidden<br/>traço 1.9 do arquivo"]
        cd["cd/ CDDisc · CDCase<br/>marcação do cliente + open · onHover<br/>cd-sticker · movimento reduzido"]
        motion["appearance/usePrefersReducedMotion"]
        ui["ui/ TerminalPanel · TerminalField · Button<br/>IconButton · Switch · Range · Alert<br/>Spinner · EmptyState · ConfirmInline"]
        lib["lib/ getLayoutChrome · getInitials"]
    end

    subgraph Bundles["app/desktop e app/mobile"]
        css["desktop.css e mobile.css<br/>@layer components: classes de shared/ui e do layout<br/>.tabbar só no mobile.css"]
        layout["layout/ AppLayout · AppHeader<br/>WallpaperPanel · TabBar (só celular)"]
        kit["pages/KitPage<br/>/__kit, só em desenvolvimento"]
    end

    fonts --> pubFonts --> baseCss
    walls --> pubWalls --> wallList
    tokens --> baseCss
    tokens --> wallList
    svgIcons --> icons
    gear --> icons
    client --> cd
    protoCase --> cd
    motion --> cd
    baseCss --> css
    icons --> ui
    ui --> layout
    icons --> layout
    lib --> layout
    wallList --> layout
    layout --> kit
    ui --> kit
    icons --> kit
    cd --> kit

    rm{"prefers-reduced-motion: reduce?"}
    motion -.-> rm
    rm -- "sim" --> rmYes["cursor sem piscar · sem transições de entrada<br/>CDDisc parado mesmo com spinning<br/>CDCase sem deslizar o disco no hover"]
    rm -- "não" --> rmNo["cursor pisca 1.05s steps(1)<br/>CDDisc gira com spinning<br/>disco desliza no hover em 700 ms"]
```

## Ícones (`shared/icons/`, D6)

- Um componente por arquivo de `icones/`, com o nome do arquivo em PascalCase e o sufixo `Icon` (`arrow-back.svg` → `ArrowBackIcon`, `eye-off.svg` → `EyeOffIcon`), mais o `SettingsIcon`: 35 no total, um arquivo `.tsx` cada, sem SVGR e sem dependência nova.
- `IconProps` (`shared/icons/IconProps.ts`): `size?: number` (padrão 24) e `className?: string`.
- O `<svg>` tem `width` e `height` iguais a `size`, `viewBox="0 0 24 24"`, `aria-hidden="true"`, o `className` recebido e os atributos de apresentação do arquivo de origem:
  - ícones de traço: `fill="none"`, `stroke="currentColor"`, `stroke-width="1.9"`, `stroke-linecap="round"` e `stroke-linejoin="round"`;
  - ícones preenchidos (`next`, `pause`, `play`, `prev`): `fill="currentColor"`.
- O conteúdo é o `path` do arquivo, com o mesmo `d`. O `SettingsIcon` desenha o `circle` (`cx` 12, `cy` 12, `r` 3) e o `path` da engrenagem de `Selecao.dc.html`, com o traço do conjunto (1.9).
- `shared/icons/index.ts` exporta os 35 componentes e `ICONS`: a lista `{ name, Component }`, com o nome do arquivo sem `.svg`, mais `settings`. A `KitPage` mostra todos a partir dela.
- Espessura diferente num uso (o protótipo usa 1.8 a 2.4) vai no `className`, pela propriedade CSS (`[stroke-width:2.4]`), sem prop nova. Emoji nunca é ícone.

## CDs (`shared/cd/`, D5)

| Item | Contrato |
|---|---|
| Exportação | `export function CDDisc(props: CDDiscProps)` e `export function CDCase(props: CDCaseProps)`: export nomeado (seção 6.7), props com os tipos da seção 2 do `client-components/AGENTS.md` |
| Marcação | igual à dos `.jsx`: mesmas classes, estilos inline, constantes físicas e máscaras. Os ids de SVG levam o sufixo do `useId`, então dois discos nunca repetem id |
| `CDDisc` | `size` → `width` e `height` em px; sem `size`, classe `w-full`. `cover` → `background-image: url("<cover>")` na área impressa. `spinning` → `animation-play-state` `running` ou `paused` nas camadas que giram. `speed` → `animation-duration: <speed>s` (padrão 3). `serial` no anel central (padrão `CDR80 2611 0319 LF23`). `shadow` (padrão `true`) → `filter: drop-shadow(...)`. `spindle` → prato e cubo do leitor (duas camadas a mais girando) |
| `CDCase` | `<button type="button" aria-pressed={selected} aria-label="<title> — <artist>">`. `color` (padrão `#e3262b`) no encarte da lombada e na barra de seleção. `selected` → barra colorida embaixo da caixa. `playing` → `CDDisc` girando com `speed` 4. Adesivo `aria-hidden`, visível por padrão (`sticker={false}` esconde), à esquerda ou à direita (`stickerSide`), com `Faixa NN · Lado A`, o ano (padrão `2026`) e a duração, quando houver |
| Adições do protótipo | adesivo com a classe `cd-sticker` (o `mobile.css` esconde). `open` → disco fora da caixa sem hover (`[transform:translateX(42%)_rotate(70deg)]`) e a caixa acima das vizinhas (`z-20`). `onHover(true)` em `mouseenter` e `focus`, `onHover(false)` em `mouseleave` e `blur`, só quando o estado muda |
| Movimento reduzido | `CDDisc` fica `paused` mesmo com `spinning`. O invólucro do disco no `CDCase` ganha `motion-reduce:transition-none motion-reduce:group-hover:[transform:none]` (seção 6 do `client-components/AGENTS.md`). A preferência vem de `usePrefersReducedMotion()`, que lê `matchMedia("(prefers-reduced-motion: reduce)")` e acompanha o evento `change` |

## Componentes de `shared/ui/`

Os componentes não têm estilo próprio: usam as classes da última tabela, e cada bundle as desenha no seu CSS. Por isso o mesmo componente sai como terminal com varredura e brilho no desktop e como vidro sem brilho no celular.

| Componente | Elemento e papel | Props | Contrato |
|---|---|---|---|
| `TerminalPanel` | `<section class="terminal">` com a barra `<div class="terminal-bar" aria-hidden="true">` | `section?`, `role?`, `labelledBy?`, `className?`, `children` | barra `■ ■ ■   TERMINAL`, seguida de ` \| <section>` em minúsculas quando há seção; `role` e `aria-labelledby` repassados; filhos depois da barra |
| `TerminalField` | `<div class="field field-<layout>">` com `<label class="field-label">` + `<input class="field-input">` | `label`, `layout?` (`"stacked"`, padrão, ou `"prompt"`), `invalid?`, `trailing?`, `id?` e os atributos de `<input>` | campo acessível pelo rótulo (id do `useId` quando não vem); `layout` → classe `field-stacked` (rótulo em cima, telas 05 e 11) ou `field-prompt` no `<div class="field">` (`> email:` na mesma linha, telas 01 a 03, com o `> ` e o `:` em `<span aria-hidden="true">`, para o nome acessível ser só o rótulo); `invalid` → `aria-invalid="true"` e classe `field-invalid` no `<input>` (bordas coral); `trailing` logo depois do campo (ex.: botão de mostrar a senha) |
| `Button` | `<button class="btn btn-<variant>">` | `variant?` (`"primary"`, padrão, `"secondary"` ou `"danger"`), `busy?` e os atributos de `<button>` | `type="button"` por padrão; `busy` → desabilitado e `aria-busy="true"`; desabilitado não chama `onClick` |
| `IconButton` | `<button class="icon-btn">` | `label`, `icon`, `pressed?` e os atributos de `<button>` | nome acessível = `label` (`aria-label`); `aria-pressed` só quando `pressed` vem; `type="button"` |
| `Switch` | `<button role="switch" class="switch">` com `<span class="switch-knob">` | `label`, `checked`, `onChange(checked)`, `disabled?` | `aria-checked` igual a `checked`; clique → `onChange(!checked)`; desabilitado não chama |
| `Range` | `<label class="range-label">` + `<input type="range" class="range-input">` | `label`, `value`, `min`, `max`, `step?`, `valueText`, `onChange(value)`, `id?` | slider acessível pelo rótulo; o rótulo mostra `valueText` (ex.: `18px`) num `<span aria-hidden="true">`, como no protótipo, e o leitor de tela o ouve pelo `aria-valuetext` = `valueText`; mudança → `onChange(Number(valor))` |
| `Alert` | `<div role="alert" class="alert">` | `title`, `children?` | título em `<p class="alert-title">` com o `AlertIcon` (`aria-hidden`) e os filhos (texto e ações), como o alerta da tela 05 |
| `Spinner` | `<p role="status" class="spinner">` | `label?` (padrão `carregando`) | texto `> carregando` e o cursor (`terminal-cursor`, `aria-hidden`) |
| `EmptyState` | `TerminalPanel` com `role="status"` e a classe `empty-state` | `title`, `icon?`, `section?`, `children?` | ícone, título (`<p class="empty-state-title">`, não é heading) e filhos dentro do painel, como o "Nada encontrado" da tela 08 |
| `PlaceholderPage` | `TerminalPanel` rotulado (`labelledBy`) pelo `<h1 class="terminal-line">` | `section`, `command` | provisória, só até cada tela existir (`fluxo/bundles.md`): `<h1>` `$ aysere.player <command>` e a linha `> em construção` com o cursor (`terminal-cursor`, `aria-hidden`) |
| `ConfirmInline` | `<div role="alertdialog" class="confirm-inline">` | `label`, `message`, `confirmLabel`, `cancelLabel?` (padrão `Cancelar`), `busy?`, `onConfirm`, `onCancel` | nome acessível = `label`; o foco vai para o botão de cancelar quando aparece; confirmar (`Button` `danger`) → `onConfirm`; cancelar (`secondary`) → `onCancel`; `busy` desabilita os dois; nunca usa `window.confirm` |

## Layout de cada bundle

| Componente | Bundle | Contrato |
|---|---|---|
| `AppLayout` | os dois | `getLayoutChrome(pathname)` decide o fundo e o cabeçalho (tabela em `fluxo/bundles.md`). Desenha o `WallpaperBackdrop` quando `backdrop`; o `AppHeader` com `user={null}` quando `header` (o usuário entra na Parte 04, pelo `useAuth`); o `<main class="page-main">` com o `Outlet`; no celular, a `TabBar` quando `header` |
| `AppHeader` | desktop | `<header class="app-header">` com:<br/>• logo `aysere.player`, link para `/` com nome acessível `aysere.player, início` e os três quadradinhos (`aria-hidden`);<br/>• `<nav aria-label="Principal">` com Início (`/`), Buscar (`/busca`), Playlists (`/playlists`) e Álbuns (`/busca?filtro=albuns`, D11), com `aria-current="page"` no item ativo: Início em `/`; Buscar em `/busca` sem o filtro de álbuns; Playlists em `/playlists`; Álbuns em `/album/:id` e em `/busca?filtro=albuns`; nenhum nas outras rotas;<br/>• link `Adicionar` para `/adicionar`, com o `PlusIcon` (`aria-hidden`) antes do texto e cara de botão primário, como no `components/AppHeader.dc.html` (o `+ Adicionar` em texto e o menu do usuário da tela de início entram com ela, na Parte 09);<br/>• botão de wallpaper (`IconButton` `Trocar wallpaper`, com `aria-expanded`), só em `/`: abre e fecha o `WallpaperPanel`, que também fecha pelo "Fechar", pela tecla Esc (o foco volta ao botão) e por `pointerdown` fora do cabeçalho (mouse, toque ou caneta; dentro do cabeçalho, inclusive no próprio botão, não fecha);<br/>• com `user`, o link `Perfil e configurações` para `/perfil`, com o avatar (a foto com `alt=""` ou as iniciais de `getInitials(name)` num `<span aria-hidden="true">`) e o nome. Sem `user`, nada. O tipo da prop é `HeaderUser` = `{ name: string; avatarUrl: string \| null }`, os dois campos do `UserDto` (seção 11.3) que o cabeçalho usa |
| `AppHeader` | celular | mesmo `header`, numa linha: logo `aysere.player` sem os quadradinhos, botão de wallpaper só em `/` e, com `user`, o avatar sem o nome. Sem navegação e sem o link `Adicionar` (ficam na `TabBar`) |
| `TabBar` | celular | `<nav class="tabbar" aria-label="Navegação">` com cinco links, cada um com ícone de 20 px e rótulo: Início `/` (`HomeIcon`), Buscar `/busca` (`SearchIcon`), Adicionar `/adicionar` (`PlusIcon`), Playlists `/playlists` (`QueueIcon`) e Perfil `/perfil` (`UserIcon`). `aria-current="page"` na aba cujo caminho é igual ao `pathname`; em `/album/:id`, nenhuma |
| `WallpaperPanel` | os dois | `<div role="dialog" aria-label="Wallpaper" class="wallpaper-panel">` com:<br/>• o título `Wallpaper` (um `<p>`, como no protótipo; o nome do diálogo vem do `aria-label`) e o `IconButton` `Fechar` → `onClose`;<br/>• os 5 wallpapers de `WALLPAPERS` como botões com `aria-pressed` (o escolhido, quando não há imagem enviada) → `selectWallpaper(id)`;<br/>• o campo de arquivo `Enviar imagem do computador` (`accept="image/*"`) → `uploadWallpaper(file)`;<br/>• `Range` `Desfoque do vidro` (0 a 40, passo 1, texto `<blur>px`) → `setBlur`;<br/>• `Range` `Escurecer fundo` (0 a 80, passo 5, texto `<dim × 100>%`) → `setDim(valor / 100)`.<br/>O que cada ação faz está em `atividade/aparencia.md` |
| `KitPage` | os dois | `<h1>` `Kit do sistema de design` e uma seção `<h2>` por grupo, nesta ordem: Terminal, Campos, Botões, Controles, Mensagens, Ícones (os 35 de `ICONS`, cada um com o nome), CDs, Cabeçalho e Wallpaper; no celular, Abas (`TabBar`) entra entre Cabeçalho e Wallpaper. Os únicos `<h2>` da página são os títulos dos grupos (nenhum componente de `shared/ui/` usa heading). Usa dados de exemplo só nesta página, que não existe no build de produção (`fluxo/bundles.md`) |

`getInitials(name)` (`shared/lib/initials.ts`): sem espaços nas pontas; uma palavra → as duas primeiras letras; duas ou mais → a primeira letra da primeira e a da última; palavras separadas por um ou mais espaços; tudo em maiúsculas (`Aysere` → `AY`, `Ana Lima Souza` → `AS`, `Élio` → `ÉL`); texto vazio ou só com espaços → texto vazio.

## Classes que os bundles desenham

| Classes | Usadas por | Onde o estilo fica |
|---|---|---|
| `terminal`, `terminal-bar`, `terminal-line`, `terminal-cursor` | `TerminalPanel`, `EmptyState`, `Spinner`, `PlaceholderPage` | `desktop.css` (varredura e brilho) e `mobile.css` (vidro sem varredura, sem brilho, `text-shadow` de legibilidade) |
| `field`, `field-stacked`, `field-prompt`, `field-label`, `field-input`, `field-invalid` | `TerminalField` | nos dois (desktop em Pixelout 16 px; celular em Roboto 16 px, sem zoom do iOS) |
| `btn`, `btn-primary`, `btn-secondary`, `btn-danger`, `icon-btn` | `Button`, `IconButton` e links com cara de botão | nos dois |
| `switch`, `switch-knob`, `range`, `range-label`, `range-input` | `Switch`, `Range` | nos dois (switch 52 × 30, botão de 24 px de 3 a 25 px) |
| `alert`, `alert-title`, `spinner`, `empty-state`, `empty-state-title`, `confirm-inline` | `Alert`, `Spinner`, `EmptyState`, `ConfirmInline` | nos dois |
| `wallpaper-backdrop`, `wallpaper-dim` | `WallpaperBackdrop` | nos dois (escurecer com `rgba(0,0,0,var(--gdim))`) |
| `app-header`, `page-wrap`, `page-main`, `wallpaper-panel` | layout | no CSS do próprio bundle |
| `tabbar` | `TabBar` | só no `mobile.css` |

Todo painel de vidro (terminal, cabeçalho, barra de abas e, na Parte 08, o mini player) usa `backdrop-filter: blur(var(--gblur)) saturate(...)`. Assim, o desfoque e o escurecer escolhidos valem para todos, nos dois bundles (`atividade/aparencia.md`).

## Regras que o diagrama fixa

- Nada em `AltaFidelidade/` é movido nem editado: fontes e wallpapers são copiados para `public/`, ícones e CDs são portados para `shared/`.
- `style={{}}` só aparece nos casos da seção 6.2: valores calculados em tempo de execução (o wallpaper escolhido, as variáveis CSS), os estilos inline preservados dos CDs e os efeitos da Parte 04 em diante.
- Fontes: Pixelout e Roboto pelo `@font-face` do `base.css`, a partir de `public/fonts`. Nunca Inter; nenhuma fonte de CDN. O `@fontsource/space-grotesk` (só o peso 700, D2) entra como dependência na 02-a e só é importado pelo `ParticleLogo` (Parte 04); nenhum CSS dos bundles o carrega antes disso.
- Cursor do terminal: `<span class="terminal-cursor" aria-hidden="true">` vazio. O `|` e o piscar (`1.05s steps(1)`, o `fx-blink` do protótipo) vêm do CSS (`::before`), então o texto da linha fica só com o que se lê (`> carregando`, `> em construção`).
- Movimento reduzido: o bloco `@media (prefers-reduced-motion: reduce)` do `base.css` desliga o cursor piscando e as transições de entrada; os CDs seguem a decisão do diagrama.
- Foco visível em todo controle: `outline: 2px solid #9CB080; outline-offset: 2px` (seção 6 do `AGENTS.md` do pacote).
