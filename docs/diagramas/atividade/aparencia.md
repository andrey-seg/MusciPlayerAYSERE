# Aparência: wallpaper, desfoque e escurecer

Mostra como o `AppearanceProvider` carrega a aparência ao montar o bundle e como cada ação do `WallpaperPanel` a altera: os padrões por bundle, a leitura e a gravação no `localStorage` dentro de `try/catch`, a imagem enviada como URL temporária que nunca é gravada (D15) e as variáveis `--gblur` e `--gdim` que todos os painéis de vidro usam.

- **Cobre:** 6.2 (wallpapers, `localStorage`, padrões por bundle), 1 (Context API só para sessão, player e aparência), D15; `AGENTS.md` do pacote, seção 2.3; `tokens.json` (`glass.userControls`, `wallpapers`)
- **Parte:** criado na 02
- **Status:** PROPOSTO

## Carregar a aparência (montagem do bundle)

```mermaid
flowchart TD
    start((Início))

    subgraph Bundle["mount(root) do bundle"]
        mountStep["AppearanceProvider bundle='desktop' ou 'mobile'"]
    end

    subgraph Provider["AppearanceProvider"]
        read["lê aysere.wallpaper, aysere.blur e aysere.dim<br/>dentro de try/catch"]
        storageOk{"localStorage respondeu?"}
        allDefaults["usa todos os padrões"]
        wallValid{"aysere.wallpaper é um dos 5 ids?"}
        wallStored["usa o wallpaper salvo"]
        wallDefault["usa cromado"]
        blurValid{"aysere.blur é inteiro de 0 a 40?"}
        blurStored["usa o desfoque salvo"]
        blurDefault["usa o desfoque padrão do bundle"]
        dimValid{"aysere.dim é número de 0 a 0,8?"}
        dimStored["usa o escurecer salvo"]
        dimDefault["usa o escurecer padrão do bundle"]
        whichBundle{"bundle"}
        desktopDefaults["desktop: 18 px e 0,35"]
        mobileDefaults["celular: 14 px e 0,20"]
    end

    subgraph Documento["documento"]
        vars["html recebe --gblur: blur px e --gdim: dim"]
    end

    subgraph Backdrop["WallpaperBackdrop (AppLayout)"]
        hasCustom{"há imagem enviada?"}
        paintCustom["pinta a URL temporária"]
        isBlack{"wallpaper é Preto?"}
        paintBlack["sem imagem: fundo preto"]
        paintFile["pinta /wallpapers/id.jpg"]
        dimLayer["camada preta rgba(0,0,0,var(--gdim))"]
    end

    finish(((Fim)))

    start --> mountStep --> read --> storageOk
    storageOk -- "não: lançou" --> allDefaults --> whichBundle
    storageOk -- "sim" --> wallValid
    wallValid -- "sim" --> wallStored --> blurValid
    wallValid -- "não ou ausente" --> wallDefault --> blurValid
    blurValid -- "sim" --> blurStored --> dimValid
    blurValid -- "não ou ausente" --> blurDefault --> dimValid
    dimValid -- "sim" --> dimStored --> whichBundle
    dimValid -- "não ou ausente" --> dimDefault --> whichBundle
    whichBundle -- "'desktop'" --> desktopDefaults --> vars
    whichBundle -- "'mobile'" --> mobileDefaults --> vars
    vars --> hasCustom
    hasCustom -- "sim" --> paintCustom --> dimLayer
    hasCustom -- "não" --> isBlack
    isBlack -- "sim" --> paintBlack --> dimLayer
    isBlack -- "não" --> paintFile --> dimLayer
    dimLayer --> finish
```

A decisão `bundle` só preenche o que ficou com o padrão: um valor salvo e válido vale nos dois bundles, porque as chaves são as mesmas. A raia do `WallpaperBackdrop` vale para toda renderização, e não só para a montagem: ele repinta a cada troca de wallpaper ou de imagem enviada (na montagem, nunca há imagem enviada).

## Mudar a aparência (ações do `WallpaperPanel`)

```mermaid
flowchart TD
    start((Início))

    subgraph Usuario["Usuário no WallpaperPanel"]
        pickWall["clica num wallpaper"]
        pickFile["escolhe um arquivo em Enviar imagem do computador"]
        moveBlur["move Desfoque do vidro"]
        moveDim["move Escurecer fundo"]
    end

    subgraph Provider["AppearanceProvider"]
        select["selectWallpaper(id)"]
        hadCustomA{"há imagem enviada?"}
        revokeA["URL.revokeObjectURL(anterior)<br/>customWallpaperUrl = null"]
        setWall["wallpaperId = id"]
        upload["uploadWallpaper(file)"]
        isImage{"file.type começa com image/?"}
        rejectFile["devolve false: nada muda"]
        hadCustomB{"havia imagem enviada?"}
        revokeB["URL.revokeObjectURL(anterior)"]
        createUrl["URL.createObjectURL(file)<br/>customWallpaperUrl = URL · devolve true<br/>nada vai para o localStorage nem para o servidor"]
        setBlur["setBlur(px): arredonda para inteiro<br/>e limita a 0–40"]
        setDim["setDim(valor): arredonda para duas casas<br/>e limita a 0–0,8"]
        updateVars["atualiza o estado e --gblur / --gdim no html"]
        save["grava aysere.wallpaper, aysere.blur ou aysere.dim<br/>dentro de try/catch"]
        saved{"gravou?"}
        memoryOnly["vale só nesta sessão (sem erro na tela)"]
        persisted["vale também na próxima visita"]
    end

    finish(((Fim)))

    start --> pickWall --> select --> hadCustomA
    hadCustomA -- "sim" --> revokeA --> setWall
    hadCustomA -- "não" --> setWall
    setWall --> save

    start --> pickFile --> upload --> isImage
    isImage -- "não" --> rejectFile --> finish
    isImage -- "sim" --> hadCustomB
    hadCustomB -- "sim" --> revokeB --> createUrl
    hadCustomB -- "não" --> createUrl
    createUrl --> finish

    start --> moveBlur --> setBlur --> updateVars
    start --> moveDim --> setDim --> updateVars
    updateVars --> save

    save --> saved
    saved -- "sim" --> persisted --> finish
    saved -- "não: lançou" --> memoryOnly --> finish
```

Ao desmontar, o provider revoga a URL da imagem enviada, se houver, e remove `--gblur` e `--gdim` do `html`.

## Contrato

| Item | Valor |
|---|---|
| `shared/appearance/wallpapers.ts` | `WallpaperId` = `"cromado" \| "floresta" \| "neve" \| "jardim" \| "preto"`; `WALLPAPERS`: `{ id, name, url }` na ordem de `tokens.json` (Cromado, Floresta, Neve, Jardim e Preto), com `url` `/wallpapers/<id>.jpg` e `null` no Preto; `DEFAULT_WALLPAPER_ID` = `"cromado"` |
| Padrões (`APPEARANCE_DEFAULTS`) | desktop: desfoque 18 px e escurecer 0,35; celular: 14 px e 0,20 (`tokens.json`, `glass.userControls`) |
| Chaves (`APPEARANCE_STORAGE_KEYS`) | `aysere.wallpaper` (o id), `aysere.blur` (inteiro, ex.: `"18"`) e `aysere.dim` (número de até duas casas, ex.: `"0.35"`) |
| Valor salvo válido | `aysere.wallpaper`: um dos 5 ids, exatamente. `aysere.blur`: só dígitos (`"0"` a `"40"`). `aysere.dim`: dígitos com parte decimal opcional (`"0"`, `"0.5"`, `"0.35"`), de 0 a 0,8. Texto vazio, espaços, sinal, notação científica (`"1e1"`) e valores fora da faixa são inválidos |
| `AppearanceProvider` | props `bundle` (`"desktop"` ou `"mobile"`) e `children`. Lê na montagem, aplica as variáveis antes da pintura e as remove ao desmontar |
| `useAppearance()` | devolve `{ wallpaperId, customWallpaperUrl, wallpaperUrl, blur, dim, selectWallpaper, uploadWallpaper, setBlur, setDim }`. `wallpaperUrl` é a imagem enviada, se houver; senão, a `url` do wallpaper escolhido (`null` no Preto). Fora do provider, lança `useAppearance must be used inside AppearanceProvider` |
| `WallpaperBackdrop` | duas camadas fixas e `aria-hidden`: `wallpaper-backdrop`, com o `background-image` de `wallpaperUrl` (`none` quando é `null`), e `wallpaper-dim` |
| Variáveis CSS | `--gblur: <blur>px` e `--gdim: <dim>` no `html`, lidas por todos os painéis de vidro dos dois bundles (`fluxo/sistema-de-design.md`) |
| Marcação no painel | com imagem enviada, nenhum dos 5 botões fica com `aria-pressed="true"` (igual ao protótipo) |

## Regras que o diagrama fixa

- Toda leitura e toda gravação do `localStorage` ficam dentro de `try/catch`. Navegador sem armazenamento (modo privado, cota cheia, acesso bloqueado) nunca quebra a tela: a leitura cai nos padrões e a gravação vale só na sessão.
- Valor salvo inválido ou fora da faixa vale como ausente: entra o padrão do bundle, e o valor ruim é sobrescrito na próxima gravação.
- A imagem enviada (D15) é só uma URL temporária: não vai ao servidor, não é gravada e some ao recarregar a página. Na próxima visita vale o último wallpaper gravado. A URL anterior é revogada ao trocar de imagem, ao escolher um wallpaper da lista e ao desmontar.
- Arquivo que não é imagem é ignorado (`uploadWallpaper` devolve `false`); o campo do painel já filtra com `accept="image/*"`.
- O provider não guarda o bundle depois de montar: ele só escolhe os padrões. Todos os painéis usam as mesmas variáveis, o que permite conferir no `npm run visual` que o vidro muda nos dois bundles.
