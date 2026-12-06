// diagramas: docs/diagramas/fluxo/sistema-de-design.md e docs/diagramas/atividade/aparencia.md
import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WallpaperPanel } from "../../app/desktop/layout/WallpaperPanel";
import { renderInBundle } from "../helpers/renderInBundle";

// ordem de tokens.json
const WALLPAPER_NAMES = ["Cromado", "Floresta", "Neve", "Jardim", "Preto"];

function renderPanel(onClose: () => void = jest.fn()){
    return renderInBundle(<WallpaperPanel onClose={onClose} />, "desktop");
}

function dialog(): HTMLElement{
    return screen.getByRole("dialog", { name: "Wallpaper" });
}

function pressedWallpapers(): string[]{
    return WALLPAPER_NAMES.filter((name) => within(dialog()).getByRole("button", { name }).getAttribute("aria-pressed") === "true");
}

function cssVariable(name: string): string{
    return document.documentElement.style.getPropertyValue(name);
}

describe("WallpaperPanel (desktop)", () => {

    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
        jest.mocked(URL.createObjectURL).mockReturnValue("blob:aysere-1");
    });

    describe("dialog", () => {

        it("should render the Wallpaper dialog with its title", () => {
            // ARRANGE
            const onClose = jest.fn();

            // ACT
            renderPanel(onClose);

            // ASSERT
            expect(dialog()).toHaveClass("wallpaper-panel");
            expect(within(dialog()).getByText("Wallpaper")).toBeInTheDocument();
        });

        it("should call onClose with the Fechar button", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const onClose = jest.fn();
            renderPanel(onClose);

            // ACT
            await user.click(within(dialog()).getByRole("button", { name: "Fechar" }));

            // ASSERT
            expect(onClose).toHaveBeenCalledTimes(1);
        });
    });

    describe("wallpapers", () => {

        it("should list the five wallpapers in the order of tokens.json", () => {
            // ARRANGE
            renderPanel();

            // ACT
            const options = within(dialog()).getAllByRole("button").filter((button) => button.hasAttribute("aria-pressed"));

            // ASSERT
            expect(options).toEqual(WALLPAPER_NAMES.map((name) => within(dialog()).getByRole("button", { name })));
        });

        it("should press only the current wallpaper, cromado by default", () => {
            // ARRANGE
            const expected = ["Cromado"];

            // ACT
            renderPanel();

            // ASSERT
            expect(pressedWallpapers()).toEqual(expected);
        });

        it("should choose a wallpaper on click and save it", async () => {
            // ARRANGE
            const user = userEvent.setup();
            renderPanel();

            // ACT
            await user.click(within(dialog()).getByRole("button", { name: "Neve" }));

            // ASSERT
            expect(pressedWallpapers()).toEqual(["Neve"]);
            expect(localStorage.getItem("aysere.wallpaper")).toBe("neve");
        });
    });

    describe("upload", () => {

        it("should offer a file field for images only", () => {
            // ARRANGE
            const label = "Enviar imagem do computador";

            // ACT
            renderPanel();

            // ASSERT
            const field = within(dialog()).getByLabelText(label);
            expect(field).toHaveAttribute("type", "file");
            expect(field).toHaveAttribute("accept", "image/*");
        });

        // D15: a imagem vira URL temporária e nenhum dos 5 fica pressionado
        it("should use the uploaded image and press no wallpaper of the list", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const file = new File(["png"], "praia.png", { type: "image/png" });
            renderPanel();

            // ACT
            await user.upload(within(dialog()).getByLabelText("Enviar imagem do computador"), file);

            // ASSERT
            expect(URL.createObjectURL).toHaveBeenCalledWith(file);
            expect(pressedWallpapers()).toEqual([]);
            expect(localStorage.getItem("aysere.wallpaper")).toBeNull();
        });
    });

    describe("blur", () => {

        it("should show the blur slider from 0 to 40 with the desktop value 18px", () => {
            // ARRANGE
            const name = "Desfoque do vidro";

            // ACT
            renderPanel();

            // ASSERT
            const slider = within(dialog()).getByRole("slider", { name });
            expect(slider).toHaveAttribute("min", "0");
            expect(slider).toHaveAttribute("max", "40");
            expect(slider).toHaveAttribute("step", "1");
            expect(slider).toHaveValue("18");
            expect(slider).toHaveAttribute("aria-valuetext", "18px");
        });

        it("should change the blur of the glass", () => {
            // ARRANGE
            renderPanel();
            const slider = within(dialog()).getByRole("slider", { name: "Desfoque do vidro" });

            // ACT
            fireEvent.change(slider, { target: { value: "30" } });

            // ASSERT
            expect(cssVariable("--gblur")).toBe("30px");
            expect(slider).toHaveAttribute("aria-valuetext", "30px");
            expect(localStorage.getItem("aysere.blur")).toBe("30");
        });
    });

    describe("dim", () => {

        it("should show the dim slider from 0 to 80 in steps of 5 with the desktop value 35%", () => {
            // ARRANGE
            const name = "Escurecer fundo";

            // ACT
            renderPanel();

            // ASSERT
            const slider = within(dialog()).getByRole("slider", { name });
            expect(slider).toHaveAttribute("min", "0");
            expect(slider).toHaveAttribute("max", "80");
            expect(slider).toHaveAttribute("step", "5");
            expect(slider).toHaveValue("35");
            expect(slider).toHaveAttribute("aria-valuetext", "35%");
        });

        it("should change the dim of the background with the slider value divided by 100", () => {
            // ARRANGE
            renderPanel();
            const slider = within(dialog()).getByRole("slider", { name: "Escurecer fundo" });

            // ACT
            fireEvent.change(slider, { target: { value: "60" } });

            // ASSERT
            expect(cssVariable("--gdim")).toBe("0.6");
            expect(slider).toHaveAttribute("aria-valuetext", "60%");
            expect(localStorage.getItem("aysere.dim")).toBe("0.6");
        });
    });
});
