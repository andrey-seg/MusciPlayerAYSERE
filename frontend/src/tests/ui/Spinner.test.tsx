// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { render, screen } from "@testing-library/react";
import { Spinner } from "../../shared/ui/Spinner";

describe("Spinner", () => {

    describe("Spinner", () => {

        it("should render a status with > carregando and the cursor hidden from assistive technology", () => {
            // ARRANGE
            const props = {};

            // ACT
            render(<Spinner {...props} />);

            // ASSERT
            const status = screen.getByRole("status");
            expect(status.tagName).toBe("P");
            expect(status).toHaveClass("spinner");
            expect(status).toHaveTextContent(/^> carregando$/);
            expect(status.querySelector(".terminal-cursor")).toHaveAttribute("aria-hidden", "true");
        });

        it("should use the given label", () => {
            // ARRANGE
            const label = "enviando";

            // ACT
            render(<Spinner label={label} />);

            // ASSERT
            expect(screen.getByRole("status")).toHaveTextContent(/^> enviando$/);
        });
    });
});
