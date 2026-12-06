// tabela "Rotas da Parte 02" de docs/diagramas/fluxo/bundles.md, igual nos dois bundles
export const PLACEHOLDER_ROUTES = [
    { route: "/login", section: "login", command: "--login" },
    { route: "/cadastro", section: "criar conta", command: "--cadastro" },
    { route: "/recuperar-senha", section: "recuperar senha", command: "--recuperar-senha" },
    { route: "/", section: "início", command: "--inicio" },
    { route: "/tocando", section: "tocando agora", command: "--tocando" },
    { route: "/busca", section: "buscar", command: "--busca" },
    { route: "/album/abc123", section: "álbum", command: "--album" },
    { route: "/playlists", section: "playlists", command: "--playlists" },
    { route: "/adicionar", section: "adicionar músicas", command: "--adicionar" },
    { route: "/perfil", section: "perfil", command: "--perfil" },
];

// tabela do getLayoutChrome (fluxo/bundles.md): fundo e cabeçalho de cada caminho
export const LAYOUT_CHROME = [
    { pathname: "/login", backdrop: false, header: false },
    { pathname: "/cadastro", backdrop: false, header: false },
    { pathname: "/recuperar-senha", backdrop: false, header: false },
    { pathname: "/tocando", backdrop: true, header: false },
    { pathname: "/__kit", backdrop: true, header: false },
    { pathname: "/", backdrop: true, header: true },
    { pathname: "/busca", backdrop: true, header: true },
    { pathname: "/album/abc123", backdrop: true, header: true },
    { pathname: "/playlists", backdrop: true, header: true },
    { pathname: "/adicionar", backdrop: true, header: true },
    { pathname: "/perfil", backdrop: true, header: true },
    { pathname: "/rota-que-nao-existe", backdrop: true, header: true },
];

export const TERMINAL_BAR = "■ ■ ■   TERMINAL";
