// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Switch } from "../../shared/ui/Switch";

const LABEL = "Tocar a próxima automaticamente";

describe("Switch", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("Switch", () => {

        it.each([true, false])("should render a switch named by label with aria-checked %s", (checked) => {
            // ARRANGE
            const onChange = jest.fn();

            // ACT
            render(<Switch label={LABEL} checked={checked} onChange={onChange} />);

            // ASSERT
            expect(screen.getByRole("switch", { name: LABEL })).toHaveAttribute("aria-checked", String(checked));
        });

        it("should be a button of type button with the switch classes", () => {
            // ARRANGE
            const onChange = jest.fn();

            // ACT
            render(<Switch label={LABEL} checked={false} onChange={onChange} />);

            // ASSERT
            const control = screen.getByRole("switch", { name: LABEL });
            expect(control.tagName).toBe("BUTTON");
            expect(control).toHaveAttribute("type", "button");
            expect(control).toHaveClass("switch");
            expect(control.querySelector(".switch-knob")).not.toBeNull();
        });

        it.each([
            { checked: false, expected: true },
            { checked: true, expected: false },
        ])("should call onChange($expected) when clicked while checked is $checked", async ({ checked, expected }) => {
            // ARRANGE
            const user = userEvent.setup();
            const onChange = jest.fn();
            render(<Switch label={LABEL} checked={checked} onChange={onChange} />);

            // ACT
            await user.click(screen.getByRole("switch", { name: LABEL }));

            // ASSERT
            expect(onChange).toHaveBeenCalledTimes(1);
            expect(onChange).toHaveBeenCalledWith(expected);
        });

        it("should not call onChange when disabled", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const onChange = jest.fn();
            render(<Switch label={LABEL} checked={false} onChange={onChange} disabled />);

            // ACT
            await user.click(screen.getByRole("switch", { name: LABEL }));

            // ASSERT
            expect(screen.getByRole("switch", { name: LABEL })).toBeDisabled();
            expect(onChange).not.toHaveBeenCalled();
        });
    });
});
