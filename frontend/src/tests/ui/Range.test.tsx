// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { fireEvent, render, screen } from "@testing-library/react";
import { Range } from "../../shared/ui/Range";

const LABEL = "Desfoque do vidro";

describe("Range", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("Range", () => {

        it("should render a slider named by label with min, max, step and value", () => {
            // ARRANGE
            const onChange = jest.fn();

            // ACT
            render(<Range label={LABEL} value={18} min={0} max={40} step={1} valueText="18px" onChange={onChange} />);

            // ASSERT
            const slider = screen.getByRole("slider", { name: LABEL });
            expect(slider).toHaveAttribute("type", "range");
            expect(slider).toHaveAttribute("min", "0");
            expect(slider).toHaveAttribute("max", "40");
            expect(slider).toHaveAttribute("step", "1");
            expect(slider).toHaveValue("18");
            expect(slider).toHaveClass("range-input");
        });

        it("should show valueText in the label and announce it with aria-valuetext", () => {
            // ARRANGE
            const onChange = jest.fn();

            // ACT
            render(<Range label="Escurecer fundo" value={35} min={0} max={80} step={5} valueText="35%" onChange={onChange} />);

            // ASSERT
            const slider = screen.getByRole("slider", { name: "Escurecer fundo" });
            expect(slider).toHaveAttribute("aria-valuetext", "35%");
            expect(screen.getByText("35%").closest("label")).toHaveClass("range-label");
        });

        it("should call onChange with the numeric value", () => {
            // ARRANGE
            const onChange = jest.fn();
            render(<Range label={LABEL} value={18} min={0} max={40} step={1} valueText="18px" onChange={onChange} />);

            // ACT
            fireEvent.change(screen.getByRole("slider", { name: LABEL }), { target: { value: "30" } });

            // ASSERT
            expect(onChange).toHaveBeenCalledTimes(1);
            expect(onChange).toHaveBeenCalledWith(30);
        });

        it("should keep a given id", () => {
            // ARRANGE
            const id = "wallpaper-blur";

            // ACT
            render(<Range id={id} label={LABEL} value={18} min={0} max={40} valueText="18px" onChange={jest.fn()} />);

            // ASSERT
            expect(screen.getByRole("slider", { name: LABEL })).toHaveAttribute("id", "wallpaper-blur");
        });
    });
});
