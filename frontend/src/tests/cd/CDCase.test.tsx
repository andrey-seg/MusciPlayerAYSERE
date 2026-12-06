// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CDCase } from "../../shared/cd/CDCase";
import { mockReducedMotion } from "../helpers/matchMedia";

const TITLE = "Órbita Baixa";
const ARTIST = "Lume";
const CASE_NAME = "Órbita Baixa — Lume";

// classes do disco no CDCase do cliente e do protótipo (open)
const DISC_SLIDE = "[transform:translateX(42%)_rotate(70deg)]";
const DISC_SLIDE_ON_HOVER = `group-hover:${DISC_SLIDE}`;

// o jsdom guarda cores do background em rgb()
const DEFAULT_COLOR = "rgb(227, 38, 43)";
const CUSTOM_COLOR = "rgb(18, 52, 86)";

function discWrapper(container: HTMLElement): HTMLElement{

    const wrapper = container.querySelector<HTMLElement>(`[class~="${DISC_SLIDE_ON_HOVER}"]`);

    if(!wrapper){
        throw new Error("CDCase did not render the disc wrapper");
    }

    return wrapper;
}

function stickerOf(container: HTMLElement): HTMLElement{

    const sticker = container.querySelector<HTMLElement>(".cd-sticker");

    if(!sticker){
        throw new Error("CDCase did not render the sticker");
    }

    return sticker;
}

function countBackground(container: HTMLElement, color: string): number{
    return Array.from(container.querySelectorAll<HTMLElement>("div")).filter((element) => element.style.backgroundColor === color).length;
}

function spinningLayers(container: HTMLElement): HTMLElement[]{
    return Array.from(container.querySelectorAll<HTMLElement>(".animate-spin"));
}

describe("CDCase", () => {

    beforeEach(() => {
        jest.clearAllMocks();
        mockReducedMotion(false);
    });

    describe("button", () => {

        it("should render a button named title — artist, not pressed by default", () => {
            // ARRANGE
            const props = { title: TITLE, artist: ARTIST };

            // ACT
            render(<CDCase {...props} />);

            // ASSERT
            const button = screen.getByRole("button", { name: CASE_NAME });
            expect(button).toHaveAttribute("type", "button");
            expect(button).toHaveAttribute("aria-pressed", "false");
        });

        it("should be pressed when selected", () => {
            // ARRANGE
            const selected = true;

            // ACT
            render(<CDCase title={TITLE} artist={ARTIST} selected={selected} />);

            // ASSERT
            expect(screen.getByRole("button", { name: CASE_NAME })).toHaveAttribute("aria-pressed", "true");
        });

        it("should call onClick when clicked", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const onClick = jest.fn();
            render(<CDCase title={TITLE} artist={ARTIST} onClick={onClick} />);

            // ACT
            await user.click(screen.getByRole("button", { name: CASE_NAME }));

            // ASSERT
            expect(onClick).toHaveBeenCalledTimes(1);
        });

        it("should add className to the root button", () => {
            // ARRANGE
            const className = "w-48";

            // ACT
            render(<CDCase title={TITLE} artist={ARTIST} className={className} />);

            // ASSERT
            expect(screen.getByRole("button", { name: CASE_NAME })).toHaveClass("w-48", "group");
        });
    });

    describe("color and selection", () => {

        it("should paint the spine insert with #e3262b by default", () => {
            // ARRANGE
            const sticker = false;

            // ACT
            const { container } = render(<CDCase title={TITLE} artist={ARTIST} sticker={sticker} />);

            // ASSERT
            expect(countBackground(container, DEFAULT_COLOR)).toBe(1);
        });

        it("should add the selection bar in the case color when selected", () => {
            // ARRANGE
            const props = { title: TITLE, artist: ARTIST, color: CUSTOM_COLOR, sticker: false };

            // ACT
            const { container } = render(<CDCase {...props} selected />);

            // ASSERT
            expect(countBackground(container, CUSTOM_COLOR)).toBe(2);
        });

        it("should not render the selection bar when not selected", () => {
            // ARRANGE
            const props = { title: TITLE, artist: ARTIST, color: CUSTOM_COLOR, sticker: false };

            // ACT
            const { container } = render(<CDCase {...props} />);

            // ASSERT
            expect(countBackground(container, CUSTOM_COLOR)).toBe(1);
        });
    });

    describe("disc", () => {

        it("should keep the disc paused when not playing", () => {
            // ARRANGE
            const playing = false;

            // ACT
            const { container } = render(<CDCase title={TITLE} artist={ARTIST} playing={playing} />);

            // ASSERT
            const layers = spinningLayers(container);
            expect(layers.length).toBeGreaterThan(0);
            layers.forEach((layer) => expect(layer.style.animationPlayState).toBe("paused"));
        });

        it("should spin the disc at 4 seconds per turn when playing", () => {
            // ARRANGE
            const playing = true;

            // ACT
            const { container } = render(<CDCase title={TITLE} artist={ARTIST} playing={playing} />);

            // ASSERT
            const layers = spinningLayers(container);
            expect(layers.length).toBeGreaterThan(0);
            layers.forEach((layer) => {
                expect(layer.style.animationPlayState).toBe("running");
                expect(layer.style.animationDuration).toBe("4s");
            });
        });

        it("should pass serial to the disc", () => {
            // ARRANGE
            const serial = "AYS 0001 TEST";

            // ACT
            render(<CDCase title={TITLE} artist={ARTIST} serial={serial} />);

            // ASSERT
            expect(screen.getByText(serial)).toBeInTheDocument();
        });
    });

    describe("sticker", () => {

        it("should show the sticker by default, hidden from assistive technology, with Faixa 01 · Lado A and the year 2026", () => {
            // ARRANGE
            const props = { title: TITLE, artist: ARTIST };

            // ACT
            const { container } = render(<CDCase {...props} />);

            // ASSERT
            const sticker = stickerOf(container);
            expect(sticker).toHaveAttribute("aria-hidden", "true");
            expect(within(sticker).getByText("Faixa 01 · Lado A")).toBeInTheDocument();
            // o ano aparece duas vezes: no campo "Ano" e no código TRK
            expect(within(sticker).getByText("TRK 0001-2026")).toBeInTheDocument();
            expect(within(sticker).getAllByText(/2026/)).toHaveLength(2);
            expect(within(sticker).getByText(ARTIST)).toBeInTheDocument();
            expect(within(sticker).getByText(TITLE)).toBeInTheDocument();
            expect(within(sticker).queryByText(/^\d+:\d{2}$/)).not.toBeInTheDocument();
        });

        it("should show the track number with two digits, the year and the duration", () => {
            // ARRANGE
            const props = { title: TITLE, artist: ARTIST, trackNumber: 7, year: 1999, duration: "3:42" };

            // ACT
            const { container } = render(<CDCase {...props} />);

            // ASSERT
            const sticker = stickerOf(container);
            expect(within(sticker).getByText("Faixa 07 · Lado A")).toBeInTheDocument();
            expect(within(sticker).getByText("TRK 0007-1999")).toBeInTheDocument();
            expect(within(sticker).getAllByText(/1999/)).toHaveLength(2);
            expect(within(sticker).queryAllByText(/2026/)).toHaveLength(0);
            expect(within(sticker).getByText("3:42")).toBeInTheDocument();
        });

        it("should not render the sticker when sticker is false", () => {
            // ARRANGE
            const sticker = false;

            // ACT
            const { container } = render(<CDCase title={TITLE} artist={ARTIST} sticker={sticker} />);

            // ASSERT
            expect(container.querySelector(".cd-sticker")).toBeNull();
            expect(screen.queryByText("Faixa 01 · Lado A")).not.toBeInTheDocument();
        });

        it("should place the sticker on the left by default", () => {
            // ARRANGE
            const props = { title: TITLE, artist: ARTIST };

            // ACT
            const { container } = render(<CDCase {...props} />);

            // ASSERT
            const sticker = stickerOf(container);
            expect(sticker.style.left).not.toBe("");
            expect(sticker.style.right).toBe("");
        });

        it("should place the sticker on the right with stickerSide right", () => {
            // ARRANGE
            const stickerSide = "right";

            // ACT
            const { container } = render(<CDCase title={TITLE} artist={ARTIST} stickerSide={stickerSide} />);

            // ASSERT
            const sticker = stickerOf(container);
            expect(sticker.style.right).toBe("3.5%");
            expect(sticker.style.left).toBe("");
        });
    });

    describe("open", () => {

        it("should slide the disc out and raise the case when open", () => {
            // ARRANGE
            const open = true;

            // ACT
            const { container } = render(<CDCase title={TITLE} artist={ARTIST} open={open} />);

            // ASSERT
            expect(discWrapper(container)).toHaveClass(DISC_SLIDE);
            expect(screen.getByRole("button", { name: CASE_NAME })).toHaveClass("z-20");
        });

        it("should slide the disc out only on hover when not open", () => {
            // ARRANGE
            const props = { title: TITLE, artist: ARTIST };

            // ACT
            const { container } = render(<CDCase {...props} />);

            // ASSERT
            expect(discWrapper(container)).not.toHaveClass(DISC_SLIDE);
            expect(screen.getByRole("button", { name: CASE_NAME })).not.toHaveClass("z-20");
            expect(screen.getByRole("button", { name: CASE_NAME })).toHaveClass("hover:z-20");
        });
    });

    describe("onHover", () => {

        it("should call onHover(true) on mouseenter and onHover(false) on mouseleave", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const onHover = jest.fn();
            render(<CDCase title={TITLE} artist={ARTIST} onHover={onHover} />);
            const button = screen.getByRole("button", { name: CASE_NAME });

            // ACT
            await user.hover(button);
            await user.unhover(button);

            // ASSERT
            expect(onHover.mock.calls).toEqual([[true], [false]]);
        });

        it("should call onHover(true) on focus and onHover(false) on blur", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const onHover = jest.fn();
            render(<CDCase title={TITLE} artist={ARTIST} onHover={onHover} />);

            // ACT
            await user.tab();
            await user.tab();

            // ASSERT
            expect(onHover.mock.calls).toEqual([[true], [false]]);
        });

        it("should call onHover only when the hover state changes", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const onHover = jest.fn();
            render(<CDCase title={TITLE} artist={ARTIST} onHover={onHover} />);
            const button = screen.getByRole("button", { name: CASE_NAME });

            // ACT
            await user.hover(button);
            act(() => {
                button.focus();
            });
            await user.unhover(button);
            act(() => {
                button.blur();
            });

            // ASSERT
            expect(onHover.mock.calls).toEqual([[true], [false]]);
        });
    });

    describe("reduced motion", () => {

        // decisão "prefers-reduced-motion: reduce?" → sim
        it("should keep the disc paused while playing when the user prefers reduced motion", () => {
            // ARRANGE
            mockReducedMotion(true);

            // ACT
            const { container } = render(<CDCase title={TITLE} artist={ARTIST} playing />);

            // ASSERT
            const layers = spinningLayers(container);
            expect(layers.length).toBeGreaterThan(0);
            layers.forEach((layer) => expect(layer.style.animationPlayState).toBe("paused"));
        });

        it("should turn off the disc slide for reduced motion with the motion-reduce classes", () => {
            // ARRANGE
            const props = { title: TITLE, artist: ARTIST };

            // ACT
            const { container } = render(<CDCase {...props} />);

            // ASSERT
            expect(discWrapper(container)).toHaveClass("motion-reduce:transition-none", "motion-reduce:group-hover:[transform:none]");
        });
    });
});
