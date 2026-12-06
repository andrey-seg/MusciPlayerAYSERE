// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppHeader } from "../../app/desktop/layout/AppHeader";
import { renderInBundle } from "../helpers/renderInBundle";

interface TestUser{
    name: string;
    avatarUrl: string | null;
}

const USER: TestUser = { name: "Aysere Lima", avatarUrl: null };

function renderHeader(route: string, user: TestUser | null = null){
    return renderInBundle(<AppHeader user={user} />, "desktop", route);
}

function navigationLinks(): HTMLElement[]{
    return within(screen.getByRole("navigation", { name: "Principal" })).getAllByRole("link");
}

function currentLinks(): string[]{
    return navigationLinks().filter((link) => link.getAttribute("aria-current") === "page").map((link) => link.textContent ?? "");
}

describe("AppHeader (desktop)", () => {

    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    describe("logo", () => {

        it("should link the logo to / with the name aysere.player, início", () => {
            // ARRANGE
            const route = "/busca";

            // ACT
            renderHeader(route);

            // ASSERT
            expect(screen.getByRole("link", { name: "aysere.player, início" })).toHaveAttribute("href", "/");
        });

        it("should show the three squares of the logo hidden from assistive technology", () => {
            // ARRANGE
            const route = "/busca";

            // ACT
            renderHeader(route);

            // ASSERT
            const squares = screen.getByRole("link", { name: "aysere.player, início" }).querySelector("[aria-hidden=\"true\"]");
            expect(squares?.children).toHaveLength(3);
        });
    });

    describe("navigation", () => {

        it("should render the Principal navigation with Início, Buscar, Playlists and Álbuns", () => {
            // ARRANGE
            const route = "/";

            // ACT
            renderHeader(route);

            // ASSERT
            const links = navigationLinks();
            expect(links.map((link) => link.textContent)).toEqual(["Início", "Buscar", "Playlists", "Álbuns"]);
            expect(links.map((link) => link.getAttribute("href"))).toEqual(["/", "/busca", "/playlists", "/busca?filtro=albuns"]);
        });

        // aria-current="page": Buscar sem o filtro de álbuns; Álbuns no álbum e na busca filtrada (D11)
        it.each([
            { route: "/", current: "Início" },
            { route: "/busca", current: "Buscar" },
            { route: "/busca?q=lume", current: "Buscar" },
            { route: "/playlists", current: "Playlists" },
            { route: "/busca?filtro=albuns", current: "Álbuns" },
            { route: "/album/abc123", current: "Álbuns" },
        ])("should mark only $current as the current page on $route", ({ route, current }) => {
            // ARRANGE
            const expected = [current];

            // ACT
            renderHeader(route);

            // ASSERT
            expect(currentLinks()).toEqual(expected);
        });

        it.each(["/adicionar", "/perfil"])("should not mark any link of the navigation on %s", (route) => {
            // ARRANGE
            const expected: string[] = [];

            // ACT
            renderHeader(route);

            // ASSERT
            expect(currentLinks()).toEqual(expected);
        });
    });

    describe("Adicionar", () => {

        it("should link Adicionar to /adicionar with the plus icon hidden from assistive technology", () => {
            // ARRANGE
            const route = "/busca";

            // ACT
            renderHeader(route);

            // ASSERT
            const link = screen.getByRole("link", { name: "Adicionar" });
            expect(link).toHaveAttribute("href", "/adicionar");
            expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
        });
    });

    describe("wallpaper", () => {

        it("should show the closed wallpaper button on /", () => {
            // ARRANGE
            const route = "/";

            // ACT
            renderHeader(route);

            // ASSERT
            expect(screen.getByRole("button", { name: "Trocar wallpaper" })).toHaveAttribute("aria-expanded", "false");
            expect(screen.queryByRole("dialog", { name: "Wallpaper" })).not.toBeInTheDocument();
        });

        it.each(["/busca", "/playlists", "/album/abc123", "/adicionar", "/perfil"])("should not show the wallpaper button on %s", (route) => {
            // ARRANGE
            const name = "Trocar wallpaper";

            // ACT
            renderHeader(route);

            // ASSERT
            expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
        });

        it("should open the wallpaper panel and set aria-expanded", async () => {
            // ARRANGE
            const user = userEvent.setup();
            renderHeader("/");
            const button = screen.getByRole("button", { name: "Trocar wallpaper" });

            // ACT
            await user.click(button);

            // ASSERT
            expect(screen.getByRole("dialog", { name: "Wallpaper" })).toBeInTheDocument();
            expect(button).toHaveAttribute("aria-expanded", "true");
        });

        it("should close the panel when the wallpaper button is clicked again", async () => {
            // ARRANGE
            const user = userEvent.setup();
            renderHeader("/");
            const button = screen.getByRole("button", { name: "Trocar wallpaper" });
            await user.click(button);

            // ACT
            await user.click(button);

            // ASSERT
            expect(screen.queryByRole("dialog", { name: "Wallpaper" })).not.toBeInTheDocument();
            expect(button).toHaveAttribute("aria-expanded", "false");
        });

        it("should close the panel with the Fechar button", async () => {
            // ARRANGE
            const user = userEvent.setup();
            renderHeader("/");
            await user.click(screen.getByRole("button", { name: "Trocar wallpaper" }));

            // ACT
            await user.click(within(screen.getByRole("dialog", { name: "Wallpaper" })).getByRole("button", { name: "Fechar" }));

            // ASSERT
            expect(screen.queryByRole("dialog", { name: "Wallpaper" })).not.toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Trocar wallpaper" })).toHaveAttribute("aria-expanded", "false");
        });

        it("should close the panel with Escape and give the focus back to the wallpaper button", async () => {
            // ARRANGE
            const user = userEvent.setup();
            renderHeader("/");
            const button = screen.getByRole("button", { name: "Trocar wallpaper" });
            await user.click(button);
            await user.click(within(screen.getByRole("dialog", { name: "Wallpaper" })).getByRole("button", { name: "Neve" }));

            // ACT
            await user.keyboard("{Escape}");

            // ASSERT
            expect(screen.queryByRole("dialog", { name: "Wallpaper" })).not.toBeInTheDocument();
            expect(button).toHaveFocus();
        });

        it("should close the panel on a pointerdown outside the header", async () => {
            // ARRANGE
            const user = userEvent.setup();
            renderHeader("/");
            await user.click(screen.getByRole("button", { name: "Trocar wallpaper" }));

            // ACT
            fireEvent.pointerDown(document.body);

            // ASSERT
            expect(screen.queryByRole("dialog", { name: "Wallpaper" })).not.toBeInTheDocument();
        });

        it("should keep the panel open on a pointerdown inside it", async () => {
            // ARRANGE
            const user = userEvent.setup();
            renderHeader("/");
            await user.click(screen.getByRole("button", { name: "Trocar wallpaper" }));

            // ACT
            fireEvent.pointerDown(screen.getByRole("dialog", { name: "Wallpaper" }));

            // ASSERT
            expect(screen.getByRole("dialog", { name: "Wallpaper" })).toBeInTheDocument();
        });
    });

    describe("user", () => {

        // até a Parte 04 o AppLayout passa user={null}
        it("should not show the profile link without a user", () => {
            // ARRANGE
            const user = null;

            // ACT
            renderHeader("/busca", user);

            // ASSERT
            expect(screen.queryByRole("link", { name: "Perfil e configurações" })).not.toBeInTheDocument();
        });

        it("should link to /perfil with the initials and the name of the user", () => {
            // ARRANGE
            const user = USER;

            // ACT
            renderHeader("/busca", user);

            // ASSERT
            const link = screen.getByRole("link", { name: "Perfil e configurações" });
            expect(link).toHaveAttribute("href", "/perfil");
            expect(within(link).getByText("AL")).toHaveAttribute("aria-hidden", "true");
            expect(within(link).getByText("Aysere Lima")).toBeInTheDocument();
        });

        it("should show the photo with an empty alt instead of the initials", () => {
            // ARRANGE
            const user = { name: "Aysere Lima", avatarUrl: "/api/me/avatar?v=1" };

            // ACT
            renderHeader("/busca", user);

            // ASSERT
            const link = screen.getByRole("link", { name: "Perfil e configurações" });
            const photo = link.querySelector("img");
            expect(photo).toHaveAttribute("src", "/api/me/avatar?v=1");
            expect(photo).toHaveAttribute("alt", "");
            expect(within(link).queryByText("AL")).not.toBeInTheDocument();
        });
    });
});
