// diagrama: docs/diagramas/fluxo/bundles.md
import { act, screen, within } from "@testing-library/react";
import { Root } from "react-dom/client";
import { DesktopRoutes, mount } from "../../app/desktop";
import { renderInBundle } from "../helpers/renderInBundle";
import { PLACEHOLDER_ROUTES, TERMINAL_BAR } from "../helpers/routes";

// apps montados pelo mount(root) em cada teste, desmontados no afterEach
const mountedApps: Root[] = [];

function mountAt(path: string): HTMLElement{

    window.history.pushState({}, "", path);
    const root = document.createElement("div");
    document.body.appendChild(root);

    act(() => {
        mountedApps.push(mount(root));
    });

    return root;
}

describe("desktop bundle", () => {

    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    afterEach(() => {
        mountedApps.splice(0).forEach((app) => act(() => app.unmount()));
        document.documentElement.removeAttribute("data-bundle");
        document.body.innerHTML = "";
        window.history.pushState({}, "", "/");
    });

    describe("DesktopRoutes", () => {

        // tabela "Rotas da Parte 02": a PlaceholderPage de cada rota
        it.each(PLACEHOLDER_ROUTES)("should show the placeholder of $route with the section $section and the command $command", ({ route, section, command }) => {
            // ARRANGE
            const heading = `$ aysere.player ${command}`;

            // ACT
            renderInBundle(<DesktopRoutes />, "desktop", route);

            // ASSERT
            const panel = screen.getByRole("region", { name: heading });
            expect(within(panel).getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
            expect(within(panel).getByText("> em construção")).toBeInTheDocument();
            expect(panel.querySelector(".terminal-bar")?.textContent).toBe(`${TERMINAL_BAR} | ${section}`);
            expect(panel.querySelector(".terminal-cursor")).toHaveAttribute("aria-hidden", "true");
        });

        it("should render the page inside the main element of the layout", () => {
            // ARRANGE
            const route = "/busca";

            // ACT
            renderInBundle(<DesktopRoutes />, "desktop", route);

            // ASSERT
            expect(within(screen.getByRole("main")).getByRole("heading", { level: 1, name: "$ aysere.player --busca" })).toBeInTheDocument();
        });

        // /__kit só existe com kitEnabled; sem ele cai em "*"
        it("should redirect /__kit to / when the kit is not enabled", () => {
            // ARRANGE
            const route = "/__kit";

            // ACT
            renderInBundle(<DesktopRoutes />, "desktop", route);

            // ASSERT
            expect(screen.getByRole("heading", { level: 1, name: "$ aysere.player --inicio" })).toBeInTheDocument();
            expect(screen.getByTestId("location").textContent).toBe("/");
        });

        it("should redirect an unknown route to /", () => {
            // ARRANGE
            const route = "/rota-que-nao-existe";

            // ACT
            renderInBundle(<DesktopRoutes />, "desktop", route);

            // ASSERT
            expect(screen.getByRole("heading", { level: 1, name: "$ aysere.player --inicio" })).toBeInTheDocument();
            expect(screen.getByTestId("location").textContent).toBe("/");
        });
    });

    describe("mount", () => {

        it("should mark html with data-bundle desktop", () => {
            // ARRANGE
            const path = "/";

            // ACT
            mountAt(path);

            // ASSERT
            expect(document.documentElement).toHaveAttribute("data-bundle", "desktop");
        });

        it("should render the page of the current URL with BrowserRouter", () => {
            // ARRANGE
            const path = "/playlists";

            // ACT
            const root = mountAt(path);

            // ASSERT
            expect(within(root).getByRole("heading", { level: 1, name: "$ aysere.player --playlists" })).toBeInTheDocument();
        });

        it("should provide the desktop appearance, with blur 18px and dim 0.35 on html", () => {
            // ARRANGE
            const path = "/";

            // ACT
            mountAt(path);

            // ASSERT
            expect(document.documentElement.style.getPropertyValue("--gblur")).toBe("18px");
            expect(document.documentElement.style.getPropertyValue("--gdim")).toBe("0.35");
        });

        it("should return the React root that unmounts the app", () => {
            // ARRANGE
            const root = mountAt("/");
            const app = mountedApps.splice(0)[0];

            // ACT
            act(() => app.unmount());

            // ASSERT
            expect(root).toBeEmptyDOMElement();
        });
    });
});
