// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { render, screen } from "@testing-library/react";
import { CDDisc } from "../../shared/cd/CDDisc";
import { mockReducedMotion } from "../helpers/matchMedia";

const COVER = "https://example.com/capa-orbita-baixa.jpg";

function rootOf(container: HTMLElement): HTMLElement{

    const root = container.firstElementChild;

    if(!(root instanceof HTMLElement)){
        throw new Error("CDDisc did not render an element");
    }

    return root;
}

// as camadas que giram usam a classe animate-spin do cliente
function spinningLayers(container: HTMLElement): HTMLElement[]{
    return Array.from(container.querySelectorAll<HTMLElement>(".animate-spin"));
}

describe("CDDisc", () => {

    beforeEach(() => {
        jest.clearAllMocks();
        mockReducedMotion(false);
    });

    describe("size", () => {

        it("should set width and height in px when size is given", () => {
            // ARRANGE
            const size = 120;

            // ACT
            const { container } = render(<CDDisc size={size} />);

            // ASSERT
            const root = rootOf(container);
            expect(root.style.width).toBe("120px");
            expect(root.style.height).toBe("120px");
            expect(root).not.toHaveClass("w-full");
        });

        it("should fill the width of the parent when size is omitted", () => {
            // ARRANGE
            const props = {};

            // ACT
            const { container } = render(<CDDisc {...props} />);

            // ASSERT
            const root = rootOf(container);
            expect(root).toHaveClass("w-full");
            expect(root.style.width).toBe("");
        });

        it("should add className to the root", () => {
            // ARRANGE
            const className = "max-w-60";

            // ACT
            const { container } = render(<CDDisc className={className} />);

            // ASSERT
            expect(rootOf(container)).toHaveClass("max-w-60", "rounded-full");
        });
    });

    describe("cover", () => {

        it("should paint the cover on the printed area", () => {
            // ARRANGE
            const expected = `url("${COVER}")`;

            // ACT
            const { container } = render(<CDDisc cover={COVER} />);

            // ASSERT
            const covered = Array.from(container.querySelectorAll<HTMLElement>("div")).filter((element) => element.style.backgroundImage === expected);
            expect(covered).toHaveLength(1);
        });

        it("should leave the printed area without an image when cover is omitted", () => {
            // ARRANGE
            const selector = ".bg-cover";

            // ACT
            const { container } = render(<CDDisc />);

            // ASSERT
            const printedArea = container.querySelector<HTMLElement>(selector);
            expect(printedArea).not.toBeNull();
            expect(printedArea?.style.backgroundImage).toBe("");
        });
    });

    describe("spinning and speed", () => {

        it("should keep the spinning layers paused by default", () => {
            // ARRANGE
            const props = {};

            // ACT
            const { container } = render(<CDDisc {...props} />);

            // ASSERT
            const layers = spinningLayers(container);
            expect(layers.length).toBeGreaterThan(0);
            layers.forEach((layer) => expect(layer.style.animationPlayState).toBe("paused"));
        });

        it("should run the spinning layers when spinning", () => {
            // ARRANGE
            const spinning = true;

            // ACT
            const { container } = render(<CDDisc spinning={spinning} />);

            // ASSERT
            const layers = spinningLayers(container);
            expect(layers.length).toBeGreaterThan(0);
            layers.forEach((layer) => expect(layer.style.animationPlayState).toBe("running"));
        });

        it("should take 3 seconds per turn by default", () => {
            // ARRANGE
            const spinning = true;

            // ACT
            const { container } = render(<CDDisc spinning={spinning} />);

            // ASSERT
            spinningLayers(container).forEach((layer) => expect(layer.style.animationDuration).toBe("3s"));
        });

        it("should use speed as the seconds per turn", () => {
            // ARRANGE
            const speed = 5;

            // ACT
            const { container } = render(<CDDisc spinning speed={speed} />);

            // ASSERT
            spinningLayers(container).forEach((layer) => expect(layer.style.animationDuration).toBe("5s"));
        });
    });

    describe("serial", () => {

        it("should engrave the default serial on the hub", () => {
            // ARRANGE
            const serial = "CDR80 2611 0319 LF23";

            // ACT
            render(<CDDisc />);

            // ASSERT
            expect(screen.getByText(serial)).toBeInTheDocument();
        });

        it("should engrave the given serial instead of the default", () => {
            // ARRANGE
            const serial = "AYS 0001 TEST";

            // ACT
            render(<CDDisc serial={serial} />);

            // ASSERT
            expect(screen.getByText(serial)).toBeInTheDocument();
            expect(screen.queryByText("CDR80 2611 0319 LF23")).not.toBeInTheDocument();
        });
    });

    describe("shadow", () => {

        it("should drop a shadow by default", () => {
            // ARRANGE
            const props = {};

            // ACT
            const { container } = render(<CDDisc {...props} />);

            // ASSERT
            expect(rootOf(container).style.filter).toContain("drop-shadow");
        });

        it("should not drop a shadow when shadow is false", () => {
            // ARRANGE
            const shadow = false;

            // ACT
            const { container } = render(<CDDisc shadow={shadow} />);

            // ASSERT
            expect(rootOf(container).style.filter).toBe("");
        });
    });

    describe("spindle", () => {

        it("should spin a single layer group without the spindle", () => {
            // ARRANGE
            const props = {};

            // ACT
            const { container } = render(<CDDisc {...props} />);

            // ASSERT
            expect(spinningLayers(container)).toHaveLength(1);
        });

        // prato e cubo do leitor giram junto com o disco
        it("should add the turntable and the hub, both spinning, with the spindle", () => {
            // ARRANGE
            const spindle = true;

            // ACT
            const { container } = render(<CDDisc spindle={spindle} />);

            // ASSERT
            expect(spinningLayers(container)).toHaveLength(3);
        });
    });

    describe("ids", () => {

        it("should not repeat SVG ids when two discs are on the page", () => {
            // ARRANGE
            const discs = (
                <div>
                    <CDDisc spindle />
                    <CDDisc spindle />
                </div>
            );

            // ACT
            const { container } = render(discs);

            // ASSERT
            const ids = Array.from(container.querySelectorAll("[id]"), (element) => element.id);
            expect(ids.length).toBeGreaterThan(0);
            expect(new Set(ids).size).toBe(ids.length);
        });
    });

    describe("reduced motion", () => {

        // decisão "prefers-reduced-motion: reduce?" → sim: o disco fica parado mesmo com spinning
        it("should keep the disc paused when the user prefers reduced motion", () => {
            // ARRANGE
            mockReducedMotion(true);

            // ACT
            const { container } = render(<CDDisc spinning spindle />);

            // ASSERT
            const layers = spinningLayers(container);
            expect(layers).toHaveLength(3);
            layers.forEach((layer) => expect(layer.style.animationPlayState).toBe("paused"));
        });
    });
});
