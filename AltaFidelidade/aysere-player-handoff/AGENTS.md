# AGENTS.md — aysere.player (front-end pixel perfect)

Especificação para um agente de código reconstruir o front-end do **aysere.player**, um player de música pessoal em que cada música é um CD.
Idioma da interface: **português do Brasil**.

## Arquivos deste pacote

| Arquivo | Para que serve |
|---|---|
| `AGENTS.md` | Este documento: arquitetura, telas, estados, comportamento e checklist |
| `tokens.json` | Cores, fontes, raios, sombras, vidro, medidas e wallpapers (fonte da verdade dos valores) |
| `REACT-BITS.md` | Componentes do React Bits: instalação, props e onde usar cada um |
| `reference/desktop/*.png` | Telas renderizadas a 1440 px de largura, em 2x |
| `reference/celular/*.png` | Telas renderizadas a 390 px de largura, em 2x |
| `prototype/*.dc.html` | Fonte do protótipo (HTML + lógica). Em caso de dúvida sobre um valor, **leia o arquivo da tela** |
| `assets/` | Fontes (Pixelout, Roboto) e wallpapers |

**Ordem de prioridade quando houver conflito:** imagem de referência > `prototype/*.dc.html` > `tokens.json` > este texto.

---

## 1. Arquitetura obrigatória: dois bundles

O cliente quer **carregadores separados** para desktop e celular.

```
src/
  app/desktop/   ← telas desktop (tablet também usa este bundle)
  app/mobile/    ← telas celular (layout próprio, não é "responsivo")
  shared/        ← componentes, dados, hooks e tokens usados pelos dois
  entry.tsx      ← escolhe o bundle com import() dinâmico
```

- **Regra de escolha:** `matchMedia('(max-width: 700px)')` **ou** user-agent móvel → `import('./app/mobile')`; senão → `import('./app/desktop')`. Decida uma vez, no carregamento.
- **CSS por bundle:** o bundle desktop **não pode conter** regras de celular, e vice-versa. Cada um tem seu CSS.
- **Telas com as duas versões:** login, criar conta, recuperar senha, adicionar músicas (incluindo o estado de biblioteca vazia), seleção (início), tocando agora, busca, álbum, playlists e perfil.
- **Stack sugerida:** React 18, TypeScript, Vite (ou Next App Router, com `"use client"` nos componentes interativos), Tailwind 4 e React Router.
- **Rotas iguais nos dois bundles:** `/login`, `/cadastro`, `/recuperar-senha`, `/`, `/tocando`, `/busca`, `/album/:id`, `/playlists`, `/adicionar`, `/perfil`.

---

## 2. Fundamentos visuais

### 2.1 Fontes
- **Pixelout** (`assets/fonts/Pixelout_Personal_Use_Only.ttf`):
  - Desktop: títulos, terminal, rótulos de campos, botões, abas e logo do cabeçalho.
  - Celular: **só títulos, barras de terminal e logo**.
  - ⚠️ A licença é de uso pessoal: avise o cliente antes de publicar.
- **Roboto** 400/500/700 (`assets/fonts/Roboto-*.woff2`): todo o texto corrido. No celular também campos, rótulos, botões, menus e abas.
- **Space Grotesk 700** (Google Fonts): só para desenhar as partículas do logo no login.
- **Nunca use Inter.** O cliente pediu Roboto como fonte secundária, para evitar um visual "AI slop".

### 2.2 O "terminal" (visual-assinatura)
Todo painel de conteúdo é uma janela de terminal com vidro fosco.

- **Moldura do painel:** borda `1.5px solid #9CB080`, raio 8 px (6 px no celular) e brilho `0 0 14px rgba(156,176,128,.35), inset 0 0 24px rgba(156,176,128,.08)`.
- **Barra de título:** altura 42 px (32 px no celular), linha inferior `1.5px solid #9CB080`.
  - Texto: `■ ■ ■   TERMINAL | <nome da seção em minúsculas>`, em Pixelout 14 px (11 px no celular), sálvia `#9CB080`, `letter-spacing .08em`.
  - O conteúdo do painel começa 64 px abaixo do topo (48 px no celular).
- **Fundo do painel:** desktop `rgba(0,0,0,.55)` com linhas de varredura `repeating-linear-gradient(0deg, rgba(156,176,128,.05) 0 1px, transparent 1px 3px)` e `backdrop-filter: blur(var(--gblur)) saturate(1.3)`.
- **No celular:** `rgba(10,16,12,.36)`, **sem** linhas de varredura, `blur(var(--gblur,14px)) saturate(1.5)` e sombra `inset 0 1px 0 rgba(255,255,255,.08), 0 0 8px rgba(156,176,128,.25)`.
- **Texto com brilho no desktop:** `text-shadow: 0 0 6px rgba(156,176,128,.55)` nos elementos sálvia.
- **No celular não há brilho:** use `text-shadow: 0 1px 2px rgba(0,0,0,.55)` em todo texto, para legibilidade sobre o vidro.
- **Campos (desktop):** altura 46 px, raio 4 px, borda `1.5px solid #618764` e fundo `#0B100C`.
  - Texto `#DCE4D5` em Pixelout 16 px, com `caret-color #9CB080`.
  - Foco: borda `#9CB080`, `box-shadow 0 0 10px rgba(156,176,128,.4)` e fundo `#111A13`. Placeholder `#6F8466`.
  - No celular, a fonte do campo é Roboto 16 px (para não disparar o zoom do iOS).
- **Botão primário:** altura 44 px, raio 4 px, borda `1.5px #9CB080`, fundo `rgba(156,176,128,.14)` e texto sálvia em Pixelout 16 px. No hover: fundo `#9CB080` e texto preto.
- **Botão secundário:** borda `1.5px #618764`, fundo `rgba(0,0,0,.4)` e texto `#DCE4D5`.
- **Cursor do terminal:** bloco 10 × 18 px `#9CB080` piscando (`1.05s steps(1) infinite`). O `|` depois de "TERMINAL" pisca também.
- **Movimento reduzido:** com `prefers-reduced-motion`, desligue cursor piscando, giros de disco, rotação 3D do carrossel e animações de entrada.

### 2.3 Fundo (wallpaper) e vidro ajustável
- **Camadas da raiz de cada tela interna:** wallpaper (`background-size: cover; background-attachment: fixed`) → camada preta `rgba(0,0,0,var(--gdim))` → conteúdo.
- **Wallpapers:** Cromado (padrão), Floresta, Neve, Jardim e Preto (sem imagem), mais "Enviar imagem do computador" (URL temporária via `URL.createObjectURL`).
- **Variáveis CSS na raiz:** `--gblur` (0–40 px; padrão 18 no desktop e 14 no celular) e `--gdim` (0–0,8; padrão 0,35 no desktop e 0,20 no celular). **Todos os painéis, o cabeçalho, o mini player e a barra de abas usam essas variáveis**, nos dois bundles.
- **Onde se ajusta:** os controles ficam no painel de wallpaper (ícone de imagem no cabeçalho) e em Perfil › Aparência. Guarde a escolha em `localStorage` (`aysere.wallpaper`, `aysere.blur`, `aysere.dim`) dentro de try/catch.

---

## 3. Componentes compartilhados (`shared/`)

### AppHeader (desktop)
- **Barra:** terminal de raio 8 px, padding `10px 12px 10px 18px`, fundo `rgba(0,0,0,.6)` com linhas de varredura.
- **Esquerda:** três quadradinhos 8 × 8 `#9CB080` (espaço 5 px) e "aysere.player" em Pixelout 24 px sálvia com brilho, como link para `/`.
- **Navegação:** Início, Buscar, Playlists e Álbuns, em Pixelout 16 px; cada item tem altura 40 px, padding 0 12–14 px e raio 4.
  - Item ativo: fundo `#9CB080` e texto preto.
  - Inativos: texto sálvia com brilho.
- **"+ Adicionar":** botão primário.
- **Ícone de wallpaper (só na Seleção):** botão 44 × 44.
- **Avatar:** borda `1.5px #618764`, raio 4, avatar 34 px quadrado com cantos de 3 px, fundo sálvia, "AY", e o nome "Aysere".
  - Na Seleção, o avatar abre o **menu do usuário** (popover 280 px, fundo `rgba(0,0,0,.85)`, borda sálvia) com: foto e nome/email, Trocar foto (input de arquivo), Trocar wallpaper, Configurações da conta (`/perfil`) e Sair (`/login`, texto `#DCA79A`). Fecha ao clicar fora.

### AppHeader (celular)
Uma linha só: "aysere.player" em Pixelout 18 px, sem os quadradinhos. À direita, o ícone de wallpaper (só no início) e o avatar. Não tem navegação nem botão Adicionar (eles vão para a TabBar). Fundo de vidro `rgba(10,16,12,.4)`, raio 6.

### TabBar (só celular)
- **Posição:** fixa embaixo (`position: sticky; bottom: 12px`), fundo de vidro, raio 8 e borda sálvia.
- **Abas:** 5 de largura igual, altura 48 px, ícone de 20 px com rótulo Roboto 11 px: Início `/`, Buscar `/busca`, Adicionar `/adicionar`, Playlists `/playlists`, Perfil `/perfil`.
- **Aba ativa:** fundo `#9CB080` e texto preto. Inativas em sálvia.

### MiniPlayer
- **Onde aparece:** fica preso embaixo (sticky, `bottom: 16px`) em Busca, Álbum, Playlists e Perfil.
- **Desktop:** terminal de raio 8 com três grupos que quebram linha:
  - **Esquerda:** disco `CDDisc` de 58 px girando, título (Pixelout 17 px sálvia), artista (13 px `#BAC5B4`) e botão de favoritar (coração).
  - **Centro:** aleatório, anterior, tocar/pausar (46 × 46, borda sálvia), próxima e repetir (desligado / tudo / uma faixa, com um "1" pequeno no último). Embaixo, a barra de progresso de 4 px com os tempos em Pixelout 13 px.
  - **Direita:** fila (`/tocando`), mudo, volume (range de 96 px) e tela cheia (`/tocando`).
- **Celular:** uma linha só: disco de 40 px, título e artista, tocar/pausar e próxima. A barra de progresso vira uma linha fina na borda inferior do player (absoluta, 10 px das laterais, 3 px de baixo). Ficam escondidos: favoritar, aleatório, anterior, repetir, tempos e todo o grupo da direita.

### CDCase / CDDisc (do cliente)
Siga o `AGENTS.md` do pacote do cliente. Adições do protótipo: os props `open` e `onHover`, e a classe `cd-sticker` (adesivo escondido no celular). Cores de lombada vêm de `tokens.color.spineSwatches`.

### TerminalPanel, TerminalField, Button, IconButton, Switch, Range
Siga a seção 2.2. **Switch:** 52 × 30 px, botão de 24 px que desliza 3 → 25 px. Ligado: `#9CB080`; desligado: `rgba(220,228,213,.25)`. Use `role="switch"`.

---

## 4. Telas (desktop | celular)

> Para cada tela existe `reference/desktop/NN-*.png` e `reference/celular/NN-*.png`. **Compare sempre.**

### 01 Login (`Main.dc.html` | `Main-celular.dc.html`)
- **Desktop:** linha flex que quebra.
  - **Esquerda** (`flex: 1 1 440px`, padding `40px clamp(24px,6vw,96px)`, espaços de 48 px, `justify-content: space-between`):
    - Logo em partículas (REACT-BITS §3).
    - Formulário até 440 px:
      - H1 "Entrar" (Pixelout 40) e o texto "Sua biblioteca, suas playlists, de onde você parou." (16 px `#BAC5B4`).
      - **Terminal:** `$ aysere.player --login`, depois as linhas `> email:` e `> senha:` (rótulo de largura fixa 78 px + campo; a senha tem botão de mostrar/ocultar de 44 px).
      - **Erro** (estado `erro`): linha `! email ou senha incorretos. tente de novo.` em `#E0857A`, e a borda dos dois campos passa para `#E0857A`.
      - `[ ENTRAR ]` (vai para `/`) e o link "esqueci minha senha" (vai para `/recuperar-senha`).
      - "Ainda não tem conta? Criar conta" (vai para `/cadastro`).
    - Rodapé: "© 2026 aysere.player · Privacidade · Termos" (13 px).
  - **Direita:** HoloMosaic (`flex: 1.35 1 560px`, borda esquerda `1px solid #2B5748`, fundo preto).
- **Celular:** padding 16–14 px. O logo fica em 300 × 68. Em cada linha do terminal, o rótulo vai **em cima** do campo, com largura total. O mosaico fica embaixo, com 200 px de altura mínima.

### 02 Criar conta (`Cadastro`)
- **Terminal:** `$ aysere.player --novo-usuario`, com nome, email, senha (com olho) e confirmar; os rótulos têm 104 px no desktop.
- **Força da senha:** `> força da senha: ■■■□□ média`.
- **Termos:** checkbox 18 px `accent-color #9CB080` com "aceito os termos de uso e a política de privacidade".
- **Botões e links:** `[ CRIAR CONTA ]` (vai para `/adicionar` com a biblioteca vazia) e "Já tem conta? Entrar".

### 03 Recuperar senha (`RecuperarSenha`)
- **Terminal:** `$ aysere.player --recuperar-senha`, com o campo `> email:` e `[ ENVIAR LINK ]`.
- **Estado enviado:** `> link enviado. confira sua caixa de entrada.` e `> não chegou? veja o spam ou reenvie em 60s.`, mais `[ VOLTAR AO LOGIN ]`.

### 04 Adicionar músicas: biblioteca vazia (`BibliotecaVazia` = `AdicionarMusicas` com `bibliotecaVazia=true`)
- **Só aparece em /adicionar**, e só quando o usuário **não tem nenhuma música**. **Nunca no Início.**
- **Painel de terminal "| sua estante está vazia":**
  - Ilustração de caixa de CD vazia (240 px, `aspect-ratio 142/125`, lombada sálvia translúcida, contorno tracejado do disco).
  - H2 "Sua estante está vazia" (Pixelout 34) e o texto de apoio.
  - Botões "Escolher arquivos" (primário, input `multiple accept="audio/*,.mp3,.flac,.wav,.m4a"`) e "Importar uma pasta" (`webkitdirectory`).
  - Nota "MP3, FLAC, WAV ou M4A · até 200 MB por arquivo" e uma lista com os 3 passos.
- **Arrastar arquivos:** o painel aceita arquivos soltos nele; durante o arraste a borda fica tracejada.
- **Depois do primeiro arquivo:** vira a tela 05.

### 05 Adicionar músicas (`AdicionarMusicas`)
- **Topo:** "← Voltar à coleção", H1 "Adicionar músicas" e um subtítulo.
- **Área de soltar arquivos:** borda tracejada, ícone de envio e os textos.
- **Duas colunas:**
  - **Fila de envio** (`flex 1 1 380px`): cada linha tem miniatura 42 px com a cor da lombada (`inset 4px 0 0`), título, nome do arquivo e status.
    - Status: barra de progresso (enviando), ✓ Pronta, ou ⚠ Erro com borda coral.
    - Botão × para remover.
  - **Detalhes da faixa** (`flex 1.3 1 460px`):
    - Campos Título, Artista, Álbum (opcional) e Ano (só 4 dígitos).
    - "Enviar capa" (imagem, de preferência 600 × 600).
    - "Cor da lombada": 8 círculos de 34 px; o selecionado tem anel `#F1F4EE`.
    - **Prévia** ao vivo com `CDCase` (adesivo visível no desktop).
    - Se o arquivo selecionado é inválido, mostra o aviso "Não foi possível ler este arquivo" com "Escolher outro arquivo" e "Remover da fila".
- **Rodapé:** "Cancelar" e "✓ Salvar N músicas na coleção".
- **Validação:** extensão `mp3|flac|wav|m4a` ou MIME `audio/*`. O título vem do nome do arquivo (troque `-` e `_` por espaço e coloque a primeira letra maiúscula).
- **Celular:** as colunas viram uma pilha e a prévia do CD fica com no máximo 220 px.

### 06 Início / Seleção (`Selecao`)
**Ordem:** cabeçalho → "Ouvindo agora…" → "Tocando agora" → "Sua coleção".

**Carrossel "Ouvindo agora…"** (substitui o `album-rail`; ver REACT-BITS §5)
- **Palco:** altura 330 px (250 no celular), `perspective: 1200px` e máscara de esmaecimento nas laterais (8% → 92%).
- **Itens:** posicionados no centro, com 300 px de largura (210 no celular). Cada item é um `CDCase` sem adesivo.
- **Posição contínua:** `pos` (número decimal). Para cada item, `d = wrap(i − pos)` em [−N/2, N/2), com `a = |d|` e `sg = sinal(d)`:
  - `kx = min(1, larguraDoPalco/1000)`
  - `x = sg * (a ≤ 1 ? a*200 : 200 + (min(a,3)−1)*92) * kx`
  - `rotateY = sg * min(a,1) * 40deg` (**as laterais inclinam para trás**)
  - `scale = 1 − 0.2*min(a,1) − 0.1*max(0, min(a,3)−1)`
  - `translateY = a*6 px`
  - `opacity = a ≤ 2.2 ? 1 : max(0, 1 − (a−2.2)/0.6)`
  - `z-index = 100 − round(a*10)`
- **Interação:**
  - Roda do mouse: `pos += delta/260` e, depois de 120 ms parado, encaixa no item mais próximo.
  - Arrastar: `pos = posInicial − dx/210`, com arremesso proporcional à velocidade (máximo de ±2 itens).
  - Animação de encaixe: `pos += (alvo − pos) * 0.16` por quadro.
  - Dá a volta (loop).
  - Clique num item lateral: traz para o centro e toca. Clique no item do centro: toca/pausa. Arrastar não conta como clique.
  - Teclado no palco (`tabindex=0`, `aria-roledescription="carrossel"`): ← → navegam e Enter toca.
- **Embaixo do palco:** título (20 px, 600) e artista (15 px) do item central, e "● Tocando" (12 px sálvia em maiúsculas) se ele estiver tocando.
- **Régua:** `‹` (44 px), 8 tracinhos de 2 × 12 px a cada 18 px (opacidade 0,12 → 0,62 em direção ao centro), botão central 44 × 44 (fundo `rgba(156,176,128,.22)`, tocar/pausar do item central), 8 tracinhos espelhados e `›`. Os tracinhos deslizam `−frac*18 px` conforme `pos`. No celular, cada lado tem 64 px de largura.
- **Botão "Embaralhar"** no título: embaralha a ordem do carrossel.

**"Tocando agora"**
- `CDDisc` com `spindle`, `speed 2.5`, até 380 px (230 no celular), **fora da caixa**.
- Ao lado: artista, título (Pixelout 34, 24 no celular), "Faixa 03 · Lado A", onda de áudio (REACT-BITS §4) e o tempo `0:47 / 2:58` numa pílula.
- **Controles:**
  - Pílula com anterior, tocar/pausar (56 px) e próxima.
  - Linha extra: aleatório, repetir (3 estados), favoritar, volume, fila e tela cheia.
- **Fim da faixa:** com repetir em "uma faixa", volta a 0; senão, vai para a próxima (aleatória se o aleatório estiver ligado).

**"Sua coleção"**
- **Cabeçalho do painel:** "> Sua coleção · 6 discos" e "ordenar:" (Recentes, Título A–Z, Artista A–Z, Duração).
- **Botões ao lado:** alternância Grade/Lista e "+ Adicionar músicas".
- **Grade:** colunas `minmax(190px,1fr)`, espaço de 88 px, linhas a cada 48 px e `padding-right: 80px` (sobra espaço para o disco sair da caixa). Cada item é um `CDCase` com adesivo, título e "artista · duração". No **celular: 2 colunas, espaço de 14 px, sem adesivo**.
- **Lista:** linhas de 48 px com capa, título, artista e duração. A faixa selecionada fica destacada.

### 07 Tocando agora, tela cheia (`TocandoAgora`)
- **Topo:** "← Voltar", o rótulo "TOCANDO AGORA" e "+ Playlist".
- **Painel do player:** disco de até 360 px com eixo, H1 da faixa (Pixelout 42), onda de 72 px, controles completos e a linha de favoritar e volume.
- **Painel lateral com abas** (`role=tablist`):
  - **"A seguir":** fila com a faixa atual destacada e "N faixas · X min restantes".
  - **"Letra":** linha atual em 22 px `#F1F4EE`, linhas passadas em `#8A9A86` e futuras em `#BAC5B4`.

### 08 Busca (`Busca`)
- **Campo de busca em terminal:** o prompt `$ buscar >` fica escondido no celular. Campo em Pixelout 20 px com botão de limpar.
- **Filtros:** Tudo, Músicas, Artistas, Álbuns e Playlists (`aria-pressed`).
- **Sem texto digitado:** mostra "Buscas recentes" (chips removíveis).
- **Com texto:** busca ignorando acentos e maiúsculas (normalize NFD). Resultados: melhor resultado (`CDCase` de 200 px + Tocar), Músicas, Artistas (círculos de 110 px; 76 px no celular), Álbuns (grade de `CDCase`) e Playlists.
- **Vazio:** "Nada encontrado para “x”".

### 09 Álbum (`Album`)
- **Topo:** `CDCase` aberto (o disco gira enquanto toca) e as informações: "ÁLBUM", título em Pixelout `clamp(36px,5vw,56px)`, "Kiro · 2026 · 8 faixas · 28 min 15 s", Tocar, Aleatório, favoritar, + playlist e editar.
- **Tabela de faixas:** colunas `# | Título | Ouvida | Tempo`. O indicador de equalizador fica na faixa que toca. **No celular a coluna "Ouvida" some.**

### 10 Playlists (`Playlists`)
- **Lista à esquerda:** mosaico 2 × 2 com as capas, nome e "N músicas · X min". O botão "+ Nova" abre um formulário com nome e descrição.
- **Detalhe:** mosaico de 150 px, nome (Pixelout 40), descrição, Tocar, Aleatório e Excluir (com confirmação "As músicas continuam na sua coleção").
- **Faixas:** lista numerada com ↑ ↓ ×. No celular, a duração some e os botões ficam com 36 px.
- **Vazia:** "Esta playlist está vazia".
- **"Adicionar da coleção":** chips com +.

### 11 Perfil e configurações (`Perfil`)
Duas colunas (`auto-fit minmax(min(100%,460px),1fr)`):
- **Coluna 1:**
  - **Perfil:** avatar de 112 px, trocar/remover foto, nome, email e "Salvar alterações" (mostra "Salvo ✓" por 1,8 s).
  - **Segurança:** senha atual, nova e confirmar.
  - **Conta:** Sair e Excluir conta, com confirmação "Excluir para sempre".
- **Coluna 2:**
  - **Aparência:** wallpapers (radiogroup), desfoque e escurecer.
  - **Reprodução:** switches "Tocar a próxima automaticamente" e "Normalizar volume", transição entre faixas (0–12 s) e qualidade (Normal 160 / Alta 320 / Sem perda).
  - **Armazenamento:** "2,4 GB de 10 GB", 142 músicas, Exportar e Adicionar.

---

## 5. Dados de demonstração (use até haver API)

```ts
type Track = { id: number; title: string; artist: string; duration: string; color: string; cover: string; src?: string };
// capas de demonstração: gradiente CSS (ver prototype/Selecao.dc.html → função cov(a,b,c))
[
  { id:0, title:'Neon Tide',    artist:'Aurora Lane',     duration:'3:42', color:'#618764' },
  { id:1, title:'Paper Skies',  artist:'The Quiet Hours', duration:'4:05', color:'#2B5748' },
  { id:2, title:'Low Orbit',    artist:'Kiro',            duration:'2:58', color:'#273338' },
  { id:3, title:'Saudade FM',   artist:'Lua Norte',       duration:'3:31', color:'#9CB080' },
  { id:4, title:'Glasshouse',   artist:'Mira Vale',       duration:'4:17', color:'#618764' },
  { id:5, title:'Static Bloom', artist:'Nightjar',        duration:'3:09', color:'#2B5748' },
]
```

Faixa inicial: `Low Orbit` (índice 2), pausada no início.

Álbum "Órbita Baixa" (Kiro, 2026), 8 faixas: Low Orbit 2:58, Gravidade Zero 3:24, Satélite 4:02, Poeira de Lua 3:11, Sinal Fraco 2:47, Reentrada 3:55, Céu de Vidro 3:38, Pouso 4:20.

Playlists:
- **Foco à noite:** faixas [2,1,4]
- **Domingo lento:** faixas [3,0,1,4]
- **Para correr:** faixas [5,0,2]

**Estado global do player** (um store, por exemplo Zustand, compartilhado entre telas): `currentId, playing, elapsed, shuffle, repeat(0|1|2), volume, muted, liked:Set, queue`. Use **um só `<audio>`** no app.

---

## 6. Acessibilidade (obrigatório)
- **Elementos de verdade:** botões são `<button>`, links são `<a href>` e campos são `<input>` com `<label>`. Botões só com ícone têm `aria-label`.
- **Contraste:** mínimo de 4,5:1 para texto.
- **Áreas de toque:** mínimo 44 × 44 px.
- **Estados:** `aria-pressed` para alternâncias, `aria-current="page"` na navegação, `role="switch"` e `aria-checked` nos switches, e a onda como slider com `aria-valuetext`.
- **Foco visível:** `outline 2px solid #9CB080; outline-offset 2px`.

---

## 7. Checklist pixel perfect (rode antes de entregar)
1. Suba o app e capture cada rota com Playwright, a **1440 × altura total** (desktop) e a **390 × altura total** (celular), com `deviceScaleFactor: 2`.
2. Compare com `reference/<versão>/<NN>-*.png` usando `pixelmatch` (`threshold 0.1`). Meta: **≤ 1,5% de pixels diferentes** por tela, ignorando o mosaico do login, o disco girando, as partículas e a onda (mascare essas regiões).
3. Confira fontes: nenhuma ocorrência de `Inter` em CSS computado; Pixelout e Roboto carregadas (`document.fonts.check`).
4. **O bundle desktop não contém** `.tabbar`; **o bundle celular não contém** `@media (min-width…)` para layout desktop.
5. Os controles de desfoque e escurecer mudam o vidro **nos dois bundles**.
6. "Sua estante está vazia" aparece **só** em `/adicionar` quando a biblioteca está vazia.
7. Teclado: Tab percorre tudo; o carrossel e a onda respondem às setas.

## 8. O que NÃO fazer
- Não trocar o `CDCase` por capas planas nem por vinil.
- Não usar emoji como ícone: os ícones são SVG de traço 1.8–2.2 (estilo do protótipo).
- Não usar gradientes de cor de fundo (o cliente removeu). Os wallpapers são imagens.
- Não reintroduzir o brilho verde no texto do celular.
- Não carregar fontes do Google além da Space Grotesk do logo.
