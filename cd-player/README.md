# 💿 CD Player — componentes React + Tailwind

Componentes visuais para um music player em que cada música é um **CD de verdade**:

- **`CDDisc`**: o disco, com a capa impressa na face, anel iridescente, centro transparente e (opcional) o eixo do leitor.
- **`CDCase`**: o disco guardado numa **caixa slim de acrílico**, com lombada, adesivo e a animação do CD saindo da caixa no hover.
- **`MusicPlayer`**: um exemplo pronto que junta os dois (disco grande tocando + coleção de caixas).

---

## 1. Antes de começar

Você precisa de:

| O quê | Versão |
|---|---|
| React | 18 ou mais novo |
| Tailwind CSS | 3.x ou 4.x |
| Navegador | Chrome/Edge 105+, Safari 16+, Firefox 110+ |

Não há nenhuma outra dependência.

## 2. Instalação (3 passos)

**Passo 1:** copie a pasta `components/` para dentro do seu projeto, por exemplo em `src/components/cd/`:

```
src/
└── components/
    └── cd/
        ├── CDDisc.jsx
        ├── CDCase.jsx
        └── MusicPlayer.jsx   ← opcional (é só um exemplo)
```

**Passo 2 (só Tailwind 3):** garanta que o Tailwind "enxerga" essa pasta. No `tailwind.config.js`:

```js
content: ["./src/**/*.{js,jsx,ts,tsx}"],
```

> No Tailwind 4 isso é automático.

**Passo 3 (só Next.js com App Router):** adicione `"use client";` na primeira linha dos três arquivos.

Pronto. Não precisa configurar mais nada no Tailwind.

---

## 3. Uso básico

### O disco sozinho

```jsx
import CDDisc from "./components/cd/CDDisc";

<CDDisc cover="/capas/minha-musica.jpg" size={320} spinning />
```

### O disco dentro da caixa

```jsx
import CDCase from "./components/cd/CDCase";

<div className="w-56">
  <CDCase
    title="Minha Música"
    artist="Minha Banda"
    cover="/capas/minha-musica.jpg"
    color="#e3262b"
    onClick={() => console.log("clicou!")}
  />
</div>
```

> 💡 A caixa sempre ocupa **100% da largura** do elemento pai. Controle o tamanho pelo pai (`w-56`, uma coluna de grid etc.). Tudo dentro dela, como texto da lombada e adesivo, escala junto.

### O player completo de exemplo

```jsx
import MusicPlayer from "./components/cd/MusicPlayer";

const minhasMusicas = [
  {
    id: 1,
    title: "Minha Música",
    artist: "Minha Banda",
    cover: "/capas/minha-musica.jpg",
    src: "/audio/minha-musica.mp3",
    color: "#e3262b",
    duration: "3:42",
    trackNumber: 1,
  },
  // ...
];

<MusicPlayer tracks={minhasMusicas} />
```

---

## 4. Todas as opções

### `CDDisc`

| Opção | O que faz | Padrão |
|---|---|---|
| `cover` | Imagem da capa (impressa no disco) | — |
| `size` | Tamanho em pixels. Sem ele, ocupa a largura do pai | largura do pai |
| `spinning` | Faz o disco girar. Ao desligar, ele para no ângulo atual | `false` |
| `speed` | Segundos por volta (menor = mais rápido) | `3` |
| `spindle` | Mostra o eixo do leitor no centro (prato preto + esferas) | `false` |
| `serial` | Código gravado no centro do disco | `"CDR80 2611 0319 LF23"` |
| `shadow` | Sombra embaixo do disco | `true` |
| `className` | Classes extras | — |

### `CDCase`

| Opção | O que faz | Padrão |
|---|---|---|
| `title` | Nome da música (lombada, adesivo e leitores de tela) | — |
| `artist` | Nome da banda/artista | — |
| `cover` | Capa impressa no disco | — |
| `color` | Cor da lombada e dos detalhes do adesivo | `"#e3262b"` |
| `selected` | Mostra um tracinho colorido embaixo da caixa | `false` |
| `playing` | O disco gira dentro da caixa | `false` |
| `onClick` | Função chamada ao clicar | — |
| `sticker` | Mostra o adesivo na tampa | `true` |
| `stickerSide` | Lado do adesivo: `"left"` ou `"right"` | `"left"` |
| `trackNumber` | Número da faixa (adesivo) | `1` |
| `duration` | Duração, ex.: `"3:42"` (adesivo) | — |
| `year` | Ano (adesivo) | `"2026"` |
| `serial` | Código gravado no disco | igual ao `CDDisc` |
| `className` | Classes extras | — |

---

## 5. Receitas rápidas

**Grade de CDs com seleção:**

```jsx
const [atual, setAtual] = useState(0);
const [tocando, setTocando] = useState(false);

<div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
  {musicas.map((m, i) => (
    <div key={m.id}>
      <CDCase
        {...m}
        selected={i === atual}
        playing={i === atual && tocando}
        onClick={() => { setAtual(i); setTocando(true); }}
      />
      <p className="mt-4 font-medium">{m.title}</p>
      <p className="text-sm text-slate-600">{m.artist}</p>
    </div>
  ))}
</div>
```

**Disco grande "tocando agora", com eixo do leitor:**

```jsx
<div className="w-full max-w-sm">
  <CDDisc cover={musica.cover} spinning={tocando} speed={2.5} spindle />
</div>
```

**Caixa sem adesivo:** `<CDCase sticker={false} ... />`

**Adesivo do lado direito:** `<CDCase stickerSide="right" ... />`

---

## 6. Dicas e cuidados

- **Capas:** use imagens **quadradas** (ex.: 600×600). Capas com fundo branco se misturam com o branco do disco, igual num CD real.
- **Espaço para a animação:** no hover o CD sai uns 40% para a direita. Deixe espaço (`gap`) entre as caixas, ou o disco passa por cima da vizinha. Ele fica por cima de propósito, mas fica mais bonito com espaço.
- **Fundo:** o centro do disco e a caixa são transparentes. Fundos de cor sólida ou levemente texturizados ficam mais realistas, por exemplo `bg-[#a9c7cc]`.
- **Muitas caixas (100+):** os efeitos de vidro pesam um pouco. Use paginação ou rolagem virtual.
- **Acessibilidade:** a caixa é um `<button>` com nome acessível ("Título — Artista"). O adesivo é só decorativo e fica escondido para leitores de tela.

## 7. Problemas comuns

| Problema | Solução |
|---|---|
| Os componentes aparecem sem estilo | Tailwind 3: confira o `content` do `tailwind.config.js` |
| Erro de "hooks" no Next.js | Coloque `"use client";` no topo dos arquivos |
| A capa não aparece | Confira o caminho da imagem (a partir da pasta `public/`) |
| A caixa ficou gigante ou minúscula | Ela ocupa a largura do pai: defina a largura no elemento de fora |
| O disco não gira | Passe `spinning` (no `CDDisc`) ou `playing` (no `CDCase`) |
