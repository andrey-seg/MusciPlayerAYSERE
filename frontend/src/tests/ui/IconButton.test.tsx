// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IconButton } from "../../shared/ui/IconButton";

const ICON = <svg aria-hidden="true" data-testid="icon" />;

describe("IconButton", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("IconButton", () => {

        it("should be a button named by label with the icon inside", () => {
            // ARRANGE
            const label = "Fechar";

            // ACT
            render(<IconButton label={label} icon={ICON} />);

            // ASSERT
            const button = screen.getByRole("button", { name: "Fechar" });
            expect(button).toHaveAttribute("type", "button");
            expect(button).toHaveClass("icon-btn");
            expect(button).toContainElement(screen.getByTestId("icon"));
        });

        it("should not set aria-pressed when pressed is not given", () => {
            // ARRANGE
            const label = "Trocar wallpaper";

            // ACT
            render(<IconButton label={label} icon={ICON} />);

            // ASSERT
            expect(screen.getByRole("button", { name: "Trocar wallpaper" })).not.toHaveAttribute("aria-pressed");
        });

        it.each([true, false])("should set aria-pressed to %s", (pressed) => {
            // ARRANGE
            const label = "Aleatório";

            // ACT
            render(<IconButton label={label} icon={ICON} pressed={pressed} />);

            // ASSERT
            expect(screen.getByRole("button", { name: "Aleatório" })).toHaveAttribute("aria-pressed", String(pressed));
        });

        it("should call onClick when clicked", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const onClick = jest.fn();
            render(<IconButton label="Fechar" icon={ICON} onClick={onClick} />);

            // ACT
            await user.click(screen.getByRole("button", { name: "Fechar" }));

            // ASSERT
            expect(onClick).toHaveBeenCalledTimes(1);
        });

        it("should pass the other button attributes", () => {
            // ARRANGE
            const expanded = true;

            // ACT
            render(<IconButton label="Trocar wallpaper" icon={ICON} aria-expanded={expanded} disabled />);

            // ASSERT
            const button = screen.getByRole("button", { name: "Trocar wallpaper" });
            expect(button).toHaveAttribute("aria-expanded", "true");
            expect(button).toBeDisabled();
        });
    });
});
