// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmInline } from "../../shared/ui/ConfirmInline";

const LABEL = "Confirmar exclusão da conta";
const MESSAGE = "Isso apaga sua conta, suas músicas e todas as playlists. Não dá para desfazer.";

function renderConfirm(busy = false, cancelLabel?: string){

    const onConfirm = jest.fn();
    const onCancel = jest.fn();

    render(
        <ConfirmInline
            label={LABEL}
            message={MESSAGE}
            confirmLabel="Excluir para sempre"
            cancelLabel={cancelLabel}
            busy={busy}
            onConfirm={onConfirm}
            onCancel={onCancel}
        />
    );

    return{ onConfirm, onCancel };
}

describe("ConfirmInline", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe("ConfirmInline", () => {

        it("should render an alertdialog named by label with the message", () => {
            // ARRANGE
            const busy = false;

            // ACT
            renderConfirm(busy);

            // ASSERT
            const dialog = screen.getByRole("alertdialog", { name: LABEL });
            expect(dialog).toHaveClass("confirm-inline");
            expect(within(dialog).getByText(MESSAGE)).toBeInTheDocument();
        });

        it("should move the focus to the cancel button when it appears", () => {
            // ARRANGE
            const busy = false;

            // ACT
            renderConfirm(busy);

            // ASSERT
            expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();
        });

        it("should style confirm as danger and cancel as secondary", () => {
            // ARRANGE
            const busy = false;

            // ACT
            renderConfirm(busy);

            // ASSERT
            expect(screen.getByRole("button", { name: "Excluir para sempre" })).toHaveClass("btn", "btn-danger");
            expect(screen.getByRole("button", { name: "Cancelar" })).toHaveClass("btn", "btn-secondary");
        });

        it("should call onConfirm, and never window.confirm, when the confirm button is clicked", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const windowConfirm = jest.spyOn(window, "confirm").mockReturnValue(true);
            const { onConfirm, onCancel } = renderConfirm();

            // ACT
            await user.click(screen.getByRole("button", { name: "Excluir para sempre" }));

            // ASSERT
            expect(onConfirm).toHaveBeenCalledTimes(1);
            expect(onCancel).not.toHaveBeenCalled();
            expect(windowConfirm).not.toHaveBeenCalled();
        });

        it("should call onCancel when the cancel button is clicked", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const { onConfirm, onCancel } = renderConfirm();

            // ACT
            await user.click(screen.getByRole("button", { name: "Cancelar" }));

            // ASSERT
            expect(onCancel).toHaveBeenCalledTimes(1);
            expect(onConfirm).not.toHaveBeenCalled();
        });

        it("should use the given cancel label", () => {
            // ARRANGE
            const cancelLabel = "Voltar";

            // ACT
            renderConfirm(false, cancelLabel);

            // ASSERT
            expect(screen.getByRole("button", { name: "Voltar" })).toHaveFocus();
            expect(screen.queryByRole("button", { name: "Cancelar" })).not.toBeInTheDocument();
        });

        it("should disable both buttons while busy", async () => {
            // ARRANGE
            const user = userEvent.setup();
            const { onConfirm, onCancel } = renderConfirm(true);

            // ACT
            await user.click(screen.getByRole("button", { name: "Excluir para sempre" }));
            await user.click(screen.getByRole("button", { name: "Cancelar" }));

            // ASSERT
            expect(screen.getByRole("button", { name: "Excluir para sempre" })).toBeDisabled();
            expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
            expect(onConfirm).not.toHaveBeenCalled();
            expect(onCancel).not.toHaveBeenCalled();
        });
    });
});
