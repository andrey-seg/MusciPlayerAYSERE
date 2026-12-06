// diagramas: docs/diagramas/fluxo/sistema-de-design.md e docs/diagramas/fluxo/bundles.md
import { screen, within } from "@testing-library/react";
import { MobileRoutes } from "../../app/mobile";
import KitPage from "../../app/mobile/pages/KitPage";
import { ICONS } from "../../shared/icons";
import { renderInBundle } from "../helpers/renderInBundle";

// grupos da KitPage, na ordem do diagrama; no celular, Abas entra entre Cabeçalho e Wallpaper
const GROUPS = ["Terminal", "Campos", "Botões", "Controles", "Mensagens", "Ícones", "CDs", "Cabeçalho", "Abas", "Wallpaper"];

function groupOf(title: string): HTMLElement{

    const section = screen.getByRole("heading", { level: 2, name: title }).closest("section");

    if(!section){
        throw new Error(`Section of ${title} not found`);
    }

    return section;
}

describe("KitPage (mobile)", () => {

    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    describe("route", () => {

        // a página é carregada com lazy; o import acima só adianta a compilação do módulo
        it("should show the kit on /__kit when the kit is enabled", async () => {
            // ARRANGE
            const route = "/__kit";

            // ACT
            renderInBundle(<MobileRoutes kitEnabled />, "mobile", route);

            // ASSERT
            expect(await screen.findByRole("heading", { level: 1, name: "Kit do sistema de design" })).toBeInTheDocument();
            expect(screen.getByTestId("location").textContent).toBe("/__kit");
        });
    });

    describe("KitPage", () => {

        it("should show one h2 per group, in order, with Abas, and no other h2", () => {
            // ARRANGE
            const expected = GROUPS;

            // ACT
            renderInBundle(<KitPage />, "mobile", "/__kit");

            // ASSERT
            expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toEqual(expected);
        });

        it("should show the tab bar in the Abas group", () => {
            // ARRANGE
            const group = "Abas";

            // ACT
            renderInBundle(<KitPage />, "mobile", "/__kit");

            // ASSERT
            expect(within(groupOf(group)).getByRole("navigation", { name: "Navegação" })).toHaveClass("tabbar");
        });

        it("should show every icon of ICONS with its name", () => {
            // ARRANGE
            const names = ICONS.map((icon) => icon.name);

            // ACT
            renderInBundle(<KitPage />, "mobile", "/__kit");

            // ASSERT
            const icons = groupOf("Ícones");
            expect(names).toHaveLength(35);
            names.forEach((name) => expect(within(icons).getByText(name)).toBeInTheDocument());
            expect(icons.querySelectorAll("svg")).toHaveLength(names.length);
        });
    });
});
