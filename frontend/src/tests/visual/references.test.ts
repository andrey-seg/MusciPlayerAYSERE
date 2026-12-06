/**
 * @jest-environment node
 */
// diagrama: docs/diagramas/atividade/comparacao-visual.md
import fs from "fs";
import path from "path";
import { PNG } from "pngjs";
import { SCREENS, ScreenName, VisualVersion, decodeEmbeddedPng, loadReference, referencePath } from "../../../visual/references";

// a raiz do repositório vem de quem chama, como no visual.spec.ts
const REPO_ROOT = path.resolve(__dirname, "../../../..");
const PACKAGE_ROOT = path.join(REPO_ROOT, "AltaFidelidade");

// as 11 telas do pacote, na ordem do README dele
const EXPECTED_SCREENS: ScreenName[] = [
    "01-login",
    "02-criar-conta",
    "03-recuperar-senha",
    "04-adicionar-biblioteca-vazia",
    "05-adicionar-musicas",
    "06-inicio-selecao",
    "07-tocando-agora",
    "08-busca",
    "09-album",
    "10-playlists",
    "11-perfil",
];

const VERSIONS: VisualVersion[] = ["desktop", "tablet", "celular"];

// caminho de cada versão: PNG em reference/ (desktop e celular) e SVG do tablet
const REFERENCE_FILES: Array<{ screen: ScreenName; version: VisualVersion; file: string }> = [
    { screen: "01-login", version: "desktop", file: "aysere-player-handoff/reference/desktop/01-login.png" },
    { screen: "07-tocando-agora", version: "celular", file: "aysere-player-handoff/reference/celular/07-tocando-agora.png" },
    { screen: "09-album", version: "tablet", file: "aysere-player-svg/svg/telas/tablet/09-album.svg" },
];

// tamanho 2x da tela 01-login em cada versão
const LOGIN_SIZES: Array<{ version: VisualVersion; width: number; height: number }> = [
    { version: "desktop", width: 2880, height: 1588 },
    { version: "celular", width: 780, height: 1722 },
    { version: "tablet", width: 1668, height: 2132 },
];

// PNG pequena embutida num SVG, como nos SVGs de tablet do pacote
function svgWithEmbeddedPng(width: number, height: number): { svg: string; png: PNG }{

    const png = new PNG({ width, height });

    for(let offset = 0; offset < png.data.length; offset += 4){
        png.data[offset] = offset % 256;
        png.data[offset + 1] = 90;
        png.data[offset + 2] = 200;
        png.data[offset + 3] = 255;
    }

    const base64 = PNG.sync.write(png).toString("base64");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width / 2}" height="${height / 2}"><image width="${width / 2}" height="${height / 2}" xlink:href="data:image/png;base64,${base64}"/></svg>`;

    return{ svg, png };
}

// todos os arquivos de AltaFidelidade/, com tamanho e data de modificação
function packageSnapshot(): string[]{
    return fs.readdirSync(PACKAGE_ROOT, { recursive: true, encoding: "utf-8" }).sort().map((file) => {

        const stats = fs.statSync(path.join(PACKAGE_ROOT, file));

        return `${file} ${stats.size} ${stats.mtimeMs}`;
    });
}

describe("references", () => {

    describe("SCREENS", () => {

        it("should list the 11 screens of the package in order", () => {
            // ARRANGE
            const expected = EXPECTED_SCREENS;

            // ACT
            const screens = [...SCREENS];

            // ASSERT
            expect(screens).toEqual(expected);
        });
    });

    describe("referencePath", () => {

        it.each(REFERENCE_FILES)("should point $screen of $version to $file", ({ screen, version, file }) => {
            // ARRANGE
            const expected = path.join(PACKAGE_ROOT, file);

            // ACT
            const reference = referencePath(screen, version, REPO_ROOT);

            // ASSERT
            expect(reference).toBe(expected);
        });

        it("should point every screen of every version to a file of the package", () => {
            // ARRANGE
            const pairs = EXPECTED_SCREENS.flatMap((screen) => VERSIONS.map((version) => ({ screen, version })));

            // ACT
            const missing = pairs.filter(({ screen, version }) => !fs.existsSync(referencePath(screen, version, REPO_ROOT)));

            // ASSERT
            expect(pairs).toHaveLength(33);
            expect(missing).toEqual([]);
        });
    });

    describe("decodeEmbeddedPng", () => {

        it("should decode the PNG embedded in the SVG in memory", () => {
            // ARRANGE
            const { svg, png } = svgWithEmbeddedPng(6, 4);

            // ACT
            const decoded = decodeEmbeddedPng(svg);

            // ASSERT
            expect(decoded.width).toBe(6);
            expect(decoded.height).toBe(4);
            expect(Buffer.compare(decoded.data, png.data)).toBe(0);
        });

        it.each([
            { case: "an SVG without image", svg: "<svg xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"4\" height=\"4\"/></svg>" },
            { case: "an SVG with a JPEG", svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\"><image xlink:href=\"data:image/jpeg;base64,/9j/4AAQ\"/></svg>" },
        ])("should throw Embedded PNG not found in SVG for $case", ({ svg }) => {
            // ARRANGE
            const source = svg;

            // ACT
            const decode = () => decodeEmbeddedPng(source);

            // ASSERT
            expect(decode).toThrow("Embedded PNG not found in SVG");
        });
    });

    describe("loadReference", () => {

        it.each(LOGIN_SIZES)("should load 01-login of $version with $width x $height pixels", ({ version, width, height }) => {
            // ARRANGE
            const screen = "01-login";

            // ACT
            const reference = loadReference(screen, version, REPO_ROOT);

            // ASSERT
            expect(reference.width).toBe(width);
            expect(reference.height).toBe(height);
            expect(reference.data).toHaveLength(width * height * 4);
        });

        // seção 0.1: o pacote é somente leitura, nem a PNG do tablet é gravada nele
        it("should not write anything in AltaFidelidade", () => {
            // ARRANGE
            const before = packageSnapshot();

            // ACT
            loadReference("01-login", "tablet", REPO_ROOT);
            loadReference("01-login", "desktop", REPO_ROOT);

            // ASSERT
            expect(packageSnapshot()).toEqual(before);
        });
    });
});
