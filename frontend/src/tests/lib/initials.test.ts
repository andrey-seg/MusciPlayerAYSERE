// diagrama: docs/diagramas/fluxo/sistema-de-design.md
import { getInitials } from "../../shared/lib/initials";

describe("initials", () => {

    describe("getInitials", () => {

        it.each([
            { name: "Aysere", expected: "AY" },
            { name: "Ana Lima Souza", expected: "AS" },
            { name: "  maria  ", expected: "MA" },
            { name: "joão   silva", expected: "JS" },
            { name: "Élio", expected: "ÉL" },
            { name: "A", expected: "A" },
        ])("should return $expected for $name", ({ name, expected }) => {
            // ARRANGE
            const userName = name;

            // ACT
            const initials = getInitials(userName);

            // ASSERT
            expect(initials).toBe(expected);
        });

        it.each(["", "   "])("should return an empty text for %p", (name) => {
            // ARRANGE
            const userName = name;

            // ACT
            const initials = getInitials(userName);

            // ASSERT
            expect(initials).toBe("");
        });
    });
});
