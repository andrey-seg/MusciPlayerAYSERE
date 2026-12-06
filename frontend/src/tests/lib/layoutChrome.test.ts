// diagrama: docs/diagramas/fluxo/bundles.md
import { getLayoutChrome } from "../../shared/lib/layoutChrome";
import { LAYOUT_CHROME } from "../helpers/routes";

describe("layoutChrome", () => {

    describe("getLayoutChrome", () => {

        // tabela do getLayoutChrome: contas sem fundo nem cabeçalho; /tocando e /__kit sem cabeçalho
        it.each(LAYOUT_CHROME)("should return backdrop $backdrop and header $header for $pathname", ({ pathname, backdrop, header }) => {
            // ARRANGE
            const expected = { backdrop, header };

            // ACT
            const chrome = getLayoutChrome(pathname);

            // ASSERT
            expect(chrome).toEqual(expected);
        });
    });
});
