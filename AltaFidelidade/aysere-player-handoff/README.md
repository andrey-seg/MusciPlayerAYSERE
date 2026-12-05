# aysere.player: pacote para o agente de front-end

Comece por **AGENTS.md**. Depois leia REACT-BITS.md e tokens.json.

- `reference/`: imagens de referência (desktop a 1440 px e celular a 390 px, ambas em 2x) para o pixel perfect.
- `prototype/`: código-fonte do protótipo, uma tela por arquivo `.dc.html` (desktop, celular, tablet e componentes).
  - Os endereços `/_blob/<id>` apontam para arquivos de `assets/`: `0e1b0e7c…` = Pixelout; `d74c88ac…`, `c8f5ce21…` e `4c13a9eb…` = Roboto 400, 500 e 700; `f3f826f7…` = cromado.jpg; `4ca82d79…` = floresta.jpg; `f3eda0f1…` = neve.jpg; `c45e75c7…` = jardim.jpg.
- `assets/`: fontes e wallpapers.
- `client-components/`: componentes CDDisc, CDCase e MusicPlayer do cliente, com a documentação deles.

Mapeamento das telas para os arquivos de referência: 01 login · 02 criar conta · 03 recuperar senha · 04 adicionar (biblioteca vazia) · 05 adicionar músicas · 06 início/seleção · 07 tocando agora · 08 busca · 09 álbum · 10 playlists · 11 perfil.
