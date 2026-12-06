// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { render, screen } from "@testing-library/react";
import { TerminalPanel } from "../../shared/ui/TerminalPanel";
import { TERMINAL_BAR } from "../helpers/routes";

function panelOf(container: HTMLElement): HTMLElement{

    const panel = container.querySelector<HTMLElement>("section.terminal");

    if(!panel){
        throw new Error("TerminalPanel did not render section.terminal");
    }

    return panel;
}

describe("TerminalPanel", () => {

    describe("TerminalPanel", () => {

        it("should render a terminal section whose bar is hidden from assistive technology", () => {
            // ARRANGE
            const content = <p>linha</p>;

            // ACT
            const { container } = render(<TerminalPanel>{content}</TerminalPanel>);

            // ASSERT
            const bar = panelOf(container).querySelector(".terminal-bar");
            expect(bar).toHaveAttribute("aria-hidden", "true");
            expect(bar?.textContent).toBe(TERMINAL_BAR);
        });

        it("should add the section to the bar in lowercase", () => {
            // ARRANGE
            const section = "Órbita Baixa";

            // ACT
            const { container } = render(<TerminalPanel section={section}>conteúdo</TerminalPanel>);

            // ASSERT
            expect(panelOf(container).querySelector(".terminal-bar")?.textContent).toBe(`${TERMINAL_BAR} | órbita baixa`);
        });

        it("should pass role and labelledBy to the section", () => {
            // ARRANGE
            const title = <h2 id="resultado-titulo">Nada encontrado</h2>;

            // ACT
            render(<TerminalPanel role="status" labelledBy="resultado-titulo">{title}</TerminalPanel>);

            // ASSERT
            expect(screen.getByRole("status", { name: "Nada encontrado" })).toHaveClass("terminal");
        });

        it("should render the children after the bar", () => {
            // ARRANGE
            const content = <p>$ aysere.player --busca</p>;

            // ACT
            const { container } = render(<TerminalPanel section="buscar">{content}</TerminalPanel>);

            // ASSERT
            const panel = panelOf(container);
            expect(panel.firstElementChild).toHaveClass("terminal-bar");
            expect(panel.lastElementChild).toBe(screen.getByText("$ aysere.player --busca"));
        });

        it("should keep the terminal class and add className", () => {
            // ARRANGE
            const className = "max-w-xl";

            // ACT
            const { container } = render(<TerminalPanel className={className}>conteúdo</TerminalPanel>);

            // ASSERT
            expect(panelOf(container)).toHaveClass("terminal", "max-w-xl");
        });
    });
});
