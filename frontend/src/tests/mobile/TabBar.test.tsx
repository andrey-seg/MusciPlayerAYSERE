// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { render, screen, within } from "@testing-library/react";
import { TabBar } from "../../app/mobile/layout/TabBar";
import { HomeIcon, PlusIcon, QueueIcon, SearchIcon, UserIcon } from "../../shared/icons";
import { renderInBundle } from "../helpers/renderInBundle";

const TABS = [
    { name: "Início", href: "/", Icon: HomeIcon },
    { name: "Buscar", href: "/busca", Icon: SearchIcon },
    { name: "Adicionar", href: "/adicionar", Icon: PlusIcon },
    { name: "Playlists", href: "/playlists", Icon: QueueIcon },
    { name: "Perfil", href: "/perfil", Icon: UserIcon },
];

function tabLinks(): HTMLElement[]{
    return within(screen.getByRole("navigation", { name: "Navegação" })).getAllByRole("link");
}

function currentTabs(): string[]{
    return tabLinks().filter((link) => link.getAttribute("aria-current") === "page").map((link) => link.textContent ?? "");
}

function pathsOf(svg: Element | null): Array<string | null>{
    return svg ? Array.from(svg.querySelectorAll("path"), (path) => path.getAttribute("d")) : [];
}

describe("TabBar", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("TabBar", () => {

        it("should render the Navegação navigation with the five tabs in order", () => {
            // ARRANGE
            const route = "/";

            // ACT
            renderInBundle(<TabBar />, "mobile", route);

            // ASSERT
            expect(screen.getByRole("navigation", { name: "Navegação" })).toHaveClass("tabbar");
            expect(tabLinks().map((link) => link.textContent)).toEqual(TABS.map((tab) => tab.name));
            expect(tabLinks().map((link) => link.getAttribute("href"))).toEqual(TABS.map((tab) => tab.href));
        });

        it.each(TABS)("should show the icon of $name at 20 px, hidden from assistive technology", ({ name, Icon }) => {
            // ARRANGE
            const expectedPaths = pathsOf(render(<Icon />).container.querySelector("svg"));

            // ACT
            renderInBundle(<TabBar />, "mobile", "/");

            // ASSERT
            const svg = screen.getByRole("link", { name }).querySelector("svg");
            expect(svg).toHaveAttribute("width", "20");
            expect(svg).toHaveAttribute("aria-hidden", "true");
            expect(pathsOf(svg)).toEqual(expectedPaths);
        });

        it.each([
            ...TABS.map((tab) => ({ route: tab.href, current: tab.name })),
            { route: "/busca?filtro=albuns", current: "Buscar" },
        ])("should mark only $current as the current tab on $route", ({ route, current }) => {
            // ARRANGE
            const expected = [current];

            // ACT
            renderInBundle(<TabBar />, "mobile", route);

            // ASSERT
            expect(currentTabs()).toEqual(expected);
        });

        it.each(["/album/abc123", "/tocando"])("should not mark any tab on %s", (route) => {
            // ARRANGE
            const expected: string[] = [];

            // ACT
            renderInBundle(<TabBar />, "mobile", route);

            // ASSERT
            expect(currentTabs()).toEqual(expected);
        });
    });
});
