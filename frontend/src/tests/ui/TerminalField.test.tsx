// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TerminalField } from "../../shared/ui/TerminalField";

describe("TerminalField", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("TerminalField", () => {

        it("should render an input labelled by label with the field classes", () => {
            // ARRANGE
            const label = "email";

            // ACT
            render(<TerminalField label={label} />);

            // ASSERT
            const input = screen.getByRole("textbox", { name: "email" });
            expect(input).toHaveClass("field-input");
            expect(input.closest(".field")).not.toBeNull();
            expect(screen.getByText("email").closest("label")).toHaveClass("field-label");
        });

        it("should use the stacked layout by default", () => {
            // ARRANGE
            const label = "Título";

            // ACT
            render(<TerminalField label={label} />);

            // ASSERT
            expect(screen.getByRole("textbox", { name: "Título" }).closest(".field")).toHaveClass("field-stacked");
        });

        // telas 01 a 03: "> email:" na mesma linha, com o nome acessível só "email"
        it("should use the prompt layout and keep the label as the accessible name", () => {
            // ARRANGE
            const layout = "prompt";

            // ACT
            render(<TerminalField label="email" layout={layout} />);

            // ASSERT
            const input = screen.getByRole("textbox", { name: "email" });
            expect(input.closest(".field")).toHaveClass("field-prompt");
            expect(input.closest(".field")?.textContent).toContain("> email:");
        });

        it("should mark the field as invalid", () => {
            // ARRANGE
            const invalid = true;

            // ACT
            render(<TerminalField label="senha" type="password" invalid={invalid} />);

            // ASSERT
            const input = screen.getByLabelText("senha");
            expect(input).toHaveAttribute("aria-invalid", "true");
            expect(input).toHaveClass("field-invalid");
        });

        it("should not set aria-invalid when the field is valid", () => {
            // ARRANGE
            const label = "email";

            // ACT
            render(<TerminalField label={label} />);

            // ASSERT
            const input = screen.getByRole("textbox", { name: "email" });
            expect(input).not.toHaveAttribute("aria-invalid");
            expect(input).not.toHaveClass("field-invalid");
        });

        it("should render trailing right after the input", () => {
            // ARRANGE
            const trailing = <button type="button">Mostrar senha</button>;

            // ACT
            render(<TerminalField label="senha" type="password" trailing={trailing} />);

            // ASSERT
            expect(screen.getByLabelText("senha").nextElementSibling).toBe(screen.getByRole("button", { name: "Mostrar senha" }));
        });

        it("should keep a given id and link the label to it", () => {
            // ARRANGE
            const id = "login-email";

            // ACT
            render(<TerminalField label="email" id={id} />);

            // ASSERT
            expect(screen.getByRole("textbox", { name: "email" })).toHaveAttribute("id", "login-email");
        });

        it("should give different ids to two fields", () => {
            // ARRANGE
            const fields = (
                <form>
                    <TerminalField label="Título" />
                    <TerminalField label="Artista" />
                </form>
            );

            // ACT
            render(fields);

            // ASSERT
            const title = screen.getByRole("textbox", { name: "Título" });
            const artist = screen.getByRole("textbox", { name: "Artista" });
            expect(title.id).not.toBe("");
            expect(title.id).not.toBe(artist.id);
        });

        it("should pass the input attributes and events", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const onChange = jest.fn();
            render(<TerminalField label="email" type="email" autoComplete="email" onChange={onChange} />);
            const input = screen.getByRole("textbox", { name: "email" });

            // ACT
            await user.type(input, "voce@email.com");

            // ASSERT
            expect(input).toHaveAttribute("type", "email");
            expect(input).toHaveAttribute("autocomplete", "email");
            expect(input).toHaveValue("voce@email.com");
            expect(onChange).toHaveBeenCalled();
        });
    });
});
