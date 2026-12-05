# React Bits: componentes do aysere.player

Este arquivo lista os componentes do React Bits usados no protótipo, como instalar cada um, os props exatos a usar e onde aparecem.
Leia junto com `AGENTS.md` (especificação completa) e `tokens.json` (cores, fontes e medidas).

> **Atenção, agente:** no protótipo (canvas) estes efeitos foram **recriados à mão**, porque os registros do React Bits não estavam acessíveis lá. No app real, instale os componentes oficiais abaixo e ajuste os props até que o resultado bata com as imagens de referência em `reference/desktop/*.png` e `reference/celular/*.png`.

---

## 0. Pré-requisitos

- React 18+, TypeScript, Tailwind CSS 4 e shadcn CLI (`npx shadcn@latest init` se o projeto ainda não tiver `components.json`).
- Três dos quatro componentes vêm do **React Bits Pro, plano Starter** (registro `@reactbits-starter`). É pago e exige uma chave de licença.
  Adicione ao `components.json`:

```json
{
  "registries": {
    "@react-bits": "https://reactbits.dev/r/{name}.json",
    "@reactbits-starter": {
      "url": "https://pro.reactbits.dev/api/r/starter/{name}.json",
      "headers": { "Authorization": "Bearer ${REACTBITS_LICENSE_KEY}" }
    }
  }
}
```

e em `.env.local`: `REACTBITS_LICENSE_KEY=<chave do cliente>`. Se não houver chave, **pare e peça ao usuário**; não substitua por outro pacote sem avisar.

## 1. Instalação (exatamente estes comandos)

```bash
pnpm dlx shadcn@latest add @react-bits/HoloMosaic-TS-CSS          # login: mosaico prateado
npx shadcn@latest add @reactbits-starter/particle-text-tw          # login: logo "aysere.player" em partículas
npx shadcn@latest add @reactbits-starter/waveform-player-tw        # seleção e tela cheia: onda de áudio
npx shadcn@latest add @reactbits-starter/album-rail-tw             # seleção: carrossel "Ouvindo agora…"
```

Depois de instalar, **abra o arquivo gerado de cada componente** e confirme os nomes reais dos props antes de usar os valores abaixo. Se um nome diferir, mantenha o comportamento visual descrito aqui.

---

## 2. HoloMosaic → painel direito do login (`Main`, `Cadastro`, `RecuperarSenha`)

**Onde:** coluna direita das telas de acesso. Desktop: `flex: 1.35 1 560px`, altura total da tela. Celular: abaixo do formulário, `min-height: 200px`, largura total.

**Aparência que deve bater:**
- Peças quadradas de **40 px** com **4 px** de espaço entre elas. O espaço é preto `#000000`.
- **Monocromático prateado, sem cores.** As peças são grafite (8–25% de brilho), com relevo leve: a borda de cima é ~14% mais clara e a de baixo ~5% mais escura.
- Faixas curvas de prata/branco cruzam várias peças ao mesmo tempo, em dois campos de ondas: um centrado em (35%, 55%) e outro que segue o mouse.
- ~4,5% das peças ficam acesas (55–80% de brilho), pulsando devagar.
- Pontinhos brancos de brilho aleatórios, que mudam ~7 vezes por segundo.
- Entrada: as peças viram (flip no eixo Y) do canto inferior direito para o superior esquerdo em ~1,2 s.
- Clique: uma onda circular vira as peças a partir do ponto clicado (velocidade ~650 px/s, largura ~70 px, decaimento ~0,6/s). Até 6 ondas simultâneas.
- Mouse: inclina a "normal" das peças na direção do cursor, com suavização de 8% por quadro.
- Selo flutuante no canto inferior esquerdo (32 px da esquerda, 28 px de baixo): fundo `rgba(0,0,0,.72)`, raio 999 px, texto 13 px `#DCE4D5`: "Mova o mouse · clique para uma onda".

**Props:** use os props de cor do componente para deixá-lo em tons de cinza (`#16171b`, `#8e9196`, `#e8eaee`). Use também os de tamanho de peça (40) e espaço (4), se existirem. Se o componente não tiver um modo monocromático, aplique `filter: grayscale(1) contrast(1.05)` no wrapper.

**Sem WebGL:** mostre um quadro parado do mosaico (grade estática em tons de prata). Nunca deixe o painel preto vazio.

**Ajustes (Tweaks) do protótipo:** `tileSize` 24–96 (padrão 40), `gap` 0–12 (padrão 4), `glitter` liga/desliga (padrão ligado).

---

## 3. Particle Text → logo do login

**Onde:** canto superior esquerdo de `Main`, `Cadastro` e `RecuperarSenha`. A caixa tem 410 × 86 px no desktop e 300 × 68 px no celular, com `margin: -12px 0 0 -12px`.

Props documentados do `particle-text-tw`: `text`, `colors`, `particleSize`, `particleGap`, `mouseControls { enabled, radius, strength }`, `fontSize`, `autoFit`, `backgroundColor`, `friction`, `ease`.

```tsx
<ParticleText
  text="aysere.player"
  colors={["#9CB080", "#B7C99C", "#C8D6B6", "#DCE4D5"]}   // da sálvia ao verde-claro
  particleSize={2}
  particleGap={2}
  mouseControls={{ enabled: true, radius: 60, strength: 4 }}
  fontSize={41}            // desktop; o celular usa autoFit dentro de 300 px
  autoFit
  backgroundColor="transparent"
  friction={0.82}
  ease={0.06}
/>
```

- Fonte das partículas: **Space Grotesk 700**, texto alinhado à esquerda, 12 px de recuo.
- Ao carregar, as partículas partem de posições aleatórias e se juntam para formar o nome.
- Para acessibilidade, há um `<span>` visualmente oculto com o texto "aysere.player".

---

## 4. Waveform Player → onda de áudio

**Onde:**
1. `Selecao` → painel "Tocando agora": no lugar da barra de progresso, até 380 px de largura e 64 px de altura.
2. `TocandoAgora`: até 420 px de largura e 72 px de altura.

Props documentados do `waveform-player-tw` usados aqui: `src`, `peaks`, `variant`, `barWidth`, `barGap`, `height`, `live`, `intro`, `theme`, `accentColor`, `waveColor`, `surfaceColor`, `onTimeUpdate`, `ref { play, pause, toggle, seek }`.

```tsx
<WaveformPlayer
  variant="inline"
  src={track.src}
  peaks={track.peaks}          // opcional, para áudios longos
  barWidth={4}
  barGap={2}
  height={64}                  // 72 na tela TocandoAgora
  live
  intro={false}
  theme="dark"
  accentColor="#9CB080"        // barras já tocadas
  waveColor="rgba(156,176,128,.28)"
  surfaceColor="rgba(0,0,0,.35)"
  onTimeUpdate={setElapsed}
  ref={playerRef}
/>
```

- **Playhead:** a barra da posição atual é `#DCE4D5`. As barras tocadas têm `box-shadow: 0 0 6px rgba(156,176,128,.55)` no desktop e nenhum brilho no celular.
- **Quantidade de barras:** o protótipo usa 48 na Seleção e 56 na tela cheia. O formato da onda é determinístico por faixa.
- **Controles próprios:** os botões de tocar/pausar, anterior, próxima etc. são **do app**, não do componente. Esconda os controles internos dele se existirem; o `variant="inline"` já é compacto.
- **Acessibilidade:** a onda é um slider (setas avançam e voltam; `aria-valuetext="0:47 de 2:58"`).

---

## 5. Album Rail → carrossel "Ouvindo agora…" (`Selecao`)

Props documentados do `album-rail-tw`: `items`, `startIndex`, `aspect`, `size`, `spread`, `stack`, `fan`, `turn`, `depth`, `visible`, `radius`, `dim`, `shadow`, `vinyl`, `vinylColor`, `accentColor`, `rpm`, `autoplay`, `interval`, `pauseOnHover`, `loop`, `draggable`, `wheel`, `captions`, `controls`, `backgroundColor`, `paused`, `dpr`, `ariaLabel`, `onIndexChange`, `onSelect`, `onPlayChange`, `ref { next, previous, goTo, play, stop }`.

**Restrição do cliente:** o carrossel **deve mostrar as caixas de CD do cliente (`CDCase`)**, e não capas planas nem vinil. O `album-rail` desenha as capas em um canvas (prop `dpr`), então não consegue renderizar componentes React dentro.

**Faça assim:**
- **Movimento e controles:** use o `album-rail` como referência de física e controles, com os valores abaixo.
  ```tsx
  // valores de referência, iguais aos do protótipo
  startIndex={2} aspect={142/125} visible={3} loop draggable wheel
  autoplay={false} vinyl={false} captions controls accentColor="#9CB080"
  turn={40} dim={0.45} backgroundColor="transparent"
  ```
- **Coverflow próprio:** implemente um `CDCoverflow` em DOM, com transformações CSS que reproduzam esse movimento usando `CDCase` em cada item. As fórmulas exatas do protótipo estão em `AGENTS.md`, seção "Carrossel".
- **Régua:** a régua de controles (setas `‹ ›`, 8 tracinhos de cada lado e botão central de tocar) segue o padrão "ruler with play button" do `album-rail`.
- **Exceção:** use o `album-rail` diretamente só se o cliente aceitar trocar as caixas por capas planas. **Não faça essa troca sem perguntar.**

---

## 6. Componentes do cliente (não são do React Bits)

`CDDisc.jsx`, `CDCase.jsx` e `MusicPlayer.jsx` vêm no pacote do cliente, com `README.md` e `AGENTS.md` próprios. Siga as regras desse `AGENTS.md`: tamanho definido pelo pai, unidades `cqw` e máscaras com borda suave.

Adaptações feitas no protótipo:
- **`CDCase` ganhou o prop `open`**, que mantém o disco para fora da caixa (mesma transformação do hover).
- **`CDCase` repassa `onHover(bool)`** quando o hover/foco muda.
- **O adesivo tem a classe `cd-sticker`**, e **no celular o adesivo fica escondido**: as letras em `cqw` ficavam pequenas demais, o navegador aumentava e elas transbordavam.
- **"Tocando agora"** usa `CDDisc` com `spindle` e `speed={2.5}`, **fora da caixa**.
