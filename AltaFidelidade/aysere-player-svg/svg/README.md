# aysere.player: referências visuais em SVG

Coloque esta pasta no repositório (por exemplo em `docs/reference/svg/`).

## `telas/desktop/`, `telas/tablet/` e `telas/celular/`: 33 telas
Cada SVG traz a tela renderizada **exatamente** como no protótipo (imagem em 2x embutida), com título e descrição acessíveis.
- **Desktop:** 1440 px de largura. **Tablet:** 834 px, com o mesmo layout do desktop. **Celular:** 390 px de largura.
- Numeração: 01 login · 02 criar conta · 03 recuperar senha · 04 adicionar (biblioteca vazia) · 05 adicionar músicas · 06 início/seleção · 07 tocando agora · 08 busca · 09 álbum · 10 playlists · 11 perfil.
- **Por que a imagem vai embutida:** a conversão direta da tela para vetor perde as máscaras dos discos, o desfoque do vidro, as capas e a fonte Pixelout. Ficaria diferente do protótipo, então cada tela leva a imagem exata dentro do SVG.

## `kit/`: vetor de verdade
- `paleta.svg`: cores do projeto e cores de lombada (de `tokens.json`).
- `tipografia.svg`: Pixelout e Roboto (fontes embutidas) e as escalas de tamanho de desktop e celular.
- `logo.svg`: logo do cabeçalho.
- `componentes.svg`: painel de terminal, botões, campos (padrão, foco e erro), switch, disco simplificado e TabBar.
- `icones.svg`: prancha com todos os ícones.

## `icones/`: 34 ícones individuais
24 × 24, `stroke="currentColor"` com traço 1.9; play, pause, prev e next usam `fill="currentColor"`. Prontos para importar como componentes (por exemplo com SVGR).

> A Pixelout embutida em `tipografia.svg`, `logo.svg` e `componentes.svg` é uma licença de **uso pessoal**. Antes de publicar o repositório, confirme a licença comercial.
