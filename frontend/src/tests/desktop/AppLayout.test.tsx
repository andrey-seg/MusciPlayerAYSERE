// diagrama: docs/diagramas/fluxo/bundles.md
import { screen, within } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { AppLayout } from "../../app/desktop/layout/AppLayout";
import { renderInBundle } from "../helpers/renderInBundle";
import { LAYOUT_CHROME } from "../helpers/routes";

// o AppLayout como rota de layout, com uma página qualquer no Outlet
function renderLayout(route: string){
    return renderInBundle(
        <Routes>
            <Route element={<AppLayout />}>
                <Route path="*" element={<p>conteúdo da página</p>} />
            </Route>
        </Routes>,
        "desktop",
        route
    );
}

describe("AppLayout (desktop)", () => {

    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    describe("AppLayout", () => {

        // tabela do getLayoutChrome: o que o layout desenha em volta da página
        it.each(LAYOUT_CHROME)("should render backdrop $backdrop and header $header on $pathname", ({ pathname, backdrop, header }) => {
            // ARRANGE
            const route = pathname;

            // ACT
            renderLayout(route);

            // ASSERT
            expect(document.querySelector(".wallpaper-backdrop") !== null).toBe(backdrop);
            expect(screen.queryByRole("banner") !== null).toBe(header);
        });

        it("should render the page inside main", () => {
            // ARRANGE
            const route = "/busca";

            // ACT
            renderLayout(route);

            // ASSERT
            const main = screen.getByRole("main");
            expect(main).toHaveClass("page-main");
            expect(within(main).getByText("conteúdo da página")).toBeInTheDocument();
        });

        // o usuário entra no cabeçalho na Parte 04 (useAuth)
        it("should render the header without a user", () => {
            // ARRANGE
            const route = "/busca";

            // ACT
            renderLayout(route);

            // ASSERT
            expect(within(screen.getByRole("banner")).getByRole("navigation", { name: "Principal" })).toBeInTheDocument();
            expect(screen.queryByRole("link", { name: "Perfil e configurações" })).not.toBeInTheDocument();
        });
    });
});
