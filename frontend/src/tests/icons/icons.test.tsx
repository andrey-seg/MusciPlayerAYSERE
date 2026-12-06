// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import fs from "fs";
import path from "path";
import { render } from "@testing-library/react";
import * as icons from "../../shared/icons";

// fontes do pacote de design, só lidas (seção 0.1)
const REPO_ROOT = path.resolve(__dirname, "../../../..");
const ICONS_DIR = path.join(REPO_ROOT, "AltaFidelidade/aysere-player-svg/svg/icones");
const SELECAO_HTML = path.join(REPO_ROOT, "AltaFidelidade/aysere-player-handoff/prototype/desktop/Selecao.dc.html");

// atributos de apresentação que o <svg> copia do arquivo de origem
const PRESENTATION_ATTRIBUTES = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"];

interface SourceIcon{
    name: string;
    attributes: Map<string, string>;
    pathData: string;
}

function readSourceIcons(): SourceIcon[]{
    return fs.readdirSync(ICONS_DIR).filter((file) => file.endsWith(".svg")).sort().map((file) => {

        const svg = fs.readFileSync(path.join(ICONS_DIR, file), "utf-8");
        const rootTag = svg.match(/<svg[^>]*>/)?.[0] ?? "";
        const attributes = new Map(Array.from(rootTag.matchAll(/\s([\w:-]+)="([^"]*)"/g), (match) => [match[1], match[2]]));

        return{ name: file.replace(".svg", ""), attributes, pathData: svg.match(/<path d="([^"]+)"/)?.[1] ?? "" };
    });
}

// arrow-back → ArrowBackIcon
function componentNameOf(name: string): string{
    return name.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("") + "Icon";
}

function findIcon(name: string){

    const icon = icons.ICONS.find((entry) => entry.name === name);

    if(!icon){
        throw new Error(`Icon ${name} not found in ICONS`);
    }

    return icon.Component;
}

function renderedSvg(container: HTMLElement): SVGSVGElement{

    const svg = container.querySelector("svg");

    if(!svg){
        throw new Error("The icon did not render an svg");
    }

    return svg;
}

const SOURCE_ICONS = readSourceIcons();
const ICON_NAMES = [...SOURCE_ICONS.map((icon) => icon.name), "settings"];

describe("icons", () => {

    describe("ICONS", () => {

        it("should list the 34 icons of the package plus settings, by file name", () => {
            // ARRANGE
            const expected = [...ICON_NAMES].sort();

            // ACT
            const names = icons.ICONS.map((icon) => icon.name).sort();

            // ASSERT
            expect(SOURCE_ICONS).toHaveLength(34);
            expect(names).toEqual(expected);
        });

        it("should export each icon as a component named after the file in PascalCase with the Icon suffix", () => {
            // ARRANGE
            const exported = new Map<string, unknown>(Object.entries(icons));

            // ACT
            const mismatched = ICON_NAMES.filter((name) => exported.get(componentNameOf(name)) !== findIcon(name));

            // ASSERT
            expect(mismatched).toEqual([]);
        });
    });

    describe("Icon components", () => {

        it.each(SOURCE_ICONS)("should render $name with the path and the presentation attributes of its file", (source) => {
            // ARRANGE
            const Icon = findIcon(source.name);

            // ACT
            const { container } = render(<Icon />);

            // ASSERT
            const svg = renderedSvg(container);
            const paths = Array.from(svg.querySelectorAll("path"), (element) => element.getAttribute("d"));
            expect(paths).toEqual([source.pathData]);
            PRESENTATION_ATTRIBUTES.forEach((attribute) => {
                expect(svg.getAttribute(attribute)).toBe(source.attributes.get(attribute) ?? null);
            });
        });

        // única exceção ao D6: a engrenagem copiada do protótipo, com o traço do conjunto
        it("should render settings with the gear circle and path of the prototype and stroke-width 1.9", () => {
            // ARRANGE
            const html = fs.readFileSync(SELECAO_HTML, "utf-8");
            const gearPath = html.match(/<circle cx="12" cy="12" r="3"><\/circle><path d="([^"]+)"/)?.[1];
            const Icon = findIcon("settings");

            // ACT
            const { container } = render(<Icon />);

            // ASSERT
            const svg = renderedSvg(container);
            const circle = svg.querySelector("circle");
            expect(gearPath).toBeDefined();
            expect(Array.from(svg.querySelectorAll("path"), (element) => element.getAttribute("d"))).toEqual([gearPath]);
            expect(circle).toHaveAttribute("cx", "12");
            expect(circle).toHaveAttribute("cy", "12");
            expect(circle).toHaveAttribute("r", "3");
            expect(svg).toHaveAttribute("fill", "none");
            expect(svg).toHaveAttribute("stroke", "currentColor");
            expect(svg).toHaveAttribute("stroke-width", "1.9");
            expect(svg).toHaveAttribute("stroke-linecap", "round");
            expect(svg).toHaveAttribute("stroke-linejoin", "round");
        });

        it.each(ICON_NAMES)("should render %s at 24 px in a 24 x 24 viewBox, hidden from assistive technology", (name) => {
            // ARRANGE
            const Icon = findIcon(name);

            // ACT
            const { container } = render(<Icon />);

            // ASSERT
            const svg = renderedSvg(container);
            expect(svg).toHaveAttribute("width", "24");
            expect(svg).toHaveAttribute("height", "24");
            expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
            expect(svg).toHaveAttribute("aria-hidden", "true");
        });

        // a espessura de cada uso vem pelo className (ex.: [stroke-width:2.4]), sem prop nova
        it.each(ICON_NAMES)("should apply size and className to %s", (name) => {
            // ARRANGE
            const Icon = findIcon(name);

            // ACT
            const { container } = render(<Icon size={20} className="text-coral [stroke-width:2.4]" />);

            // ASSERT
            const svg = renderedSvg(container);
            expect(svg).toHaveAttribute("width", "20");
            expect(svg).toHaveAttribute("height", "20");
            expect(svg).toHaveClass("text-coral", "[stroke-width:2.4]");
        });
    });
});
