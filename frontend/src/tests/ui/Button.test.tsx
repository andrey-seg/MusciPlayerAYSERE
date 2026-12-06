// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../../shared/ui/Button";

const OTHER_VARIANTS: Array<"secondary" | "danger"> = ["secondary", "danger"];

describe("Button", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("Button", () => {

        it("should render a primary button of type button by default", () => {
            // ARRANGE
            const label = "Entrar";

            // ACT
            render(<Button>{label}</Button>);

            // ASSERT
            const button = screen.getByRole("button", { name: "Entrar" });
            expect(button).toHaveAttribute("type", "button");
            expect(button).toHaveClass("btn", "btn-primary");
        });

        it.each(OTHER_VARIANTS)("should apply the %s variant", (variant) => {
            // ARRANGE
            const label = "Cancelar";

            // ACT
            render(<Button variant={variant}>{label}</Button>);

            // ASSERT
            const button = screen.getByRole("button", { name: "Cancelar" });
            expect(button).toHaveClass("btn", `btn-${variant}`);
            expect(button).not.toHaveClass("btn-primary");
        });

        it("should keep a given type", () => {
            // ARRANGE
            const type = "submit";

            // ACT
            render(<Button type={type}>Entrar</Button>);

            // ASSERT
            expect(screen.getByRole("button", { name: "Entrar" })).toHaveAttribute("type", "submit");
        });

        it("should call onClick when clicked", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const onClick = jest.fn();
            render(<Button onClick={onClick}>Salvar</Button>);

            // ACT
            await user.click(screen.getByRole("button", { name: "Salvar" }));

            // ASSERT
            expect(onClick).toHaveBeenCalledTimes(1);
        });

        it("should be disabled with aria-busy while busy and ignore clicks", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const onClick = jest.fn();
            render(<Button busy onClick={onClick}>Salvar</Button>);
            const button = screen.getByRole("button", { name: "Salvar" });

            // ACT
            await user.click(button);

            // ASSERT
            expect(button).toBeDisabled();
            expect(button).toHaveAttribute("aria-busy", "true");
            expect(onClick).not.toHaveBeenCalled();
        });

        it("should not set aria-busy when it is not busy", () => {
            // ARRANGE
            const label = "Salvar";

            // ACT
            render(<Button>{label}</Button>);

            // ASSERT
            const button = screen.getByRole("button", { name: "Salvar" });
            expect(button).toBeEnabled();
            expect(button).not.toHaveAttribute("aria-busy");
        });

        it("should not call onClick when disabled", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const onClick = jest.fn();
            render(<Button disabled onClick={onClick}>Salvar</Button>);

            // ACT
            await user.click(screen.getByRole("button", { name: "Salvar" }));

            // ASSERT
            expect(onClick).not.toHaveBeenCalled();
        });
    });
});
