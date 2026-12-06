// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { render, screen, within } from "@testing-library/react";
import { Alert } from "../../shared/ui/Alert";

describe("Alert", () => {

    describe("Alert", () => {

        it("should render an alert with the title in alert-title", () => {
            // ARRANGE
            const title = "Drive desconectado";

            // ACT
            render(<Alert title={title} />);

            // ASSERT
            const alert = screen.getByRole("alert");
            expect(alert).toHaveClass("alert");
            expect(within(alert).getByText("Drive desconectado")).toHaveClass("alert-title");
        });

        it("should show the alert icon hidden from assistive technology", () => {
            // ARRANGE
            const title = "Drive desconectado";

            // ACT
            render(<Alert title={title} />);

            // ASSERT
            const icon = screen.getByRole("alert").querySelector("svg");
            expect(icon).not.toBeNull();
            expect(icon).toHaveAttribute("aria-hidden", "true");
        });

        it("should render the children after the title", () => {
            // ARRANGE
            const children = <p>Conecte de novo em <a href="/perfil">Perfil</a>.</p>;

            // ACT
            render(<Alert title="Drive desconectado">{children}</Alert>);

            // ASSERT
            const alert = screen.getByRole("alert");
            expect(within(alert).getByRole("link", { name: "Perfil" })).toHaveAttribute("href", "/perfil");
            expect(alert.textContent?.indexOf("Drive desconectado")).toBeLessThan(alert.textContent?.indexOf("Conecte de novo") ?? -1);
        });
    });
});
