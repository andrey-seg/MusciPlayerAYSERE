// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppHeader } from "../../app/mobile/layout/AppHeader";
import { renderInBundle } from "../helpers/renderInBundle";

interface TestUser{
    name: string;
    avatarUrl: string | null;
}

const USER: TestUser = { name: "Aysere Lima", avatarUrl: null };

function renderHeader(route: string, user: TestUser | null = null){
    return renderInBundle(<AppHeader user={user} />, "mobile", route);
}

describe("AppHeader (mobile)", () => {

    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    describe("logo", () => {

        it("should link the logo to / with the name aysere.player, início and without the squares", () => {
            // ARRANGE
            const route = "/busca";

            // ACT
            renderHeader(route);

            // ASSERT
            const logo = screen.getByRole("link", { name: "aysere.player, início" });
            expect(logo).toHaveAttribute("href", "/");
            expect(logo.querySelector("[aria-hidden=\"true\"]")).toBeNull();
        });
    });

    describe("navigation", () => {

        // navegação e Adicionar ficam na TabBar
        it("should not render the Principal navigation nor the Adicionar link", () => {
            // ARRANGE
            const route = "/";

            // ACT
            renderHeader(route);

            // ASSERT
            expect(screen.queryByRole("navigation", { name: "Principal" })).not.toBeInTheDocument();
            expect(screen.queryByRole("link", { name: "Adicionar" })).not.toBeInTheDocument();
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

        it("should close the panel with the Fechar button", async () => {
            // ARRANGE
            const user = userEvent.setup();
            renderHeader("/");
            await user.click(screen.getByRole("button", { name: "Trocar wallpaper" }));

            // ACT
            await user.click(within(screen.getByRole("dialog", { name: "Wallpaper" })).getByRole("button", { name: "Fechar" }));

            // ASSERT
            expect(screen.queryByRole("dialog", { name: "Wallpaper" })).not.toBeInTheDocument();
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

        it("should not show the profile link without a user", () => {
            // ARRANGE
            const user = null;

            // ACT
            renderHeader("/busca", user);

            // ASSERT
            expect(screen.queryByRole("link", { name: "Perfil e configurações" })).not.toBeInTheDocument();
        });

        it("should link to /perfil with the initials and without the name", () => {
            // ARRANGE
            const user = USER;

            // ACT
            renderHeader("/busca", user);

            // ASSERT
            const link = screen.getByRole("link", { name: "Perfil e configurações" });
            expect(link).toHaveAttribute("href", "/perfil");
            expect(within(link).getByText("AL")).toHaveAttribute("aria-hidden", "true");
            expect(screen.queryByText("Aysere Lima")).not.toBeInTheDocument();
        });

        it("should show the photo with an empty alt instead of the initials", () => {
            // ARRANGE
            const user = { name: "Aysere Lima", avatarUrl: "/api/me/avatar?v=1" };

            // ACT
            renderHeader("/busca", user);

            // ASSERT
            const photo = screen.getByRole("link", { name: "Perfil e configurações" }).querySelector("img");
            expect(photo).toHaveAttribute("src", "/api/me/avatar?v=1");
            expect(photo).toHaveAttribute("alt", "");
        });
    });
});
