// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { render, screen, within } from "@testing-library/react";
import { EmptyState } from "../../shared/ui/EmptyState";
import { TERMINAL_BAR } from "../helpers/routes";

const ICON = <svg aria-hidden="true" data-testid="icon" />;

describe("EmptyState", () => {

    describe("EmptyState", () => {

        it("should render a terminal panel with role status, the icon and the title", () => {
            // ARRANGE
            const title = "Nada encontrado";

            // ACT
            render(<EmptyState title={title} icon={ICON} />);

            // ASSERT
            const status = screen.getByRole("status");
            expect(status).toHaveClass("terminal", "empty-state");
            expect(within(status).getByText("Nada encontrado")).toHaveClass("empty-state-title");
            expect(status).toContainElement(screen.getByTestId("icon"));
        });

        it("should not use a heading for the title", () => {
            // ARRANGE
            const title = "Nada encontrado";

            // ACT
            render(<EmptyState title={title} />);

            // ASSERT
            expect(screen.queryByRole("heading")).not.toBeInTheDocument();
        });

        it("should show only the terminal bar without a section", () => {
            // ARRANGE
            const title = "Nada encontrado";

            // ACT
            render(<EmptyState title={title} />);

            // ASSERT
            expect(screen.getByRole("status").querySelector(".terminal-bar")?.textContent).toBe(TERMINAL_BAR);
        });

        it("should add the section to the terminal bar", () => {
            // ARRANGE
            const section = "sua estante está vazia";

            // ACT
            render(<EmptyState title="Nenhuma música ainda" section={section} />);

            // ASSERT
            expect(screen.getByRole("status").querySelector(".terminal-bar")?.textContent).toBe(`${TERMINAL_BAR} | sua estante está vazia`);
        });

        it("should render the children", () => {
            // ARRANGE
            const children = <p>Confira a grafia ou tente outro filtro.</p>;

            // ACT
            render(<EmptyState title="Nada encontrado">{children}</EmptyState>);

            // ASSERT
            expect(within(screen.getByRole("status")).getByText("Confira a grafia ou tente outro filtro.")).toBeInTheDocument();
        });
    });
});
